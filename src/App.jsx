import React, { useState } from 'react';
import { useSimulation } from './hooks/useSimulation';
import Sidebar from './components/Sidebar';
import Header from './components/Header';

// Import Views
import Dashboard from './views/Dashboard';
import Monitoring from './views/Monitoring';
import Analytics from './views/Analytics';
import Maintenance from './views/Maintenance';

import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Connect simulation hook
  const {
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
    triggerManualTick
  } = useSimulation();

  // Helper to render the active page view
  const renderView = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard 
            zones={zones} 
            alerts={alerts} 
            maintenanceTickets={maintenanceTickets}
            setActiveTab={setActiveTab}
          />
        );
      case 'monitoring':
        return (
          <Monitoring 
            zones={zones} 
            alerts={alerts} 
            thresholds={thresholds}
            updateThreshold={updateThreshold}
          />
        );
      case 'analytics':
        return (
          <Analytics 
            historicalTrends={historicalTrends} 
            alerts={alerts}
          />
        );
      case 'maintenance':
        return (
          <Maintenance 
            maintenanceTickets={maintenanceTickets} 
            zones={zones}
            addMaintenanceTicket={addMaintenanceTicket}
            updateTicketStatus={updateTicketStatus}
          />
        );
      default:
        return <div className="not-found">View not found.</div>;
    }
  };

  return (
    <div className="app-container">
      {/* Sidebar Navigation */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        alertCount={alerts.length}
      />
      
      {/* Main Content Area */}
      <div className="main-content">
        <Header 
          activeTab={activeTab}
          alerts={alerts}
          clearAlert={clearAlert}
          clearAllAlerts={clearAllAlerts}
          simulationActive={simulationActive}
          setSimulationActive={setSimulationActive}
          triggerManualTick={triggerManualTick}
        />
        
        {/* Dynamic Page Content */}
        <main className="view-container">
          {renderView()}
        </main>
      </div>
    </div>
  );
}
