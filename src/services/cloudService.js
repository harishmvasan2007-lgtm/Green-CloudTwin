/**
 * GREEN CLOUDTWIN - CLOUD SERVICE & DATA PERSISTENCE LAYER
 *
 * This service serves as the central data access repository for the application.
 * It integrates with Supabase as the primary cloud database and falls back to
 * LocalStorage if Supabase is unavailable (offline mode / missing credentials).
 */

import { supabase } from './supabaseClient';

// Prevent multiple alert writes from running at the same time.
let alertsSaveQueue = Promise.resolve();

// Initial Static Data in case storage is empty or fails
const DEFAULT_ZONES = [
  {
    id: 'lobby',
    name: 'Main Lobby',
    floor: 'Ground Floor',
    metrics: {
      temperature: 21.5,
      occupancy: 18,
      energy: 3.2,
      water: 1.2
    },
    history: {
      temperature: [21.0, 21.2, 21.4, 21.5],
      energy: [2.8, 3.0, 3.1, 3.2],
      water: [0.8, 1.0, 1.1, 1.2]
    }
  },
  {
    id: 'server_room',
    name: 'Datacenter & Server Room',
    floor: '2nd Floor',
    metrics: {
      temperature: 20.8,
      occupancy: 2,
      energy: 11.5,
      water: 0.0
    },
    history: {
      temperature: [20.5, 20.6, 20.7, 20.8],
      energy: [11.0, 11.2, 11.4, 11.5],
      water: [0, 0, 0, 0]
    }
  },
  {
    id: 'workspace_a',
    name: 'Open Workspace A',
    floor: '1st Floor',
    metrics: {
      temperature: 22.1,
      occupancy: 42,
      energy: 6.8,
      water: 2.5
    },
    history: {
      temperature: [21.8, 22.0, 22.0, 22.1],
      energy: [6.0, 6.2, 6.5, 6.8],
      water: [1.8, 2.0, 2.2, 2.5]
    }
  },
  {
    id: 'conference_hall',
    name: 'Executive Conference Hall',
    floor: '3rd Floor',
    metrics: {
      temperature: 21.8,
      occupancy: 0,
      energy: 1.2,
      water: 0.0
    },
    history: {
      temperature: [22.4, 22.2, 22.0, 21.8],
      energy: [4.5, 3.0, 1.5, 1.2],
      water: [1.0, 0.5, 0.0, 0.0]
    }
  },
  {
    id: 'cafeteria',
    name: 'Main Cafeteria',
    floor: 'Ground Floor',
    metrics: {
      temperature: 22.5,
      occupancy: 15,
      energy: 5.4,
      water: 4.1
    },
    history: {
      temperature: [22.0, 22.3, 22.4, 22.5],
      energy: [4.8, 5.0, 5.2, 5.4],
      water: [3.0, 3.5, 3.8, 4.1]
    }
  }
];

const DEFAULT_THRESHOLDS = {
  temperature: {
    max: 24.0,
    min: 18.0
  },
  occupancy: {
    max: 60
  },
  energy: {
    max: 10.0
  },
  water: {
    max: 5.0
  }
};

const DEFAULT_TICKETS = [
  {
    id: 'm-1',
    zoneId: 'conference_hall',
    zone: 'Executive Conference Hall',
    issue: 'Manual Report: Projector connectivity issues reported by user.',
    priority: 'low',
    status: 'In Progress',
    createdTime: '08/24, 02:30 PM',
    type: 'Manual'
  },
  {
    id: 'm-2',
    zoneId: 'server_room',
    zone: 'Datacenter & Server Room',
    issue:
      'Auto-Alert: Energy Consumption (11.5 kW) crossed threshold (10.0 kW)',
    priority: 'high',
    status: 'Pending',
    createdTime: '08/24, 07:15 PM',
    type: 'Auto'
  }
];

const generateInitialTrendData = () => {
  const data = [];
  const baseTime = new Date();

  for (let i = 8; i >= 1; i--) {
    const time = new Date(baseTime.getTime() - i * 60 * 60 * 1000);

    const timeStr = time.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

    data.push({
      time: timeStr,
      energy: Math.round((20 + Math.random() * 8) * 10) / 10,
      water: Math.round((6 + Math.random() * 4) * 10) / 10,
      occupancy: 60 + Math.floor(Math.random() * 20),
      avgTemp: Math.round((21.2 + Math.random() * 0.8) * 10) / 10
    });
  }

  return data;
};

