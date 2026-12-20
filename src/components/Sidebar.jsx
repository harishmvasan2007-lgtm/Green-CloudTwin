import React from 'react';
import { 
  LayoutDashboard, 
  Building, 
  BarChart3, 
  Wrench, 
  AlertTriangle,
  Leaf
} from 'lucide-react';
import './Sidebar.css';

export default function Sidebar({ activeTab, setActiveTab, alertCount }) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'monitoring', label: 'Building Monitoring', icon: Building },
    { id: 'analytics', label: 'Resource Analytics', icon: BarChart3 },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench },
  ];

  return (
    <aside className="sidebar glass-panel">
      <div className="sidebar-brand">
        <Leaf className="brand-logo" />
        <div className="brand-text">
          <span className="brand-title">Green CloudTwin</span>
          <span className="brand-subtitle">Smart Digital Twin</span>
        </div>
      </div>
      
      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`nav-item ${isActive ? 'active' : ''}`}
              title={item.label}
              id={`nav-btn-${item.id}`}
            >
              <IconComponent size={20} className="nav-icon" />
              <span className="nav-label">{item.label}</span>
              {item.id === 'maintenance' && alertCount > 0 && (
                <span className="sidebar-badge">{alertCount}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="connection-status">
          <div className="status-dot online"></div>
          <span>Local Twin Simulation</span>
        </div>
      </div>
    </aside>
  );
}
