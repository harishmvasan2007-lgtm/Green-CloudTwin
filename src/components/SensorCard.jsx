import React from 'react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import './SensorCard.css';

export default function SensorCard({ 
  icon: IconComponent, 
  label, 
  value, 
  unit, 
  status = 'normal', 
  history = [], 
  thresholdLabel = ''
}) {
  
  // Format history for Recharts
  const chartData = history.map((val, index) => ({ id: index, value: val }));

  const getStatusColor = () => {
    switch (status) {
      case 'warning':
        return 'var(--status-warning)';
      case 'critical':
        return 'var(--status-critical)';
      default:
        return 'var(--status-normal)';
    }
  };

  return (
    <div className={`sensor-card glass-panel status-${status}`}>
      <div className="sensor-card-header">
        <div className={`sensor-icon-wrapper status-${status}`}>
          <IconComponent size={20} />
        </div>
        <div className="sensor-meta">
          <span className="sensor-label">{label}</span>
          {thresholdLabel && <span className="sensor-threshold">{thresholdLabel}</span>}
        </div>
        <span className={`sensor-status-badge badge badge-${status}`}>
          {status}
        </span>
      </div>

      <div className="sensor-card-body">
        <div className="sensor-value-container">
          <span className="sensor-value">{value}</span>
          <span className="sensor-unit">{unit}</span>
        </div>
      </div>

      {/* Mini Sparkline Chart */}
      {history.length > 0 && (
        <div className="sensor-sparkline">
          <ResponsiveContainer width="100%" height={50}>
            <AreaChart data={chartData} margin={{ top: 5, right: 0, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id={`gradient-${label}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={getStatusColor()} stopOpacity={0.2}/>
                  <stop offset="95%" stopColor={getStatusColor()} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke={getStatusColor()} 
                strokeWidth={1.5}
                fillOpacity={1} 
                fill={`url(#gradient-${label})`} 
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