// LocalStorage Helper Keys
const KEYS = {
  ZONES: 'green_cloudtwin_zones',
  THRESHOLDS: 'green_cloudtwin_thresholds',
  ALERTS: 'green_cloudtwin_alerts',
  TICKETS: 'green_cloudtwin_tickets',
  TRENDS: 'green_cloudtwin_trends'
};

const cloudService = {
  // ----------------------------------------------------
  // 1. ZONES & TELEMETRY PERSISTENCE
  // ----------------------------------------------------

  /**
   * Fetches the current states of all building zones.
   */
  async getZones() {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('zones')
          .select('*')
          .order('id', { ascending: true });

        if (error) throw error;

        if (data && data.length > 0) {
          return data;
        } else {
          console.log(
            'Supabase zones table is empty. Auto-seeding default zones...'
          );

          await this.saveZones(DEFAULT_ZONES);

          return DEFAULT_ZONES;
        }
      } catch (e) {
        console.warn(
          'Supabase read error (getZones), falling back to LocalStorage:',
          e
        );
      }
    } else {
      console.warn(
        'Supabase client not initialized (missing environment variables). Falling back to LocalStorage.'
      );
    }

    try {
      const data = localStorage.getItem(KEYS.ZONES);

      return data ? JSON.parse(data) : DEFAULT_ZONES;
    } catch (e) {
      console.warn(
        'Cloud persistence read error (getZones), falling back to defaults:',
        e
      );

      return DEFAULT_ZONES;
    }
  },

  /**
   * Saves updated zone metrics and telemetry history log.
   */
  async saveZones(zones) {
    try {
      localStorage.setItem(KEYS.ZONES, JSON.stringify(zones));
    } catch (e) {
      console.error('LocalStorage write error (saveZones):', e);
    }

    if (supabase) {
      try {
        const rows = zones.map((z) => ({
          id: z.id,
          name: z.name,
          floor: z.floor,
          metrics: z.metrics,
          history: z.history,
          updated_at: new Date().toISOString()
        }));

        const { error } = await supabase
          .from('zones')
          .upsert(rows);

        if (error) throw error;

        return true;
      } catch (e) {
        console.error('Supabase write error (saveZones):', e);

        return false;
      }
    }

    return true;
  },

  // ----------------------------------------------------
  // 2. THRESHOLD SETTINGS PERSISTENCE
  // ----------------------------------------------------

  /**
   * Fetches the alert threshold limits.
   */
  async getThresholds() {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('thresholds')
          .select('*');

        if (error) throw error;

        if (data && data.length > 0) {
          const dbThresholds = {};

          data.forEach((r) => {
            dbThresholds[r.metric] = {};

            if (
              r.min_value !== null &&
              r.min_value !== undefined
            ) {
              dbThresholds[r.metric].min =
                parseFloat(r.min_value);
            }

            if (
              r.max_value !== null &&
              r.max_value !== undefined
            ) {
              dbThresholds[r.metric].max =
                parseFloat(r.max_value);
            }
          });

          return dbThresholds;
        } else {
          console.log(
            'Supabase thresholds table is empty. Auto-seeding default thresholds...'
          );

          await this.saveThresholds(DEFAULT_THRESHOLDS);

          return DEFAULT_THRESHOLDS;
        }
      } catch (e) {
        console.warn(
          'Supabase read error (getThresholds), falling back to LocalStorage:',
          e
        );
      }
    }

    try {
      const data = localStorage.getItem(KEYS.THRESHOLDS);

      return data
        ? JSON.parse(data)
        : DEFAULT_THRESHOLDS;
    } catch (e) {
      console.warn(
        'Cloud persistence read error (getThresholds), using defaults:',
        e
      );

      return DEFAULT_THRESHOLDS;
    }
  },

  /**
   * Updates global threshold parameters.
   */
  async saveThresholds(thresholds) {
    try {
      localStorage.setItem(
        KEYS.THRESHOLDS,
        JSON.stringify(thresholds)
      );
    } catch (e) {
      console.error(
        'LocalStorage write error (saveThresholds):',
        e
      );
    }

    if (supabase) {
      try {
        const rows = Object.entries(thresholds).map(
          ([metric, limits]) => ({
            metric,
            min_value:
              limits.min !== undefined
                ? limits.min
                : null,
            max_value:
              limits.max !== undefined
                ? limits.max
                : null,
            updated_at: new Date().toISOString()
          })
        );

        const { error } = await supabase
          .from('thresholds')
          .upsert(rows);

        if (error) throw error;

        return true;
      } catch (e) {
        console.error(
          'Supabase write error (saveThresholds):',
          e
        );

        return false;
      }
    }

    return true;
  },

  // ----------------------------------------------------
  // 3. SYSTEM ALERTS PERSISTENCE
  // ----------------------------------------------------

  /**
   * Fetches currently active alert logs.
   */
  async getAlerts() {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('alerts')
          .select('*')
          .order('created_at', {
            ascending: false
          });

        if (error) throw error;

        return (data || []).map((a) => ({
          id: a.id,
          zoneId: a.zone_id,
          zone: a.zone,
          parameter: a.parameter,
          message: a.message,
          severity: a.severity,
          time: a.time
        }));
      } catch (e) {
        console.warn(
          'Supabase read error (getAlerts), falling back to LocalStorage:',
          e
        );
      }
    }

    try {
      const data = localStorage.getItem(KEYS.ALERTS);

      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.warn(
        'Cloud persistence read error (getAlerts):',
        e
      );

      return [];
    }
  },

  /**
   * Persists active alerts.
   *
   * Supabase writes are queued so that multiple simulation
   * updates cannot execute DELETE + INSERT simultaneously.
   */
  async saveAlerts(alerts) {
    // ---------------------------------------------
    // Always update LocalStorage first
    // ---------------------------------------------
    try {
      localStorage.setItem(
        KEYS.ALERTS,
        JSON.stringify(alerts)
      );
    } catch (e) {
      console.error(
        'LocalStorage write error (saveAlerts):',
        e
      );
    }

    // ---------------------------------------------
    // If Supabase is not configured, stop here
    // ---------------------------------------------
    if (!supabase) {
      return true;
    }

    // ---------------------------------------------
    // Queue Supabase operations
    // ---------------------------------------------
    alertsSaveQueue = alertsSaveQueue.then(async () => {
      try {
        // Remove duplicate alert IDs before sending
        // data to Supabase.
        const uniqueAlerts = Array.from(
          new Map(
            alerts.map((alert) => [
              alert.id,
              alert
            ])
          ).values()
        );

        // ---------------------------------------------
        // Prepare rows for Supabase
        // ---------------------------------------------
        const rows = uniqueAlerts.map((a) => ({
          id: a.id,
          zone_id: a.zoneId,
          zone: a.zone,
          parameter: a.parameter,
          message: a.message,
          severity: a.severity,
          time: a.time,
          created_at: a.created_at || new Date().toISOString()
        }));

        // ---------------------------------------------
        // Upsert alerts
        // ---------------------------------------------
        // Existing ID  -> update the alert
        // New ID       -> insert the alert
        // ---------------------------------------------
        if (rows.length > 0) {
          const { error: upsertError } = await supabase
            .from('alerts')
            .upsert(rows, {
              onConflict: 'id'
            });

          if (upsertError) {
            throw upsertError;
          }
        }

        return true;
      } catch (e) {
        console.error(
          'Supabase write error (saveAlerts):',
          e
        );

        return false;
      }
    });

    return alertsSaveQueue;
  },

  // ----------------------------------------------------
  // 4. MAINTENANCE OPERATIONS TICKETS
  // ----------------------------------------------------

  /**
   * Fetches the maintenance history logs.
   */
  async getMaintenanceTickets() {
    if (supabase) {
      try {
        const { data, error } = await supabase
          .from('maintenance_tickets')
          .select('*')
          .order('created_at', {
            ascending: false
          });

        if (error) throw error;

        if (data && data.length > 0) {
          return data.map((t) => ({
            id: t.id,
            zoneId: t.zone_id,
            zone: t.zone,
            issue: t.issue,
            priority: t.priority,
            status: t.status,
            createdTime: t.created_time,
            type: t.type
          }));
        } else {
          console.log(
            'Supabase maintenance_tickets table is empty. Auto-seeding default tickets...'
          );

          await this.saveMaintenanceTickets(
            DEFAULT_TICKETS
          );

          return DEFAULT_TICKETS;
        }
      } catch (e) {
        console.warn(
          'Supabase read error (getMaintenanceTickets), falling back to LocalStorage:',
          e
        );
      }
    }

    try {
      const data = localStorage.getItem(
        KEYS.TICKETS
      );

      return data
        ? JSON.parse(data)
        : DEFAULT_TICKETS;
    } catch (e) {
      console.warn(
        'Cloud persistence read error (getMaintenanceTickets):',
        e
      );

      return DEFAULT_TICKETS;
    }
  },

  /**
   * Persists maintenance ticket changes.
   */
  async saveMaintenanceTickets(tickets) {
    try {
      localStorage.setItem(
        KEYS.TICKETS,
        JSON.stringify(tickets)
      );
    } catch (e) {
      console.error(
        'LocalStorage write error (saveMaintenanceTickets):',
        e
      );
    }

    if (supabase) {
      try {
        const rows = tickets.map((t) => ({
          id: t.id,
          zone_id: t.zoneId,
          zone: t.zone,
          issue: t.issue,
          priority: t.priority,
          status: t.status,
          created_time: t.createdTime,
          type: t.type,
          created_at: new Date().toISOString()
        }));

        const { error } = await supabase
          .from('maintenance_tickets')
          .upsert(rows);

        if (error) throw error;

        return true;
      } catch (e) {
        console.error(
          'Supabase write error (saveMaintenanceTickets):',
          e
        );

        return false;
      }
    }

    return true;
  },

  // ----------------------------------------------------
  // 5. HISTORICAL RESOURCE ANALYTICS LOGS
  // ----------------------------------------------------

  /**
   * Fetches rolling usage trends for charts.
   */
  async getHistoricalTrends() {
    if (supabase) {
      try {
        const { data, error } =
          await supabase
            .from('historical_trends')
            .select('*')
            .order('created_at', {
              ascending: false
            })
            .limit(15);

        if (error) throw error;

        if (data && data.length > 0) {
          return data
            .map((r) => ({
              time: r.time,
              energy: parseFloat(r.energy),
              water: parseFloat(r.water),
              occupancy: parseInt(
                r.occupancy,
                10
              ),
              avgTemp: parseFloat(r.avg_temp)
            }))
            .reverse();
        } else {
          console.log(
            'Supabase historical_trends table is empty. Auto-seeding default historical trends...'
          );

          const initialTrends =
            generateInitialTrendData();

          const rows = initialTrends.map((t) => ({
            time: t.time,
            energy: t.energy,
            water: t.water,
            occupancy: t.occupancy,
            avg_temp: t.avgTemp,
            created_at:
              new Date().toISOString()
          }));

          const { error: insertError } =
            await supabase
              .from('historical_trends')
              .insert(rows);

          if (insertError) {
            throw insertError;
          }

          return initialTrends;
        }
      } catch (e) {
        console.warn(
          'Supabase read error (getHistoricalTrends), falling back to LocalStorage:',
          e
        );
      }
    }

    try {
      const data = localStorage.getItem(
        KEYS.TRENDS
      );

      return data
        ? JSON.parse(data)
        : generateInitialTrendData();
    } catch (e) {
      console.warn(
        'Cloud persistence read error (getHistoricalTrends):',
        e
      );

      return generateInitialTrendData();
    }
  },

  /**
   * Saves rolling telemetry trend logs.
   */
  async saveHistoricalTrends(trends) {
    try {
      localStorage.setItem(
        KEYS.TRENDS,
        JSON.stringify(trends)
      );
    } catch (e) {
      console.error(
        'LocalStorage write error (saveHistoricalTrends):',
        e
      );
    }

    if (supabase) {
      try {
        const newPoint =
          trends[trends.length - 1];

        if (newPoint) {
          const { error } =
            await supabase
              .from('historical_trends')
              .insert({
                time: newPoint.time,
                energy: newPoint.energy,
                water: newPoint.water,
                occupancy: newPoint.occupancy,
                avg_temp: newPoint.avgTemp,
                created_at:
                  new Date().toISOString()
              });

          if (error) throw error;
        }

        return true;
      } catch (e) {
        console.error(
          'Supabase write error (saveHistoricalTrends):',
          e
        );

        return false;
      }
    }

    return true;
  }
};

export default cloudService;