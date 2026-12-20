import React from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend,
  BarChart,
  Bar
} from 'recharts';
import { 
  TrendingUp, 
  Zap, 
  Droplet, 
  AlertTriangle,
  Info
} from 'lucide-react';
import './Analytics.css';

export default function Analytics({ historicalTrends, alerts }) {

  // Aggregate anomalies from alerts
  const anomalies = alerts.filter(a => a.severity === 'critical' || a.parameter.includes('Anomalous'));

  // Custom tooltips for Recharts
  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
      return (
        <div className="chart-tooltip glass-panel">
          <p className="tooltip-time">{label}</p>
          {payload.map((item, idx) => (
            <p key={idx} className="tooltip-value" style={{ color: item.stroke || item.fill }}>
              {item.name}: {item.value} {item.name.includes('Temp') ? '°C' : item.name.includes('Water') ? 'L/min' : item.name.includes('Occupancy') ? 'People' : 'kW'}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="analytics-view animated-fade-in">
      
      {/* Analytics Summary Panels */}
      <section className="analytics-overview-row grid-container grid-cols-3">
        {/* Card 1: Energy efficiency indicator */}
        <div className="analytics-stat-card glass-panel">
          <div className="stat-card-header">
            <h4>Energy Performance</h4>
            <Zap size={18} className="energy-icon" />
          </div>
          <div className="stat-card-body">
            <span className="stat-number">94.2</span>
            <span className="stat-unit">EUI</span>
          </div>
          <p className="stat-card-footer">
            Energy Use Intensity (EUI) index is nominal for current floor load.
          </p>
        </div>

        {/* Card 2: Water efficiency indicator */}
        <div className="analytics-stat-card glass-panel">
          <div className="stat-card-header">
            <h4>Water Conservation</h4>
            <Droplet size={18} className="water-icon" />
          </div>
          <div className="stat-card-body">
            <span className="stat-number">12.5%</span>
            <span className="stat-unit">Savings</span>
          </div>
          <p className="stat-card-footer">
            Water recycling & conservation efficiency is above monthly baseline.
          </p>
        </div>

        {/* Card 3: Active Anomaly Status */}
        <div className="analytics-stat-card glass-panel">
          <div className="stat-card-header">
            <h4>Detected Anomalies</h4>
            <AlertTriangle size={18} className="anomaly-icon" />
          </div>
          <div className="stat-card-body">
            <span className="stat-number">{anomalies.length}</span>
            <span className="stat-unit">Flagged</span>
          </div>
          <p className="stat-card-footer">
            {anomalies.length === 0 ? 'No resource usage anomalies detected.' : `${anomalies.length} high priority anomalies need inspection.`}
          </p>
        </div>
      </section>

      {/* Charts Section */}
      <section className="analytics-charts-grid grid-container grid-cols-2">
        {/* Chart 1: Energy Usage Trend */}
        <div className="chart-card glass-panel">
          <div className="chart-header">
            <div className="chart-title-icon">
              <Zap size={18} className="energy-icon" />
              <h3>Power Demand Trend (kW)</h3>
            </div>
            <span className="chart-badge">Real-time telemetry log</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={historicalTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorEnergy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="energy" 
                  name="Energy Consumption" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorEnergy)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Water Usage Trend */}
        <div className="chart-card glass-panel">
          <div className="chart-header">
            <div className="chart-title-icon">
              <Droplet size={18} className="water-icon" />
              <h3>Water Flow Trend (L/min)</h3>
            </div>
            <span className="chart-badge">Real-time telemetry log</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={280}>
              <AreaChart data={historicalTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area 
                  type="monotone" 
                  dataKey="water" 
                  name="Water Flow Rate" 
                  stroke="#0ea5e9" 
                  strokeWidth={2}
                  fillOpacity={1} 
                  fill="url(#colorWater)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 3: Correlation Energy vs Occupancy (Bar & Line Combo) */}
        <div className="chart-card glass-panel correlation-chart-wide">
          <div className="chart-header">
            <div className="chart-title-icon">
              <TrendingUp size={18} className="normal-icon" />
              <h3>Resource Correlation: Energy vs. Occupancy</h3>
            </div>
            <span className="chart-badge">Resource Optimization Matrix</span>
          </div>
          <div className="chart-body">
            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={historicalTrends} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.03)" />
                <XAxis dataKey="time" stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <YAxis stroke="var(--text-muted)" fontSize={11} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Legend iconSize={10} wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
                <Bar dataKey="occupancy" name="Occupancy Count" fill="var(--primary)" radius={[4, 4, 0, 0]} opacity={0.65} />
                <Bar dataKey="energy" name="Energy Usage (kW)" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </section>

      {/* Threshold anomaly logic explaining panel & log */}
      <section className="anomalies-log-section grid-container grid-cols-3">
        {/* Explanation Card */}
        <div className="analytics-info-block glass-panel">
          <div className="info-block-header">
            <Info size={18} className="info-icon" />
            <h4>Anomaly Rules</h4>
          </div>
          <div className="info-block-body">
            <p><strong>Rule 1: Limit Thresholds</strong></p>
            <p>Triggers when any zone metric exceeds max threshold limits defined in the Monitoring panel.</p>
            
            <p className="rule-spacer"><strong>Rule 2: Occupancy Leakage</strong></p>
            <p>Triggers if water flow remains active ({'>'}3.0 L/min) in zones with zero active occupancy.</p>
          </div>
        </div>

        {/* Live Anomaly Logs table */}
        <div className="anomalies-table-panel glass-panel">
          <h4>Active Anomaly Alerts List</h4>
          <div className="anomalies-list-container">
            {anomalies.length === 0 ? (
              <div className="no-anomalies-view">
                <span className="success-check-badge">✓</span>
                <p>No high-severity anomalies detected currently.</p>
              </div>
            ) : (
              anomalies.map((anom) => (
                <div key={anom.id} className="anomaly-log-row">
                  <AlertTriangle className="anomaly-row-icon" size={16} />
                  <div className="anomaly-row-details">
                    <span className="anomaly-row-msg">{anom.message}</span>
                    <span className="anomaly-row-meta">{anom.zone} • {anom.time}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
