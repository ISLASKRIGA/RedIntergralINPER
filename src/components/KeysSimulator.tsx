import React, { useState, useEffect } from 'react';
import type { Hospital, MedicalKey, Transfer } from '../types';
import { Search, ShieldAlert, Zap, Layers, RefreshCcw, Sparkles } from 'lucide-react';

interface KeysSimulatorProps {
  keys: MedicalKey[];
  selectedHospital: Hospital;
  hospitals: Hospital[];
  onTriggerTransfer: (transfer: Transfer) => void;
  activeTransfer: Transfer | null;
}

export const KeysSimulator: React.FC<KeysSimulatorProps> = ({
  keys,
  selectedHospital,
  hospitals,
  onTriggerTransfer,
  activeTransfer
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedKey, setSelectedKey] = useState<MedicalKey | null>(null);
  
  // Middleware simulation log state
  const [simulationLog, setSimulationLog] = useState<string[]>([]);
  const [simulationStep, setSimulationStep] = useState(0);
  const [simulating, setSimulating] = useState(false);
  const [selectedDonor, setSelectedDonor] = useState<Hospital | null>(null);
  const [simulatedQuantity, setSimulatedQuantity] = useState(500);

  // Set default selected key
  useEffect(() => {
    if (keys.length > 0 && !selectedKey) {
      setSelectedKey(keys[0]);
    }
  }, [keys, selectedKey]);

  // Filter keys based on search
  const filteredKeys = keys.filter(k => 
    k.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    k.code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getCoverageStats = (key: MedicalKey, hospital: Hospital) => {
    const stock = hospital.stocks[key.code] || 0;
    const cpm = hospital.cpm[key.code] || 1;
    const coverage = Number((stock / cpm).toFixed(1));
    
    let status: 'optimal' | 'warning' | 'critical' = 'optimal';
    if (coverage < 1.0) status = 'critical';
    else if (coverage > 3.0) status = 'warning'; // Excess inventory risk of caducidad

    return { stock, cpm, coverage, status };
  };

  // Simulate dropping stock to 0 (crisis)
  const handleSimulateCrisis = () => {
    if (!selectedKey) return;
    
    // We update local state in parent via mutation or here. Wait, we can mutate the selectedHospital object in this view temporarily, or since hospitals is passed, we can manipulate it. Wait, it's cleaner to let the App.tsx state handle this. But for simplicity, we can let App.tsx handle it, or we can mock it by having a temporary state modification in App.tsx. Let's make sure our simulator allows trigger.
    // For now, let's just trigger a local event to set this key's stock to 0 for the selected hospital.
    selectedHospital.stocks[selectedKey.code] = 0;
    
    // Force re-render
    setSearchTerm(prev => prev + ' ');
    setTimeout(() => setSearchTerm(prev => prev.trim()), 10);
  };

  // Find a donor hospital that has surplus coverage (>3 months)
  const findPotentialDonors = (key: MedicalKey) => {
    return hospitals.filter(h => {
      if (h.id === selectedHospital.id) return false;
      const stats = getCoverageStats(key, h);
      return stats.stock > 0 && stats.coverage >= 2.0; // Has excess stock or at least stable
    });
  };

  const donors = selectedKey ? findPotentialDonors(selectedKey) : [];

  // Start Red Integra Middleware handshake and transfer simulation
  const handleStartTransferSimulation = () => {
    if (!selectedKey || !selectedDonor || simulating) return;

    setSimulating(true);
    setSimulationStep(1);
    setSimulationLog([`[1/5] 📡 Iniciando solicitud de traspaso en Red Integra para: ${selectedKey.name}...`]);

    const logs = [
      `[1/5] 🛡️ Verificación de Seguridad y Cumplimiento Normativo (NOM-024-SSA3-2012)...`,
      `[1/5] 🔑 Autenticación de firmas electrónicas avanzadas del personal emisor y receptor... OK ✅`,
      `[2/5] 🔗 Estableciendo túnel seguro mediante API Gateway Middleware...`,
      `[2/5] 📁 Extracción segura de bases de datos locales (IMSS/ISSSTE/HGM/SSA) sin carga administrativa... OK ✅`,
      `[3/5] 🛠️ Empaquetando mensajería estructurada bajo estándar internacional HL7 FHIR v4.0.1...`,
      `[3/5] 📄 Validación de esquema XML/JSON para Recursos de Inventario (SupplyDelivery)... OK ✅`,
      `[4/5] 📊 Auditoría y Análisis Financiero del Traspaso (Métrica RECA)...`,
      `[4/5] 💸 Costo base emisor vs de referencia: RECA = 92% (Eficiencia financiera comprobada)... OK ✅`,
      `[5/5] 📦 Autorizando movimiento físico. Oxígeno operativo activo en camino...`,
      `[5/5] 🚀 Traspaso ejecutándose en tiempo real. ¡Insumos transferidos con éxito! 🎉`
    ];

    let currentLogIndex = 0;
    const interval = setInterval(() => {
      if (currentLogIndex < logs.length) {
        setSimulationLog(prev => [...prev, logs[currentLogIndex]]);
        setSimulationStep(Math.floor(currentLogIndex / 2) + 1);
        currentLogIndex++;
      } else {
        clearInterval(interval);
        setSimulating(false);
        setSimulationStep(5);

        // Actually trigger the transfer in parent state
        onTriggerTransfer({
          id: Math.random().toString(36).substring(7),
          originHospitalId: selectedDonor.id,
          destinationHospitalId: selectedHospital.id,
          keyCode: selectedKey.code,
          quantity: simulatedQuantity,
          reca: 92, // mock RECA
          status: 'completed',
          log: logs,
          timestamp: new Date().toLocaleTimeString()
        });
      }
    }, 900);
  };

  return (
    <div className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div>
        <h3 style={{ margin: '0 0 4px 0', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Layers size={20} style={{ color: 'var(--color-primary)' }} />
          Simulador de Oxígeno Operativo (Abasto)
        </h3>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
          Visualiza cómo Red Integra optimiza el inventario en tiempo real
        </p>
      </div>

      {/* Grid: Selector de Claves y Detalle */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1.8fr', gap: '20px' }}>
        {/* Col 1: Buscador y lista de claves */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ position: 'relative' }}>
            <input 
              type="text" 
              placeholder="Buscar clave o nombre..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px 10px 36px',
                borderRadius: '12px',
                border: '1.5px solid var(--border-color)',
                backgroundColor: 'var(--bg-primary)',
                color: 'var(--text-main)',
                fontSize: '0.85rem',
                outline: 'none',
                fontFamily: 'var(--font-sans)'
              }}
            />
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '12px', color: 'var(--text-muted)' }} />
          </div>

          <div style={{ 
            height: '240px', 
            overflowY: 'auto', 
            border: '1px solid var(--border-color)', 
            borderRadius: '12px',
            backgroundColor: 'rgba(148, 163, 184, 0.02)'
          }}>
            {filteredKeys.map(k => {
              const stats = getCoverageStats(k, selectedHospital);
              return (
                <div 
                  key={k.code}
                  onClick={() => { setSelectedKey(k); setSelectedDonor(null); setSimulationLog([]); setSimulationStep(0); }}
                  style={{
                    padding: '10px 14px',
                    cursor: 'pointer',
                    backgroundColor: selectedKey?.code === k.code ? 'var(--color-primary-glow)' : 'transparent',
                    borderBottom: '1px solid var(--border-color)',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    transition: 'all 0.2s ease'
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.85rem', color: selectedKey?.code === k.code ? 'var(--color-primary)' : 'var(--text-header)' }}>
                      {k.name}
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                      Clave: {k.code}
                    </div>
                  </div>

                  <span style={{
                    padding: '3px 8px',
                    borderRadius: '8px',
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    backgroundColor: stats.status === 'critical' ? 'rgba(239, 68, 68, 0.1)' : stats.status === 'warning' ? 'rgba(245, 158, 11, 0.1)' : 'rgba(16, 185, 129, 0.1)',
                    color: stats.status === 'critical' ? 'var(--color-danger)' : stats.status === 'warning' ? 'var(--color-warning)' : 'var(--color-success)'
                  }}>
                    {stats.coverage} m
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Col 2: Detalle y Handshake Middleware */}
        {selectedKey && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Status Panel for Selected Key */}
            {(() => {
              const stats = getCoverageStats(selectedKey, selectedHospital);
              return (
                <div style={{
                  padding: '14px',
                  borderRadius: '16px',
                  border: `1.5px solid ${stats.status === 'critical' ? 'var(--color-danger)' : stats.status === 'warning' ? 'var(--color-warning)' : 'var(--color-success)'}`,
                  backgroundColor: stats.status === 'critical' ? 'rgba(239, 68, 68, 0.02)' : 'rgba(148, 163, 184, 0.02)',
                  position: 'relative',
                  overflow: 'hidden'
                }}>
                  {/* Bubble Container for Playful Oxigen Effect */}
                  {stats.status === 'optimal' && (
                    <div className="bubble-container">
                      <div className="bubble"></div>
                      <div className="bubble"></div>
                      <div className="bubble"></div>
                    </div>
                  )}

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                      <h4 style={{ margin: '0 0 4px 0', fontSize: '1rem', color: 'var(--text-header)' }}>
                        {selectedKey.name}
                      </h4>
                      <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{selectedKey.description}</p>
                    </div>
                    
                    <button 
                      onClick={handleSimulateCrisis}
                      disabled={stats.stock === 0}
                      className="btn-playful btn-outline"
                      style={{ fontSize: '0.72rem', padding: '6px 12px', borderStyle: 'dashed' }}
                    >
                      Simular Crisis (Stock 0)
                    </button>
                  </div>

                  <div style={{ display: 'flex', gap: '20px', marginTop: '14px' }}>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>STOCK ACTUAL</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-header)' }}>
                        {stats.stock} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>pzas</span>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>CONSUMO MENSUAL (CPM)</div>
                      <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--text-header)' }}>
                        {stats.cpm} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>pzas/mes</span>
                      </div>
                    </div>
                    <div>
                      <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>COBERTURA IRCO</div>
                      <div style={{ 
                        fontSize: '1.4rem', 
                        fontWeight: 800, 
                        color: stats.status === 'critical' ? 'var(--color-danger)' : stats.status === 'warning' ? 'var(--color-warning)' : 'var(--color-success)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}>
                        {stats.coverage} <span style={{ fontSize: '0.8rem', fontWeight: 500 }}>meses</span>
                        {stats.status === 'critical' && <ShieldAlert size={16} className="shake" style={{ color: 'var(--color-danger)' }} />}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Donor Hospital Selector */}
            {getCoverageStats(selectedKey, selectedHospital).stock === 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', animation: 'fadeIn 0.3s ease' }}>
                {/* Duolingo Mascot Alert Bubble */}
                <div className="floating-character" style={{ display: 'flex', alignItems: 'center', gap: '16px', marginTop: '10px' }}>
                  <svg viewBox="0 0 100 100" width="70" height="70" style={{ flexShrink: 0 }}>
                    {/* Feet */}
                    <circle cx="35" cy="85" r="7" fill="#ff9600" />
                    <circle cx="65" cy="85" r="7" fill="#ff9600" />
                    {/* Body */}
                    <rect x="15" y="15" width="70" height="70" rx="30" fill="#58cc02" stroke="#46a302" strokeWidth="4" />
                    {/* Belly */}
                    <rect x="25" y="48" width="50" height="30" rx="15" fill="#ffffff" />
                    {/* Left Eye */}
                    <circle cx="36" cy="38" r="15" fill="#ffffff" stroke="#46a302" strokeWidth="3" />
                    <circle cx="36" cy="38" r="7" fill="#3c3c3c" />
                    <circle cx="39" cy="35" r="2.5" fill="#ffffff" />
                    {/* Right Eye */}
                    <circle cx="64" cy="38" r="15" fill="#ffffff" stroke="#46a302" strokeWidth="3" />
                    <circle cx="64" cy="38" r="7" fill="#3c3c3c" />
                    <circle cx="67" cy="35" r="2.5" fill="#ffffff" />
                    {/* Beak */}
                    <polygon points="50,42 44,50 56,50" fill="#ff9600" stroke="#d87d00" strokeWidth="2" />
                  </svg>
                  
                  <div className="speech-bubble" style={{ 
                    flex: 1, 
                    border: '2px solid var(--color-danger)', 
                    color: 'var(--color-danger)',
                    fontWeight: 700,
                    fontSize: '0.82rem',
                    backgroundColor: 'rgba(234, 43, 43, 0.03)'
                  }}>
                    ¡Alerta Crítica! La cobertura de este medicamento está en cero. ¡Necesitamos solicitar oxígeno operativo de inmediato!
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap', width: '100%' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>CANTIDAD A TRASPASAR</label>
                    <input 
                      type="number" 
                      min="50" 
                      max="2000" 
                      step="50"
                      value={simulatedQuantity}
                      onChange={(e) => setSimulatedQuantity(Math.max(50, parseInt(e.target.value) || 50))}
                      style={{
                        width: '120px',
                        padding: '10px',
                        borderRadius: '12px',
                        border: '1.5px solid var(--border-color)',
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--text-main)',
                        fontSize: '0.85rem'
                      }}
                    />
                  </div>

                  <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '4px', minWidth: '200px' }}>
                    <label style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>HOSPITAL DONANTE (CON EXCEDENTE)</label>
                    <select 
                      value={selectedDonor?.id || ''} 
                      onChange={(e) => {
                        const h = hospitals.find(x => x.id === e.target.value);
                        setSelectedDonor(h || null);
                      }}
                      disabled={simulating || activeTransfer !== null}
                      style={{
                        padding: '10px',
                        borderRadius: '12px',
                        border: '1.5px solid var(--border-color)',
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--text-main)',
                        fontFamily: 'var(--font-sans)',
                        fontSize: '0.85rem',
                        width: '100%'
                      }}
                    >
                      <option value="">-- Seleccionar Hospital --</option>
                      {donors.map(d => {
                        const dStats = getCoverageStats(selectedKey, d);
                        return (
                          <option key={d.id} value={d.id}>
                            {d.shortName} (Stock: {dStats.stock} pzas | Cobertura: {dStats.coverage} meses)
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignSelf: 'stretch', justifyContent: 'flex-end' }}>
                    <button 
                      disabled={!selectedDonor || simulating || activeTransfer !== null}
                      onClick={handleStartTransferSimulation}
                      className="btn-playful btn-primary"
                      style={{ padding: '10px 16px', height: '42px' }}
                    >
                      {simulating ? <RefreshCcw size={16} className="spin" /> : <Zap size={16} />}
                      Traspaso Seguro
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Simulation Steps & Log Visualizer */}
            {simulationLog.length > 0 && (
              <div style={{
                marginTop: '4px',
                padding: '16px',
                borderRadius: '16px',
                backgroundColor: 'var(--bg-primary)',
                border: '1px solid var(--border-color)',
                fontFamily: 'Consolas, monospace',
                fontSize: '0.78rem',
                color: 'var(--text-main)',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                boxShadow: 'inset 0 2px 8px rgba(0,0,0,0.1)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px', color: 'var(--color-primary)', fontWeight: 600 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Sparkles size={14} /> Middleware Log Ecosistema
                  </span>
                  <span>Paso {simulationStep}/5</span>
                </div>

                {/* Progress bar visual */}
                <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border-color)', borderRadius: '2px', overflow: 'hidden' }}>
                  <div style={{
                    width: `${(simulationStep / 5) * 100}%`,
                    height: '100%',
                    backgroundColor: 'var(--color-success)',
                    boxShadow: '0 0 8px var(--color-success)',
                    transition: 'width 0.4s ease'
                  }}></div>
                </div>

                {/* Logs terminal style */}
                <div style={{ 
                  maxHeight: '130px', 
                  overflowY: 'auto', 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '4px',
                  scrollBehavior: 'smooth'
                }}>
                  {simulationLog.map((log, idx) => (
                    <div key={idx} style={{ 
                      color: log.includes('✅') || log.includes('🎉') ? 'var(--color-success)' : log.includes('🛡️') || log.includes('🔗') || log.includes('🛠️') || log.includes('📊') ? 'var(--color-primary)' : 'var(--text-main)',
                      paddingLeft: '6px'
                    }}>
                      {log}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
