import React from 'react';
import { 
  Zap, 
  Droplet, 
  Users, 
  Thermometer, 
  ShieldAlert, 
  Wrench, 
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import './Dashboard.css';

export default function Dashboard({ zones, alerts, maintenanceTickets, setActiveTab }) {
  // Aggregate real-time telemetry from all zones
  const totalOccupancy = zones.reduce((sum, z) => sum + z.metrics.occupancy, 0);
  const totalEnergy = Math.round(zones.reduce((sum, z) => sum + z.metrics.energy, 0) * 10) / 10;
  const totalWater = Math.round(zones.reduce((sum, z) => sum + z.metrics.water, 0) * 10) / 10;
  const avgTemp = Math.round((zones.reduce((sum, z) => sum + z.metrics.temperature, 0) / zones.length) * 10) / 10;

  // Calculate Building Health Index
  // Deduct 15 points per active alert, capped between 10% and 100%
  const activeAlertCount = alerts.length;
  const healthIndex = Math.max(10, 100 - activeAlertCount * 15);

  const getHealthColor = () => {
    if (healthIndex >= 85) return 'var(--status-normal)';
    if (healthIndex >= 60) return 'var(--status-warning)';
    return 'var(--status-critical)';
  };

  // Get active tickets counts
  const pendingTickets = maintenanceTickets.filter(t => t.status !== 'Resolved');

  return (
    <div className="dashboard-view animated-fade-in">
      {/* Metrics Grid */}
      <section className="dashboard-grid grid-container grid-cols-4">
        {/* Metric Card 1: Active Alerts */}
        <div className="metric-panel glass-panel" onClick={() => setActiveTab('monitoring')}>
          <div className="metric-header">
            <span className="metric-title">Active Alerts</span>
            <div className={`metric-icon-circle ${activeAlertCount > 0 ? 'bg-danger' : 'bg-success'}`}>
              <ShieldAlert size={20} />
            </div>
          </div>
          <div className="metric-value-wrapper">
            <span className="metric-value">{activeAlertCount}</span>
            <span className="metric-desc">
              {activeAlertCount === 0 ? 'All systems nominal' : 'Attention required'}
            </span>
          </div>
        </div>

        {/* Metric Card 2: Total Energy */}
        <div className="metric-panel glass-panel" onClick={() => setActiveTab('analytics')}>
          <div className="metric-header">
            <span className="metric-title">Total Energy Load</span>
            <div className="metric-icon-circle bg-energy">
              <Zap size={20} />
            </div>
          </div>
          <div className="metric-value-wrapper">
            <span className="metric-value">{totalEnergy}</span>
            <span className="metric-unit">kW</span>
            <span className="metric-desc">Live grids draw rate</span>
          </div>
        </div>

        {/* Metric Card 3: Total Water */}
        <div className="metric-panel glass-panel" onClick={() => setActiveTab('analytics')}>
          <div className="metric-header">
            <span className="metric-title">Total Water Flow</span>
            <div className="metric-icon-circle bg-water">
              <Droplet size={20} />
            </div>
          </div>
          <div className="metric-value-wrapper">
            <span className="metric-value">{totalWater}</span>
            <span className="metric-unit">L/min</span>
            <span className="metric-desc">Live pipelines flow rate</span>
          </div>
        </div>

        {/* Metric Card 4: Total Occupancy */}
        <div className="metric-panel glass-panel" onClick={() => setActiveTab('monitoring')}>
          <div className="metric-header">
            <span className="metric-title">Total Occupancy</span>
            <div className="metric-icon-circle bg-occupants">
              <Users size={20} />
            </div>
          </div>
          <div className="metric-value-wrapper">
            <span className="metric-value">{totalOccupancy}</span>
            <span className="metric-desc">Active personnel inside</span>
          </div>
        </div>
      </section>

      {/* Main Dash Section */}
      <section className="dashboard-main-section">
        {/* Health Index Ring */}
        <div className="health-card glass-panel">
          <h3>Building Health Index</h3>
          <div className="health-gauge-container">
            <svg className="health-gauge" viewBox="0 0 100 100">
              {/* Background Circle */}
              <circle 
                className="gauge-bg" 
                cx="50" cy="50" r="40" 
                strokeWidth="8"
              />
              {/* Glowing Arc */}
              <circle 
                className="gauge-fill animate-gauge" 
                cx="50" cy="50" r="40" 
                strokeWidth="8"
                stroke={getHealthColor()}
                strokeDasharray={`${healthIndex * 2.51} 251.2`}
                strokeLinecap="round"
                transform="rotate(-90 50 50)"
              />
            </svg>
            <div className="health-score-text">
              <span className="health-score" style={{ color: getHealthColor() }}>{healthIndex}%</span>
              <span className="health-status-text">
                {healthIndex >= 85 ? 'Optimal' : healthIndex >= 60 ? 'Warning' : 'Critical'}
              </span>
            </div>
          </div>
          <p className="health-note">
            Health score is dynamically calculated based on temperature variance, water anomalies, and overload parameters.
          </p>
        </div>

        {/* Zone Overview List */}
        <div className="zones-summary-card glass-panel">
          <div className="card-header-row">
            <h3>Zone Status Summaries</h3>
            <button className="btn-link" onClick={() => setActiveTab('monitoring')}>
              Detail View <ArrowRight size={14} />
            </button>
          </div>
          <div className="zones-list">
            {zones.map((zone) => {
              // Check if zone has active alerts
              const zoneAlerts = alerts.filter(a => a.zone === zone.name);
              const zoneStatus = zoneAlerts.length > 0 
                ? (zoneAlerts.some(a => a.severity === 'critical') ? 'critical' : 'warning') 
                : 'normal';
                
              return (
                <div key={zone.id} className="zone-summary-item">
                  <div className="zone-info-block">
                    <span className="zone-item-name">{zone.name}</span>
                    <span className="zone-item-floor">{zone.floor}</span>
                  </div>
                  <div className="zone-item-metrics">
                    <div className="item-metric" title="Temperature">
                      <Thermometer size={14} /> <span>{zone.metrics.temperature}°C</span>
                    </div>
                    <div className="item-metric" title="Occupancy">
                      <Users size={14} /> <span>{zone.metrics.occupancy}</span>
                    </div>
                    <div className="item-metric" title="Energy">
                      <Zap size={14} /> <span>{zone.metrics.energy} kW</span>
                    </div>
                  </div>
                  <span className={`badge badge-${zoneStatus} zone-status-badge`}>
                    {zoneStatus}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Footer Alerts & Maintenance overview */}
      <section className="dashboard-bottom-section grid-container grid-cols-2">
        {/* Alerts panel */}
        <div className="bottom-card glass-panel">
          <div className="card-header-row">
            <h3>Active System Alerts</h3>
            <span className={`alert-count-indicator ${activeAlertCount > 0 ? 'critical' : ''}`}>
              {activeAlertCount} Active
            </span>
          </div>
          <div className="bottom-card-content">
            {alerts.length === 0 ? (
              <div className="empty-panel-message">
                <span className="success-emoji">✓</span>
                <p>All building zones are currently operating within safe margins.</p>
              </div>
            ) : (
              <div className="dashboard-alerts-list">
                {alerts.slice(0, 3).map((alert) => (
                  <div key={alert.id} className={`dash-alert-row status-${alert.severity}`}>
                    <div className="dash-alert-dot"></div>
                    <div className="dash-alert-details">
                      <span className="dash-alert-msg">{alert.message}</span>
                      <span className="dash-alert-time">{alert.zone} • {alert.time}</span>
                    </div>
                  </div>
                ))}
                {alerts.length > 3 && (
                  <button className="view-more-alerts" onClick={() => setActiveTab('monitoring')}>
                    View all {alerts.length} alerts in Monitoring
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Maintenance panel */}
        <div className="bottom-card glass-panel" onClick={() => setActiveTab('maintenance')}>
          <div className="card-header-row">
            <h3>Maintenance Logs Overview</h3>
            <span className="ticket-count-indicator">
              {pendingTickets.length} Pending Tasks
            </span>
          </div>
          <div className="bottom-card-content">
            {pendingTickets.length === 0 ? (
              <div className="empty-panel-message">
                <span className="success-emoji">🛠️</span>
                <p>No pending maintenance tickets. Infrastructure is fully operational.</p>
              </div>
            ) : (
              <div className="dashboard-tickets-list">
                {pendingTickets.slice(0, 3).map((ticket) => (
                  <div key={ticket.id} className="dash-ticket-row">
                    <Wrench className="dash-ticket-icon" size={16} />
                    <div className="dash-ticket-details">
                      <span className="dash-ticket-issue">{ticket.issue}</span>
                      <span className="dash-ticket-meta">{ticket.zone} • Priority: {ticket.priority}</span>
                    </div>
                    <span className={`badge-ticket-status status-${ticket.status.toLowerCase().replace(' ', '-')}`}>
                      {ticket.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
