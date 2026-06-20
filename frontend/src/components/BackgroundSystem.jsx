import React from 'react';

const BackgroundSystem = () => {
  return (
    <div className="bg-canvas">
      {/* Soft glowing ambient orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />
      
      {/* SVG grid-like overlay structure */}
      <div className="bg-grid-overlay" />

      {/* Decorative floating geometric shapes */}
      <div className="floating-shape shape-square" style={{ top: '15%', left: '8%', animationDelay: '0s' }} />
      <div className="floating-shape shape-circle" style={{ top: '65%', left: '5%', animationDelay: '-3s' }} />
      <div className="floating-shape shape-triangle" style={{ top: '25%', right: '12%', animationDelay: '-1.5s', transform: 'scale(0.6)' }} />
      <div className="floating-shape shape-square" style={{ bottom: '20%', right: '8%', animationDelay: '-5s', transform: 'scale(0.8)' }} />
    </div>
  );
};

export default BackgroundSystem;
