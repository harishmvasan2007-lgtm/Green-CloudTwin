import React, { useState } from 'react';
import { 
  Bell, 
  Play, 
  Pause, 
  RefreshCw, 
  Settings, 
  AlertTriangle,
  CheckCircle,
  X
} from 'lucide-react';
import './Header.css';

export default function Header({ 
  activeTab, 
  alerts, 
  clearAlert, 
  clearAllAlerts,
  simulationActive, 
  setSimulationActive, 
  triggerManualTick 
}) {
  const [showNotifications, setShowNotifications] = useState(false);

  const getPageTitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'System Overview';
      case 'monitoring':
        return 'Building Monitoring & Controls';
      case 'analytics':
        return 'Resource Analytics';
      case 'maintenance':
        return 'Maintenance Operations';
      default:
        return 'Green CloudTwin';
    }
  };

  const getPageSubtitle = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'Real-time health index and overall twin status.';
      case 'monitoring':
        return 'Live sensor data and threshold limits per zone.';
      case 'analytics':
        return 'Historical trend analysis and anomaly detection reports.';
      case 'maintenance':
        return 'Automated and manual task tracking and resolution.';
      default:
        return 'Cloud-based Digital Twin Platform';
    }
  };

  return (
    <header className="header glass-panel">
      <div className="header-info">
        <h1 className="header-title">{getPageTitle()}</h1>
        <p className="header-subtitle">{getPageSubtitle()}</p>
      </div>

      <div className="header-actions">
        {/* Simulation Controller */}
        <div className="sim-controller">
          <span className="sim-label">Simulation:</span>
          <button 
            className={`btn-sim ${simulationActive ? 'active' : 'paused'}`}
            onClick={() => setSimulationActive(!simulationActive)}
            title={simulationActive ? "Pause simulated sensor data" : "Start simulated sensor data"}
          >
            {simulationActive ? <Pause size={16} /> : <Play size={16} />}
            <span>{simulationActive ? 'Running' : 'Paused'}</span>
          </button>
          
          <button 
            className="btn-tick"
            onClick={triggerManualTick}
            title="Force sensor update"
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {/* Notifications */}
        <div className="notification-container">
          <button 
            className={`btn-notification ${alerts.length > 0 ? 'has-alerts' : ''}`}
            onClick={() => setShowNotifications(!showNotifications)}
            title="System alerts"
          >
            <Bell size={20} />
            {alerts.length > 0 && <span className="notification-badge">{alerts.length}</span>}
          </button>

          {showNotifications && (
            <div className="notifications-dropdown glass-panel animated-fade-in">
              <div className="notifications-header">
                <h3>System Alerts ({alerts.length})</h3>
                {alerts.length > 0 && (
                  <button onClick={clearAllAlerts} className="btn-clear-all">
                    Clear All
                  </button>
                )}
              </div>
              <div className="notifications-list">
                {alerts.length === 0 ? (
                  <div className="no-notifications">
                    <CheckCircle size={24} className="success-icon" />
                    <p>All building metrics within normal range.</p>
                  </div>
                ) : (
                  alerts.map((alert) => (
                    <div key={alert.id} className={`notification-item status-${alert.severity}`}>
                      <AlertTriangle className="alert-item-icon" size={18} />
                      <div className="notification-content">
                        <div className="notification-meta">
                          <span className="notification-zone">{alert.zone}</span>
                          <span className="notification-time">{alert.time}</span>
                        </div>
                        <p className="notification-message">{alert.message}</p>
                      </div>
                      <button 
                        onClick={() => clearAlert(alert.id)}
                        className="btn-close-notification"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
