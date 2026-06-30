import React, { useState } from 'react';
import type { Hospital, Transfer } from '../types';
import { ShieldCheck, Database, GitMerge, AlertTriangle } from 'lucide-react';

interface NetworkMapProps {
  hospitals: Hospital[];
  activeTransfer: Transfer | null;
  selectedHospitalId: string;
  onSelectHospital: (id: string) => void;
}

export const NetworkMap: React.FC<NetworkMapProps> = ({
  hospitals,
  activeTransfer,
  selectedHospitalId,
  onSelectHospital
}) => {
  const [hoveredNode, setHoveredNode] = useState<Hospital | null>(null);

  // SVG Dimension
  const width = 600;
  const height = 400;

  // Find coordinates for active transfer animation
  const getTransferPath = () => {
    if (!activeTransfer) return null;
    const origin = hospitals.find(h => h.id === activeTransfer.originHospitalId);
    const dest = hospitals.find(h => h.id === activeTransfer.destinationHospitalId);
    if (!origin || !dest) return null;

    const x1 = (origin.x / 100) * width;
    const y1 = (origin.y / 100) * height;
    const x2 = (dest.x / 100) * width;
    const y2 = (dest.y / 100) * height;

    return {
      d: `M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 - 40} ${x2} ${y2}`, // Curved path
      pathLiteral: `path('M ${x1} ${y1} Q ${(x1 + x2) / 2} ${(y1 + y2) / 2 - 40} ${x2} ${y2}')`,
      originName: origin.shortName,
      destName: dest.shortName
    };
  };

  const transferPath = getTransferPath();

  return (
    <div className="glass-panel" style={{ padding: '24px', position: 'relative', display: 'flex', flexDirection: 'column', height: '100%', minHeight: '480px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
        <div>
          <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <GitMerge size={20} className="pulse" style={{ color: 'var(--color-primary)' }} />
            Red de Interoperabilidad Nacional
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
            Nodos conectados mediante Middleware HL7 FHIR (NOM-024)
          </p>
        </div>
        
        {/* Status Indicator */}
        <div style={{ display: 'flex', gap: '8px', fontSize: '0.75rem', fontWeight: 600 }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-success)' }}>
            <ShieldCheck size={14} /> NOM-024 OK
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', color: 'var(--color-primary)' }}>
            <Database size={14} /> HL7 FHIR
          </span>
        </div>
      </div>

      {/* SVG Map Container */}
      <div style={{ 
        flex: 1, 
        position: 'relative', 
        border: '1px solid var(--border-color)', 
        borderRadius: '16px', 
        background: 'var(--bg-primary)',
        overflow: 'hidden',
        boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.05)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <svg width="100%" height="100%" viewBox={`0 0 ${width} ${height}`} style={{ position: 'absolute', top: 0, left: 0 }}>
          {/* Defs for gradients & glows */}
          <defs>
            <linearGradient id="activeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="var(--color-success)" />
              <stop offset="100%" stopColor="var(--color-primary)" />
            </linearGradient>
            <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="6" result="blur" />
              <feComposite in="SourceGraphic" in2="blur" operator="over" />
            </filter>
          </defs>

          {/* Background Grid Lines (Sci-fi styling) */}
          <g stroke="var(--border-color)" strokeWidth="0.5" opacity="0.3">
            {Array.from({ length: 12 }).map((_, i) => (
              <line key={`v-${i}`} x1={(width / 12) * i} y1="0" x2={(width / 12) * i} y2={height} />
            ))}
            {Array.from({ length: 8 }).map((_, i) => (
              <line key={`h-${i}`} x1="0" y1={(height / 8) * i} x2={width} y2={(height / 8) * i} />
            ))}
          </g>

          {/* Connection Lines between all nodes and the central coordinator (HGM) */}
          {hospitals.map((h) => {
            const hgm = hospitals.find(x => x.type === 'HGM');
            if (!hgm || h.id === hgm.id) return null;

            const x1 = (hgm.x / 100) * width;
            const y1 = (hgm.y / 100) * height;
            const x2 = (h.x / 100) * width;
            const y2 = (h.y / 100) * height;

            const isTransferringThisPath = activeTransfer && 
              ((activeTransfer.originHospitalId === h.id && activeTransfer.destinationHospitalId === hgm.id) ||
               (activeTransfer.originHospitalId === hgm.id && activeTransfer.destinationHospitalId === h.id));

            return (
              <line 
                key={`line-${h.id}`}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className={`network-path ${isTransferringThisPath ? 'active' : ''}`}
                style={{
                  stroke: isTransferringThisPath ? 'var(--color-success)' : 'var(--border-color)',
                  strokeWidth: isTransferringThisPath ? 3 : 1.5,
                  filter: isTransferringThisPath ? 'drop-shadow(0 0 6px var(--color-success))' : 'none'
                }}
              />
            );
          })}

          {/* Curved path for the active transfer (if any) */}
          {activeTransfer && transferPath && (
            <g>
              <path 
                d={transferPath.d} 
                fill="none" 
                stroke="var(--color-secondary)" 
                strokeWidth="3" 
                strokeDasharray="5,5"
                style={{ filter: 'drop-shadow(0 0 6px var(--color-secondary))' }}
              />
              
              {/* Floating medicine packet particle */}
              <g style={{
                offsetPath: transferPath.pathLiteral,
                animation: 'flow-particle 2s linear infinite',
              }}>
                <circle r="8" fill="url(#activeGrad)" style={{ filter: 'drop-shadow(0 0 8px var(--color-success))' }} />
                <path d="M-4 -3 L4 -3 L4 3 L-4 3 Z" fill="white" transform="scale(0.7)" />
              </g>
            </g>
          )}

          {/* Render Hospital Nodes */}
          {hospitals.map((h) => {
            const x = (h.x / 100) * width;
            const y = (h.y / 100) * height;
            const isSelected = h.id === selectedHospitalId;
            const isHovered = hoveredNode?.id === h.id;

            // Determine status color
            const color = h.status === 'optimal' 
              ? 'var(--color-success)' 
              : h.status === 'warning' 
                ? 'var(--color-warning)' 
                : 'var(--color-danger)';

            return (
              <g 
                key={h.id}
                onClick={() => onSelectHospital(h.id)}
                onMouseEnter={() => setHoveredNode(h)}
                onMouseLeave={() => setHoveredNode(null)}
                style={{ cursor: 'pointer' }}
              >
                {/* Outer pulsing ring for warning/critical status */}
                {h.status !== 'optimal' && (
                  <circle 
                    cx={x} 
                    cy={y} 
                    r={isSelected ? 26 : 20} 
                    fill="none" 
                    stroke={color} 
                    strokeWidth="1.5"
                    style={{
                      transformOrigin: `${x}px ${y}px`,
                      animation: 'pulse-ring 2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
                      opacity: 0.5
                    }}
                  />
                )}

                {/* Selection ring */}
                {isSelected && (
                  <circle 
                    cx={x} 
                    cy={y} 
                    r="22" 
                    fill="none" 
                    stroke="var(--color-primary)" 
                    strokeWidth="2.5" 
                    strokeDasharray="4 2"
                    style={{
                      transformOrigin: `${x}px ${y}px`,
                      animation: 'spin-slow 12s linear infinite'
                    }}
                  />
                )}

                {/* Main Node Circle */}
                <circle 
                  cx={x} 
                  cy={y} 
                  r={isSelected ? 16 : 12} 
                  fill={h.type === 'HGM' ? 'var(--color-primary)' : 'var(--bg-secondary)'} 
                  stroke={isSelected ? 'var(--color-primary)' : color} 
                  strokeWidth={isSelected ? 4 : 3}
                  style={{
                    filter: isHovered || isSelected ? 'drop-shadow(0 0 10px var(--color-primary-glow))' : 'none',
                    transition: 'all 0.2s ease'
                  }}
                />

                {/* Inner dot for central HGM or icons */}
                {h.type === 'HGM' && (
                  <circle cx={x} cy={y} r="6" fill="white" />
                )}

                {/* Hospital Shortname Text */}
                <text 
                  x={x} 
                  y={y + (isSelected ? 34 : 26)} 
                  textAnchor="middle" 
                  fill="var(--text-header)"
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: isSelected ? '0.78rem' : '0.7rem',
                    fontWeight: isSelected || isHovered ? 700 : 500,
                    transition: 'all 0.2s ease',
                    textShadow: '0 2px 4px rgba(0,0,0,0.1)'
                  }}
                >
                  {h.shortName}
                </text>
              </g>
            );
          })}
        </svg>

        {/* Hover Information Overlay */}
        {hoveredNode && (
          <div className="glass-panel" style={{
            position: 'absolute',
            bottom: '12px',
            left: '12px',
            right: '12px',
            padding: '12px 16px',
            backgroundColor: 'var(--bg-secondary)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.82rem',
            animation: 'fadeIn 0.2s ease',
            pointerEvents: 'none',
            zIndex: 10
          }}>
            <div>
              <div style={{ fontWeight: 700, color: 'var(--text-header)', fontSize: '0.9rem', marginBottom: '2px' }}>
                {hoveredNode.name}
              </div>
              <div style={{ display: 'flex', gap: '12px', color: 'var(--text-muted)', fontSize: '0.75rem' }}>
                <span>Tipo: <strong>{hoveredNode.type}</strong></span>
                <span>Estado: <strong style={{ color: hoveredNode.status === 'optimal' ? 'var(--color-success)' : hoveredNode.status === 'warning' ? 'var(--color-warning)' : 'var(--color-danger)' }}>{hoveredNode.status.toUpperCase()}</strong></span>
              </div>
            </div>
            
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: 'var(--text-header)' }}>{hoveredNode.tfirm}%</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>TFIRM</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: 'var(--text-header)' }}>{hoveredNode.reca}%</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>RECA</div>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontWeight: 800, color: 'var(--text-header)' }}>{hoveredNode.irco}%</div>
                <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>IRCO</div>
              </div>
            </div>
          </div>
        )}

        {/* Selected Node Alert Indicator */}
        {!hoveredNode && selectedHospitalId && (
          (() => {
            const h = hospitals.find(x => x.id === selectedHospitalId);
            if (!h || h.status === 'optimal') return null;

            return (
              <div className="shake" style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                padding: '6px 12px',
                backgroundColor: 'rgba(239, 68, 68, 0.1)',
                border: '1.5px solid var(--color-danger)',
                borderRadius: '10px',
                color: 'var(--color-danger)',
                fontSize: '0.75rem',
                fontWeight: 700,
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                <AlertTriangle size={14} />
                {h.status === 'critical' ? 'CRISIS DE ABASTO DETECTADA' : 'COBERTURA EN RIESGO'}
              </div>
            );
          })()
        )}
      </div>
    </div>
  );
};
