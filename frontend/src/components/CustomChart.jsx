import React from 'react';

const CustomChart = ({ stats }) => {
  const { pending = 0, inProgress = 0, completed = 0, total = 0 } = stats || {};

  // Calculate percentages for height
  const getPercentage = (val) => {
    if (!total) return 0;
    return Math.round((val / total) * 100);
  };

  const pendingPct = getPercentage(pending);
  const progressPct = getPercentage(inProgress);
  const completedPct = getPercentage(completed);

  return (
    <div className="glass-panel" style={{ padding: '1.5rem', height: '100%' }}>
      <h3 style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1.5rem' }}>
        Task Distribution
      </h3>

      <div className="chart-container">
        {/* Pending Bar */}
        <div className="chart-bar-wrapper">
          <div 
            className="chart-bar" 
            style={{ 
              height: `${pendingPct || 5}%`, 
              backgroundColor: '#f59e0b',
              boxShadow: '0 0 10px rgba(245, 158, 11, 0.3)'
            }}
            title={`Pending: ${pending} (${pendingPct}%)`}
          />
          <span className="chart-label">Pending ({pending})</span>
        </div>

        {/* In Progress Bar */}
        <div className="chart-bar-wrapper">
          <div 
            className="chart-bar" 
            style={{ 
              height: `${progressPct || 5}%`, 
              backgroundColor: '#3b82f6',
              boxShadow: '0 0 10px rgba(59, 130, 246, 0.3)'
            }}
            title={`In Progress: ${inProgress} (${progressPct}%)`}
          />
          <span className="chart-label">In Progress ({inProgress})</span>
        </div>

        {/* Completed Bar */}
        <div className="chart-bar-wrapper">
          <div 
            className="chart-bar" 
            style={{ 
              height: `${completedPct || 5}%`, 
              backgroundColor: '#10b981',
              boxShadow: '0 0 10px rgba(16, 185, 129, 0.3)'
            }}
            title={`Completed: ${completed} (${completedPct}%)`}
          />
          <span className="chart-label">Completed ({completed})</span>
        </div>
      </div>
    </div>
  );
};

export default CustomChart;
