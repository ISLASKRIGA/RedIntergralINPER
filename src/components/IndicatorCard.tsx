import React, { useState } from 'react';
import { HelpCircle, Target, CheckCircle2, ShieldAlert } from 'lucide-react';

interface IndicatorProps {
  type: 'tfirm' | 'reca' | 'irco';
  value: number;
  title: string;
  definition: string;
  target: string;
  justification: string;
  impact: string;
  symbol?: string;
}

export const IndicatorCard: React.FC<IndicatorProps> = ({
  type,
  value,
  title,
  definition,
  target,
  justification,
  impact,
  symbol = '%'
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  // SVG parameters for circular dial
  const radius = 50;
  const strokeWidth = 8;
  const circumference = 2 * Math.PI * radius;
  
  // Calculate percentage and dash offset
  let percent = 0;
  let colorClass = 'stroke-info';
  let isTargetMet = false;

  if (type === 'tfirm') {
    percent = Math.min(100, Math.max(0, value));
    isTargetMet = value >= 95;
    colorClass = isTargetMet ? 'var(--color-success)' : value >= 85 ? 'var(--color-warning)' : 'var(--color-danger)';
  } else if (type === 'reca') {
    // RECA is cost ratio, < 100% is good. Let's map it visually so that smaller is filled green, higher is danger
    percent = Math.min(100, Math.max(0, (150 - value) * (100 / 150))); // Visual fill helper
    isTargetMet = value < 100;
    colorClass = isTargetMet ? 'var(--color-success)' : 'var(--color-danger)';
  } else if (type === 'irco') {
    percent = Math.min(100, Math.max(0, value));
    isTargetMet = value >= 80; // Let's say 80%+ is optimal coverage index
    colorClass = isTargetMet ? 'var(--color-success)' : value >= 60 ? 'var(--color-warning)' : 'var(--color-danger)';
  }

  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="glass-panel" style={{ padding: '24px', position: 'relative', overflow: 'visible' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
        <div>
          <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            {title}
            <span 
              onClick={() => setShowTooltip(!showTooltip)}
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              style={{ cursor: 'pointer', color: 'var(--text-muted)', display: 'inline-flex', alignItems: 'center' }}
            >
              <HelpCircle size={16} />
            </span>
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>{definition}</p>
        </div>
        
        <div style={{
          display: 'inline-flex',
          padding: '6px 12px',
          borderRadius: '10px',
          backgroundColor: isTargetMet ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
          color: isTargetMet ? 'var(--color-success)' : 'var(--color-danger)',
          fontSize: '0.75rem',
          fontWeight: 700,
          fontFamily: 'var(--font-display)',
          alignItems: 'center',
          gap: '4px'
        }}>
          {isTargetMet ? <CheckCircle2 size={12} /> : <ShieldAlert size={12} />}
          {isTargetMet ? 'META ALCANZADA' : 'FUERA DE META'}
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-around', gap: '20px', margin: '20px 0 10px 0' }}>
        {/* Dial Widget */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
          <div className="dial-container" style={{ width: '130px', height: '130px' }}>
            <svg className="dial-svg" width="130" height="130" viewBox="0 0 120 120">
              <circle 
                className="dial-bg" 
                cx="60" 
                cy="60" 
                r={radius} 
                stroke="var(--border-color)"
                strokeWidth={strokeWidth}
                fill="none"
              />
              <circle 
                className="dial-progress" 
                cx="60" 
                cy="60" 
                r={radius} 
                stroke={colorClass}
                strokeWidth={strokeWidth}
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="none"
                style={{
                  filter: `drop-shadow(0 0 4px ${colorClass})`
                }}
              />
            </svg>
            <div className="dial-value" style={{ transform: 'translateY(-2px)' }}>
              <span>{value}{symbol}</span>
            </div>
          </div>
          <span style={{ 
            fontSize: '0.72rem', 
            color: 'var(--text-muted)', 
            fontWeight: 800,
            textTransform: 'uppercase',
            letterSpacing: '0.05em',
            marginTop: '2px',
            textAlign: 'center'
          }}>
            META: {target}
          </span>
        </div>

        {/* Target and Info text */}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem' }}>
            <Target size={16} style={{ color: 'var(--color-primary)' }} />
            <div>
              <span style={{ fontWeight: 600, color: 'var(--text-header)' }}>Objetivo de Gestión: </span>
              <span style={{ color: 'var(--text-main)' }}>{target}</span>
            </div>
          </div>
          
          <div style={{ 
            fontSize: '0.8rem', 
            padding: '10px 14px', 
            borderRadius: '12px', 
            backgroundColor: 'rgba(148, 163, 184, 0.05)',
            borderLeft: `3px solid ${colorClass}`,
            color: 'var(--text-main)',
            lineHeight: 1.4
          }}>
            <strong>Impacto:</strong> {impact}
          </div>
        </div>
      </div>

      {/* Floating Justification Tooltip/Card */}
      {showTooltip && (
        <div className="glass-panel" style={{
          position: 'absolute',
          top: '40px',
          left: '20px',
          right: '20px',
          zIndex: 100,
          padding: '16px',
          fontSize: '0.82rem',
          lineHeight: 1.45,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          borderLeft: '4px solid var(--color-primary)',
          backgroundColor: 'var(--bg-secondary)',
          color: 'var(--text-main)'
        }}>
          <h4 style={{ margin: '0 0 6px 0', fontSize: '0.9rem', color: 'var(--color-primary)' }}>
            Justificación Técnica (Estrategia de Blindaje)
          </h4>
          <p style={{ margin: 0, fontStyle: 'italic' }}>"{justification}"</p>
        </div>
      )}
    </div>
  );
};
