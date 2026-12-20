import { useState, useEffect, useRef, useCallback } from 'react';
import cloudService from '../services/cloudService';

export function useSimulation() {
  const [simulationActive, setSimulationActive] = useState(true);
  const [zones, setZones] = useState([]);
  const [thresholds, setThresholds] = useState({
    temperature: { max: 24.0, min: 18.0 },
    occupancy: { max: 60 },
    energy: { max: 10.0 },
    water: { max: 5.0 }
  });
  const [alerts, setAlerts] = useState([]);
  const [maintenanceTickets, setMaintenanceTickets] = useState([]);
  const [historicalTrends, setHistoricalTrends] = useState([]);

  // Load persisted data on component mount from Cloud Service Layer
  useEffect(() => {
    const initCloudData = async () => {
      try {
        const [
          persistedZones,
          persistedThresholds,
          persistedAlerts,
          persistedTickets,
          persistedTrends
        ] = await Promise.all([
          cloudService.getZones(),
          cloudService.getThresholds(),
          cloudService.getAlerts(),
          cloudService.getMaintenanceTickets(),
          cloudService.getHistoricalTrends()
        ]);
        
        setZones(persistedZones);
        setThresholds(persistedThresholds);
        setAlerts(persistedAlerts);
        setMaintenanceTickets(persistedTickets);
        setHistoricalTrends(persistedTrends);
      } catch (error) {
        console.error("Failed to load initial data from cloud service:", error);
      }
    };
    initCloudData();
  }, []);

  // Clear a single alert notification
  const clearAlert = useCallback((id) => {
    setAlerts(prev => {
      const next = prev.filter(alert => alert.id !== id);
      cloudService.saveAlerts(next); // Sync with Cloud Service
      return next;
    });
  }, []);

  // Clear all alert notifications
  const clearAllAlerts = useCallback(() => {
    setAlerts([]);
    cloudService.saveAlerts([]); // Sync with Cloud Service
  }, []);

  // Update a threshold value dynamically from UI
  const updateThreshold = useCallback((metric, type, val) => {
    setThresholds(prev => {
      const next = {
        ...prev,
        [metric]: {
          ...prev[metric],
          [type]: parseFloat(val)
        }
      };
      cloudService.saveThresholds(next); // Sync with Cloud Service
      return next;
    });
  }, []);

  // Add a manual maintenance ticket
  const addMaintenanceTicket = useCallback((ticket) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = new Date().toLocaleDateString([], { month: '2-digit', day: '2-digit' });
    
    setMaintenanceTickets(prev => {
      // Find a safe manual ID
      const manualId = `m-manual-${Date.now()}`;
      const newTicket = {
        id: manualId,
        zoneId: zones.find(z => z.name === ticket.zone)?.id || 'unknown',
        zone: ticket.zone,
        issue: ticket.issue,
        priority: ticket.priority || 'medium',
        status: 'Pending',
        createdTime: `${dateStr}, ${timestamp}`,
        type: 'Manual'
      };
      
      const next = [newTicket, ...prev];
      cloudService.saveMaintenanceTickets(next); // Sync with Cloud Service
      return next;
    });
  }, [zones]);

  // Update status of a maintenance ticket
  const updateTicketStatus = useCallback((id, newStatus) => {
    setMaintenanceTickets(prev => {
      const next = prev.map(ticket => ticket.id === id ? { ...ticket, status: newStatus } : ticket);
      cloudService.saveMaintenanceTickets(next); // Sync with Cloud Service
      return next;
    });
  }, []);

  // Perform one complete simulation step (tick)
  const tickSimulation = useCallback(() => {
    if (zones.length === 0) return; // Wait for initial zones load

    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    const dateStr = new Date().toLocaleDateString([], { month: '2-digit', day: '2-digit' });
    
    let totalEnergy = 0;
    let totalWater = 0;
    let totalOccupancy = 0;
    let totalTemp = 0;
    
    // Accumulators for events
    const newAlertsList = [];
    const newTicketsList = [];

    // Helper to evaluate parameters and trigger alerts & tickets consistently
    const processThresholdEvent = (zone, parameter, currentValue, limitValue, thresholdType, severity) => {
      const eventKey = `${zone.id}-${parameter.toLowerCase().replace(/\s+/g, '_')}`;
      const alertId = `alert-${eventKey}`;
      const ticketId = `ticket-${eventKey}`;
      
      const isViolation = thresholdType === 'max' 
        ? currentValue > limitValue 
        : currentValue < limitValue;

      if (isViolation) {
        // 1. Create alert object
        const paramDisplay = parameter === 'water' ? 'Water Flow Rate' : parameter === 'energy' ? 'Energy Consumption' : parameter === 'temp' ? 'Temperature' : 'Occupancy';
        const unitDisplay = parameter === 'water' ? 'L/min' : parameter === 'energy' ? 'kW' : parameter === 'temp' ? '°C' : 'people';
        const reasonText = thresholdType === 'max' ? `crossed max threshold (${limitValue}${unitDisplay})` : `dropped below min threshold (${limitValue}${unitDisplay})`;
        
        newAlertsList.push({
          id: alertId,
          zoneId: zone.id,
          zone: zone.name,
          parameter: `${paramDisplay} Anomalous`,
          message: `${paramDisplay} is ${currentValue} ${unitDisplay} - ${reasonText}`,
          severity,
          time: timestamp
        });

        // 2. Create maintenance ticket object
        newTicketsList.push({
          id: ticketId,
          zoneId: zone.id,
          zone: zone.name,
          issue: `Auto-Alert: ${paramDisplay} (${currentValue} ${unitDisplay}) crossed threshold (${limitValue} ${unitDisplay})`,
          priority: severity === 'critical' ? 'high' : 'medium',
          status: 'Pending', // will default to pending for new ones
          createdTime: `${dateStr}, ${timestamp}`,
          type: 'Auto'
        });
      }
    };

    setZones(prevZones => {
      const updatedZones = prevZones.map(zone => {
        const metrics = { ...zone.metrics };
        const history = { ...zone.history };

        // 1. Occupancy fluctuation
        if (zone.id === 'server_room') {
          metrics.occupancy = Math.max(0, Math.min(5, metrics.occupancy + (Math.random() > 0.85 ? (Math.random() > 0.5 ? 1 : -1) : 0)));
        } else if (zone.id === 'conference_hall') {
          if (metrics.occupancy === 0 && Math.random() > 0.95) {
            metrics.occupancy = 12 + Math.floor(Math.random() * 20);
          } else if (metrics.occupancy > 0 && Math.random() > 0.8) {
            metrics.occupancy = 0;
          }
        } else {
          const delta = Math.floor((Math.random() - 0.5) * 6);
          metrics.occupancy = Math.max(0, Math.min(100, metrics.occupancy + delta));
        }

        // 2. Temperature fluctuation
        const targetTemp = 21.0 + (metrics.occupancy * 0.05);
        const tempDelta = (targetTemp - metrics.temperature) * 0.1 + (Math.random() - 0.5) * 0.3;
        metrics.temperature = Math.round((metrics.temperature + tempDelta) * 10) / 10;

        // 3. Energy fluctuation
        let baseLoad = 1.0;
        if (zone.id === 'server_room') baseLoad = 10.5;
        if (zone.id === 'cafeteria') baseLoad = 4.0;
        
        const coolingLoad = Math.max(0, (metrics.temperature - 20) * 0.8);
        const userLoad = metrics.occupancy * 0.12;
        metrics.energy = Math.round((baseLoad + userLoad + coolingLoad + (Math.random() - 0.5) * 0.4) * 10) / 10;
        metrics.energy = Math.max(0.2, metrics.energy);

        // 4. Water fluctuation
        if (zone.id === 'server_room') {
          metrics.water = 0.0;
        } else {
          const isLeakTriggered = zone.id === 'cafeteria' && metrics.occupancy === 0 && Math.random() > 0.97;
          if (isLeakTriggered) {
            metrics.water = 8.5;
          } else {
            const usageChance = metrics.occupancy * 0.08;
            metrics.water = Math.random() < usageChance 
              ? Math.round((0.5 + Math.random() * 4.0) * 10) / 10 
              : Math.max(0, Math.round((metrics.water * 0.4 + (Math.random() - 0.5) * 0.2) * 10) / 10);
          }
        }

        // Keep rolling telemetry histories
        const updateHistory = (list, val) => {
          const newList = [...list, val];
          if (newList.length > 10) newList.shift();
          return newList;
        };

        history.temperature = updateHistory(history.temperature, metrics.temperature);
        history.energy = updateHistory(history.energy, metrics.energy);
        history.water = updateHistory(history.water, metrics.water);

        // Consistent threshold checking & event accumulation
        processThresholdEvent(zone, 'temp', metrics.temperature, thresholds.temperature.max, 'max', 'critical');
        processThresholdEvent(zone, 'temp', metrics.temperature, thresholds.temperature.min, 'min', 'warning');
        processThresholdEvent(zone, 'occupancy', metrics.occupancy, thresholds.occupancy.max, 'max', 'warning');
        processThresholdEvent(zone, 'energy', metrics.energy, thresholds.energy.max, 'max', 'warning');
        processThresholdEvent(zone, 'water', metrics.water, thresholds.water.max, 'max', 'critical');

        // Special Anomaly: Constant water flow when room is empty (Occupancy = 0 but Water > 3 L/min)
        if (metrics.occupancy === 0 && metrics.water > 3.0) {
          const eventKey = `${zone.id}-leak_anomaly`;
          newAlertsList.push({
            id: `alert-${eventKey}`,
            zoneId: zone.id,
            zone: zone.name,
            parameter: 'Water Flow Anomalous',
            message: `Water Flow rate is ${metrics.water} L/min despite zero occupancy. Suspected leak.`,
            severity: 'critical',
            time: timestamp
          });

          newTicketsList.push({
            id: `ticket-${eventKey}`,
            zoneId: zone.id,
            zone: zone.name,
            issue: `Auto-Alert: Constant water flow (${metrics.water} L/min) detected with zero occupants. Valve leak check required.`,
            priority: 'high',
            status: 'Pending',
            createdTime: `${dateStr}, ${timestamp}`,
            type: 'Auto'
          });
        }

        // Accumulate overall sums
        totalEnergy += metrics.energy;
        totalWater += metrics.water;
        totalOccupancy += metrics.occupancy;
        totalTemp += metrics.temperature;

        return { ...zone, metrics, history };
      });

      // Persist zones telemetry to cloud service layer
      cloudService.saveZones(updatedZones);

      // Persist global trends
      setHistoricalTrends(prevTrends => {
        const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const newPoint = {
          time: timeStr,
          energy: Math.round(totalEnergy * 10) / 10,
          water: Math.round(totalWater * 10) / 10,
          occupancy: totalOccupancy,
          avgTemp: Math.round((totalTemp / updatedZones.length) * 10) / 10
        };
        const nextTrends = [...prevTrends, newPoint];
        if (nextTrends.length > 15) nextTrends.shift();
        
        cloudService.saveHistoricalTrends(nextTrends); // Sync with Cloud Service
        return nextTrends;
      });

      return updatedZones;
    });

    // ----------------------------------------------------
    // ALERTS & MAINTENANCE TICKETS SYNC
    // ----------------------------------------------------

    // 1. Sync Alerts list: Add new violations, preserving manually cleared ones
    setAlerts(prevAlerts => {
      const mergedAlerts = [...prevAlerts];
      
      newAlertsList.forEach(newAlert => {
        const existingIdx = mergedAlerts.findIndex(a => a.id === newAlert.id);
        if (existingIdx !== -1) {
          // Update value and message in real-time, preserving existing alert key
          mergedAlerts[existingIdx] = {
            ...mergedAlerts[existingIdx],
            value: newAlert.value,
            message: newAlert.message,
            time: newAlert.time
          };
        } else {
          // Trigger new alert if it hasn't been manually cleared
          mergedAlerts.unshift(newAlert);
        }
      });

      cloudService.saveAlerts(mergedAlerts); // Sync with Cloud Service
      return mergedAlerts;
    });

    // 2. Sync Maintenance Tickets list: Create new tickets without duplicate rows
    // Preserve statuses like "In Progress" or "Resolved" edited by the user
    setMaintenanceTickets(prevTickets => {
      const mergedTickets = [...prevTickets];

      newTicketsList.forEach(newTicket => {
        const existing = mergedTickets.find(t => t.id === newTicket.id);
        if (!existing) {
          // Add new ticket at the top
          mergedTickets.unshift(newTicket);
        }
        // If it already exists, do NOT overwrite it (preserves "In Progress" or "Resolved" status)
      });

      cloudService.saveMaintenanceTickets(mergedTickets); // Sync with Cloud Service
      return mergedTickets;
    });

  }, [zones, thresholds]);

  // Periodic triggers
  useEffect(() => {
    let intervalId = null;
    if (simulationActive) {
      intervalId = setInterval(() => {
        tickSimulation();
      }, 5000);
    }
    return () => {
      if (intervalId) clearInterval(intervalId);
    };
  }, [simulationActive, tickSimulation]);

  return {
    simulationActive,
    setSimulationActive,
    zones,
    thresholds,
    alerts,
    maintenanceTickets,
    historicalTrends,
    clearAlert,
    clearAllAlerts,
    updateThreshold,
    addMaintenanceTicket,
    updateTicketStatus,
    triggerManualTick: tickSimulation
  };
}
