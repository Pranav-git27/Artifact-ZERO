
import React from 'react';

interface RiskMeterProps {
  score: number;
  label: string;
}

export const getThreatColor = (s: number) => {
  if (s < 4.0) return 'rgb(34, 197, 94)'; // Green-500
  if (s < 7.0) return 'rgb(234, 179, 8)'; // Yellow-500
  if (s < 9.0) return 'rgb(249, 115, 22)'; // Orange-500
  return 'rgb(239, 68, 68)'; // Red-500
};

export const getThreatTailwind = (s: number) => {
  if (s < 4.0) return 'green';
  if (s < 7.0) return 'yellow';
  if (s < 9.0) return 'orange';
  return 'red';
};

const RiskMeter: React.FC<RiskMeterProps> = ({ score, label }) => {
  const normalizedScore = Math.min(Math.max(score, 0), 10);
  const percentage = (normalizedScore / 10) * 100;
  const color = getThreatColor(normalizedScore);

  // Fix: Clean the label to prevent "HIGH RISK RISK" duplication
  const cleanLabel = label.toUpperCase().replace(/\s*RISK\s*/g, '').trim();

  return (
    <div className="flex flex-col items-center justify-center p-6 border border-white/10 rounded-2xl glass shadow-2xl transition-all duration-700 relative overflow-hidden h-full min-h-[320px]">
      {/* Background Warning Pulse for Critical */}
      {normalizedScore >= 9.0 && (
        <div className="absolute inset-0 bg-red-500/5 animate-pulse pointer-events-none"></div>
      )}
      
      {/* Optimized SVG Container to prevent clipping */}
      <div className="relative w-44 h-44 flex items-center justify-center">
        <svg viewBox="0 0 200 200" className="w-full h-full transform -rotate-90 overflow-visible">
          {/* Background Track */}
          <circle
            cx="100"
            cy="100"
            r="85"
            stroke="rgba(255,255,255,0.05)"
            strokeWidth="14"
            fill="transparent"
          />
          {/* Progress Circle */}
          <circle
            cx="100"
            cy="100"
            r="85"
            stroke={color}
            strokeWidth="14"
            fill="transparent"
            strokeDasharray={534}
            strokeDashoffset={534 - (534 * percentage) / 100}
            className="transition-all duration-1000 ease-out"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 12px ${color}66)` }}
          />
        </svg>
        
        {/* Central Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-5xl font-black tracking-tighter leading-none" style={{ color }}>
            {normalizedScore.toFixed(1)}
          </span>
          <span className="text-[9px] text-slate-500 uppercase tracking-widest mt-2 font-black">Threat Index</span>
        </div>
      </div>
      
      {/* Label Badge */}
      <div className="mt-8 relative">
        <div className="absolute inset-0 blur-lg opacity-40 transition-colors duration-500" style={{ backgroundColor: color }}></div>
        <div className="relative px-5 py-2 rounded-lg text-[10px] font-black uppercase tracking-[0.25em] text-black transition-colors duration-500" style={{ backgroundColor: color }}>
          {cleanLabel} RISK
        </div>
      </div>
    </div>
  );
};

export default RiskMeter;
