import React, { useState } from 'react';
import { 
  Thermometer, 
  Users, 
  Zap, 
  Droplet, 
  Sliders, 
  AlertTriangle,
  Building,
  CheckCircle,
  HelpCircle
} from 'lucide-react';
import SensorCard from '../components/SensorCard';
import './Monitoring.css';

export default function Monitoring({ 
  zones, 
  alerts, 
  thresholds, 
  updateThreshold 
}) {
  const [selectedZoneId, setSelectedZoneId] = useState('lobby');
  const [showThresholdModal, setShowThresholdModal] = useState(false);

  // Get active selected zone object
  const activeZone = zones.find(z => z.id === selectedZoneId) || zones[0];

  // Get alerts for active zone
  const activeZoneAlerts = alerts.filter(a => a.zone === activeZone.name);

  // Get status color helper for a zone
  const getZoneStatus = (zone) => {
    const zoneAlerts = alerts.filter(a => a.zone === zone.name);
    if (zoneAlerts.length === 0) return 'normal';
    if (zoneAlerts.some(a => a.severity === 'critical')) return 'critical';
    return 'warning';
  };

  // Check metrics status relative to thresholds
  const getMetricStatus = (metricName, val) => {
    const thresh = thresholds[metricName];
    if (!thresh) return 'normal';

    if (metricName === 'temperature') {
      if (val > thresh.max) return 'critical';
      if (val < thresh.min) return 'warning';
      return 'normal';
    }
    
    if (val > thresh.max) {
      // Water is critical, energy/occupancy is warning
      return metricName === 'water' ? 'critical' : 'warning';
    }
    
    return 'normal';
  };

  return (
    <div className="monitoring-view animated-fade-in">
      {/* Upper Section: Zone Grid Map & Threshold Launcher */}
      <section className="monitoring-controls glass-panel">
        <div className="section-header-row">
          <div className="header-icon-group">
            <Building className="sec-icon" />
            <h3>Building Zones Visual Map</h3>
          </div>
          
          <button 
            className="btn btn-primary"
            onClick={() => setShowThresholdModal(true)}
            id="btn-edit-thresholds"
          >
            <Sliders size={16} />
            <span>Configure Thresholds</span>
          </button>
        </div>

        {/* Zones grid representing building layout */}
        <div className="zones-layout-grid">
          {zones.map((zone) => {
            const status = getZoneStatus(zone);
            const isSelected = zone.id === selectedZoneId;
            
            return (
              <div 
                key={zone.id}
                onClick={() => setSelectedZoneId(zone.id)}
                className={`zone-block ${isSelected ? 'selected' : ''} status-${status}`}
              >
                <div className="zone-block-header">
                  <span className="zone-floor-tag">{zone.floor}</span>
                  <div className={`status-light status-${status}`}></div>
                </div>
                <h4 className="zone-block-name">{zone.name}</h4>
                <div className="zone-block-stats">
                  <span>Temp: {zone.metrics.temperature}°C</span>
                  <span>Occupancy: {zone.metrics.occupancy}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Threshold Config Panel (Conditional overlay modal style) */}
      {showThresholdModal && (
        <div className="threshold-modal-overlay animated-fade-in" onClick={() => setShowThresholdModal(false)}>
          <div className="threshold-modal glass-panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>System Alert Threshold Limits</h3>
              <button className="btn-close-modal" onClick={() => setShowThresholdModal(false)}>✕</button>
            </div>
            <div className="modal-body">
              <p className="modal-intro">
                Adjust global threshold limits. Crossings will automatically fire system alerts and open automated maintenance tickets.
              </p>

              {/* Temperature limits */}
              <div className="threshold-section">
                <h4>Temperature Range (°C)</h4>
                <div className="input-row">
                  <div className="input-group">
                    <label>Min Temperature Limit</label>
                    <input 
                      type="number" 
                      step="0.5"
                      value={thresholds.temperature.min}
                      onChange={(e) => updateThreshold('temperature', 'min', e.target.value)}
                      className="form-control"
                    />
                  </div>
                  <div className="input-group">
                    <label>Max Temperature Limit</label>
                    <input 
                      type="number" 
                      step="0.5"
                      value={thresholds.temperature.max}
                      onChange={(e) => updateThreshold('temperature', 'max', e.target.value)}
                      className="form-control"
                    />
                  </div>
                </div>
              </div>

              {/* Occupancy Limits */}
              <div className="threshold-section">
                <h4>Maximum Room Occupancy (People)</h4>
                <div className="input-group">
                  <input 
                    type="number" 
                    value={thresholds.occupancy.max}
                    onChange={(e) => updateThreshold('occupancy', 'max', e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              {/* Energy load limit */}
              <div className="threshold-section">
                <h4>Maximum Power Load Limit (kW)</h4>
                <div className="input-group">
                  <input 
                    type="number" 
                    step="0.5"
                    value={thresholds.energy.max}
                    onChange={(e) => updateThreshold('energy', 'max', e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>

              {/* Water flow rate limits */}
              <div className="threshold-section">
                <h4>Maximum Water Flow Limit (L/min)</h4>
                <div className="input-group">
                  <input 
                    type="number" 
                    step="0.5"
                    value={thresholds.water.max}
                    onChange={(e) => updateThreshold('water', 'max', e.target.value)}
                    className="form-control"
                  />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-primary" onClick={() => setShowThresholdModal(false)}>
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Selected Zone Telemetry Dashboard */}
      <section className="zone-details-section">
        <div className="zone-details-header">
          <div className="zone-title-block">
            <h2>Telemetry: {activeZone.name}</h2>
            <span className="badge badge-normal">{activeZone.floor}</span>
          </div>
          <span className={`badge badge-${getZoneStatus(activeZone)}`}>
            Zone Status: {getZoneStatus(activeZone)}
          </span>
        </div>

        {/* Real-time Cards Grid */}
        <div className="telemetry-cards grid-container grid-cols-4">
          <SensorCard 
            icon={Thermometer}
            label="Temperature"
            value={activeZone.metrics.temperature}
            unit="°C"
            status={getMetricStatus('temperature', activeZone.metrics.temperature)}
            history={activeZone.history.temperature}
            thresholdLabel={`Range: ${thresholds.temperature.min}-${thresholds.temperature.max}°C`}
          />
          <SensorCard 
            icon={Users}
            label="Occupancy"
            value={activeZone.metrics.occupancy}
            unit="People"
            status={getMetricStatus('occupancy', activeZone.metrics.occupancy)}
            history={[0, 10, 15, activeZone.metrics.occupancy]} // Mock sparkline
            thresholdLabel={`Limit: ${thresholds.occupancy.max}`}
          />
          <SensorCard 
            icon={Zap}
            label="Energy Consumption"
            value={activeZone.metrics.energy}
            unit="kW"
            status={getMetricStatus('energy', activeZone.metrics.energy)}
            history={activeZone.history.energy}
            thresholdLabel={`Limit: ${thresholds.energy.max} kW`}
          />
          <SensorCard 
            icon={Droplet}
            label="Water Flow Rate"
            value={activeZone.metrics.water}
            unit="L/min"
            status={getMetricStatus('water', activeZone.metrics.water)}
            history={activeZone.history.water}
            thresholdLabel={`Limit: ${thresholds.water.max} L/min`}
          />
        </div>

        {/* Active Zone Alerts Drawer */}
        <div className="zone-alerts-drawer glass-panel">
          <h4>Active Alerts for {activeZone.name} ({activeZoneAlerts.length})</h4>
          <div className="zone-alerts-list">
            {activeZoneAlerts.length === 0 ? (
              <div className="no-zone-alerts">
                <CheckCircle size={18} className="normal-icon" />
                <span>Operating smoothly. No active warnings inside this zone.</span>
              </div>
            ) : (
              activeZoneAlerts.map(alert => (
                <div key={alert.id} className={`zone-alert-alert status-${alert.severity}`}>
                  <AlertTriangle size={16} />
                  <span>{alert.message}</span>
                  <span className="zone-alert-timestamp">{alert.time}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
