import React from 'react';

const StatsCard = ({ title, value, icon: Icon, colorClass }) => {
  return (
    <div className="glass-panel stats-card">
      <div className="stats-info">
        <h3>{title}</h3>
        <div className="stats-value">{value}</div>
      </div>
      <div className={`stats-icon ${colorClass}`}>
        <Icon size={24} />
      </div>
    </div>
  );
};

export default StatsCard;
