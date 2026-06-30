import React, { useState } from 'react';
import type { RiskItem } from '../types';
import { ShieldCheck, ShieldAlert, Award, ChevronRight, Scale, CheckSquare } from 'lucide-react';

interface RiskMatrixProps {
  risks: RiskItem[];
}

export const RiskMatrix: React.FC<RiskMatrixProps> = ({ risks }) => {
  const [activeArea, setActiveArea] = useState<string | null>('Interoperabilidad');
  const [showCertificate, setShowCertificate] = useState(false);

  const selectedRisk = risks.find(r => r.area === activeArea);

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Scale size={20} style={{ color: 'var(--color-primary)' }} />
            Blindaje y Gestión de Riesgos (Matriz de Mitigación)
          </h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
            Estrategias de viabilidad y cumplimiento regulatorio
          </p>
        </div>

        <button 
          onClick={() => setShowCertificate(!showCertificate)}
          className="btn-playful btn-outline"
          style={{ fontSize: '0.75rem', padding: '8px 12px', borderColor: 'var(--color-success)', color: 'var(--color-success)', background: 'rgba(16, 185, 129, 0.05)' }}
        >
          <Award size={14} />
          {showCertificate ? 'Ver Matriz' : 'NOM-024 SSA3 Certificate'}
        </button>
      </div>

      {!showCertificate ? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '20px' }}>
          {/* List of Risk Areas */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {risks.map(r => (
              <div 
                key={r.id}
                onClick={() => setActiveArea(r.area)}
                style={{
                  padding: '14px 16px',
                  borderRadius: '14px',
                  cursor: 'pointer',
                  border: `1.5px solid ${activeArea === r.area ? 'var(--color-primary)' : 'var(--border-color)'}`,
                  backgroundColor: activeArea === r.area ? 'var(--color-primary-glow)' : 'var(--bg-secondary)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  transition: 'all 0.2s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    backgroundColor: r.area === 'Interoperabilidad' ? 'var(--color-primary)' : r.area === 'Calidad de Datos' ? 'var(--color-warning)' : 'var(--color-success)'
                  }}></div>
                  <span style={{ fontWeight: 600, fontSize: '0.85rem', color: 'var(--text-header)' }}>
                    {r.area}
                  </span>
                </div>
                <ChevronRight size={16} style={{ color: activeArea === r.area ? 'var(--color-primary)' : 'var(--text-muted)' }} />
              </div>
            ))}
          </div>

          {/* Risk Detail Panel */}
          {selectedRisk && (
            <div className="glass-panel" style={{ 
              padding: '20px', 
              backgroundColor: 'rgba(148, 163, 184, 0.02)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              animation: 'fadeIn 0.3s ease'
            }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Desafío / Área de Riesgo
                </div>
                <h4 style={{ margin: '4px 0 0 0', fontSize: '1.1rem', color: 'var(--text-header)' }}>
                  {selectedRisk.risk}
                </h4>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Consecuencia Operativa
                </div>
                <div style={{ 
                  fontSize: '0.82rem', 
                  color: 'var(--color-danger)', 
                  backgroundColor: 'rgba(239, 68, 68, 0.05)',
                  padding: '8px 12px',
                  borderRadius: '10px',
                  fontWeight: 500,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <ShieldAlert size={14} />
                  {selectedRisk.consequence}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>
                  Estrategia de Mitigación
                </div>
                <div style={{ 
                  fontSize: '0.85rem', 
                  color: 'var(--text-main)', 
                  backgroundColor: 'var(--bg-secondary)',
                  padding: '12px 16px',
                  borderRadius: '12px',
                  borderLeft: '4px solid var(--color-success)',
                  lineHeight: 1.45
                }}>
                  {selectedRisk.mitigation}
                </div>
              </div>

              <div style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '6px', 
                fontSize: '0.75rem', 
                color: 'var(--text-muted)',
                borderTop: '1px solid var(--border-color)',
                paddingTop: '10px'
              }}>
                <CheckSquare size={14} style={{ color: 'var(--color-success)' }} />
                <span>Normatividad Relacionada: <strong>{selectedRisk.norm}</strong></span>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Certificate View */
        <div style={{ 
          padding: '24px', 
          borderRadius: '16px', 
          border: '2px solid rgba(16, 185, 129, 0.3)',
          background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.02), rgba(2, 132, 199, 0.05))',
          boxShadow: 'inset 0 0 20px rgba(16, 185, 129, 0.05)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          animation: 'fadeIn 0.3s ease',
          position: 'relative'
        }}>
          <div style={{ position: 'absolute', top: '12px', right: '12px', fontSize: '0.65rem', color: 'var(--color-success)', fontWeight: 700, border: '1px solid var(--color-success)', padding: '2px 6px', borderRadius: '4px' }}>
            REGULATORIO OK
          </div>

          <ShieldCheck size={48} style={{ color: 'var(--color-success)', marginBottom: '12px', filter: 'drop-shadow(0 0 8px rgba(16, 185, 129, 0.4))' }} />
          
          <h4 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-header)', fontFamily: 'var(--font-display)' }}>
            Certificado de Interoperabilidad Normativa
          </h4>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
            Alineación al Expediente Clínico Electrónico e Interoperabilidad en Salud
          </p>

          <div style={{ 
            width: '100%', 
            maxWidth: '440px',
            backgroundColor: 'var(--bg-secondary)', 
            border: '1px solid var(--border-color)', 
            borderRadius: '12px',
            padding: '14px',
            fontSize: '0.8rem',
            textAlign: 'left',
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            color: 'var(--text-main)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Estándar Oficial:</span>
              <strong>NOM-024-SSA3-2012</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Estructura de Datos:</span>
              <strong>HL7 FHIR v4.0.1 (JSON/XML)</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Seguridad de Traspasos:</span>
              <strong>Firma Electrónica Avanzada (FIEL)</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Cifrado del Canal:</span>
              <strong>TLS 1.3 / AES-256 GCM</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span>Soberanía de Datos:</span>
              <strong>Preservada por Unidad Central</strong>
            </div>
          </div>

          <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '16px', fontStyle: 'italic' }}>
            "La interoperabilidad es funcional y legalmente impecable bajo arquitectura middleware agnóstica a marcas."
          </p>
        </div>
      )}
    </div>
  );
};
