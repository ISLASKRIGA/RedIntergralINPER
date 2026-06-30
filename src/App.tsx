import { useState, useEffect } from 'react';
import type { Hospital, MedicalKey, Transfer, RiskItem } from './types';
import { IndicatorCard } from './components/IndicatorCard';
import { NetworkMap } from './components/NetworkMap';
import { KeysSimulator } from './components/KeysSimulator';
import { RiskMatrix } from './components/RiskMatrix';
import { ExecutivePresentation } from './components/ExecutivePresentation';
import { 
  Sun, 
  Moon, 
  Layers, 
  ShieldCheck, 
  MessageSquare, 
  HelpCircle, 
  ChevronRight, 
  Compass, 
  GitCommit
} from 'lucide-react';
import './App.css';

// Initial Mock Data
const INITIAL_KEYS: MedicalKey[] = [
  { code: '010.000.0101', name: 'Paracetamol 500mg', description: 'Analgesico y antipirético para control de dolor.', category: 'Anestesiología / Dolor', priceBase: 12.5 },
  { code: '010.000.1042', name: 'Insulina Humana Acc. Rápida', description: 'Tratamiento de diabetes mellitus insulino-dependiente.', category: 'Endocrinología', priceBase: 245.0 },
  { code: '010.000.4103', name: 'Ceftriaxona 1g Iny.', description: 'Antibiótico cefalosporínico de amplio espectro.', category: 'Infectología', priceBase: 89.0 },
  { code: '010.000.5254', name: 'Atorvastatina 20mg', description: 'Cardioprotector e hipolipemiante regulador de colesterol.', category: 'Cardiología', priceBase: 54.0 }
];

const INITIAL_HOSPITALS: Hospital[] = [
  {
    id: 'hgm',
    name: 'Hospital General de México',
    shortName: 'HGM (Central)',
    type: 'HGM',
    color: 'var(--color-primary)',
    x: 50,
    y: 50,
    tfirm: 97,
    reca: 92,
    irco: 88,
    stocks: {
      '010.000.0101': 5000,
      '010.000.1042': 800,
      '010.000.4103': 1200,
      '010.000.5254': 3000
    },
    cpm: {
      '010.000.0101': 2000,
      '010.000.1042': 350,
      '010.000.4103': 500,
      '010.000.5254': 1200
    },
    status: 'optimal'
  },
  {
    id: 'imss',
    name: 'IMSS Centro Médico Nacional Siglo XXI',
    shortName: 'IMSS CMN S-XXI',
    type: 'IMSS',
    color: '#0d9488',
    x: 20,
    y: 28,
    tfirm: 92,
    reca: 104,
    irco: 72,
    stocks: {
      '010.000.0101': 3000,
      '010.000.1042': 100, // Low coverage!
      '010.000.4103': 600,
      '010.000.5254': 1500
    },
    cpm: {
      '010.000.0101': 2200,
      '010.000.1042': 400, // CPM 400 vs stock 100 = 0.25 months
      '010.000.4103': 500,
      '010.000.5254': 1000
    },
    status: 'warning'
  },
  {
    id: 'issste',
    name: 'ISSSTE Centro Médico Nacional 20 de Noviembre',
    shortName: 'ISSSTE 20 Nov',
    type: 'ISSSTE',
    color: '#8b5cf6',
    x: 80,
    y: 28,
    tfirm: 89,
    reca: 112,
    irco: 58,
    stocks: {
      '010.000.0101': 500, // Low coverage!
      '010.000.1042': 300,
      '010.000.4103': 800,
      '010.000.5254': 400
    },
    cpm: {
      '010.000.0101': 1500, // CPM 1500 vs stock 500 = 0.3 months
      '010.000.1042': 200,
      '010.000.4103': 400,
      '010.000.5254': 800
    },
    status: 'critical'
  },
  {
    id: 'pemex',
    name: 'PEMEX Hospital Central Norte',
    shortName: 'PEMEX Central',
    type: 'PEMEX',
    color: '#fbbf24',
    x: 75,
    y: 72,
    tfirm: 95,
    reca: 96,
    irco: 91,
    stocks: {
      '010.000.0101': 2500,
      '010.000.1042': 600,
      '010.000.4103': 1000,
      '010.000.5254': 2000
    },
    cpm: {
      '010.000.0101': 1000,
      '010.000.1042': 150,
      '010.000.4103': 300,
      '010.000.5254': 600
    },
    status: 'optimal'
  },
  {
    id: 'ssa',
    name: 'SSA Hospital Juárez de México',
    shortName: 'SSA Juárez',
    type: 'SSA',
    color: '#ef4444',
    x: 25,
    y: 72,
    tfirm: 91,
    reca: 99,
    irco: 65,
    stocks: {
      '010.000.0101': 1800,
      '010.000.1042': 250,
      '010.000.4103': 100, // Low coverage!
      '010.000.5254': 800
    },
    cpm: {
      '010.000.0101': 1200,
      '010.000.1042': 180,
      '010.000.4103': 400, // CPM 400 vs stock 100 = 0.25 months
      '010.000.5254': 600
    },
    status: 'warning'
  }
];

const INITIAL_RISKS: RiskItem[] = [
  { 
    id: 'r1', 
    area: 'Interoperabilidad', 
    risk: 'Fragmentación de Sistemas Legados', 
    consequence: 'Bloqueo de datos en tiempo real y compras de emergencia con sobreprecio.', 
    mitigation: 'Implementar un Middleware de integración (API Gateway) agnóstico que extraiga datos en formato normalizado HL7 FHIR sin alterar las bases centrales.', 
    norm: 'NOM-024-SSA3-2012 / HL7 FHIR v4.0' 
  },
  { 
    id: 'r2', 
    area: 'Calidad de Datos', 
    risk: 'Inconsistencia en Catálogos de Insumos', 
    consequence: 'Falta de trazabilidad, duplicidad de claves e ineficiencia logística severa.', 
    mitigation: 'Limpieza y homologación masiva mediante catálogos maestros sectoriales del Expediente Clínico Electrónico.', 
    norm: 'NOM-024 SSA3 Catálogos Homologados' 
  },
  { 
    id: 'r3', 
    area: 'Normatividad', 
    risk: 'Incertidumbre en Transferencia de Activos', 
    consequence: 'Resistencia legal del personal administrativo por temor a auditorías.', 
    mitigation: 'Blindaje jurídico mediante control de acceso por roles, bitácoras de auditoría inalterables y uso obligatorio de firma electrónica avanzada (FIEL).', 
    norm: 'NOM-024-SSA3 / Ley de Firma Electrónica Avanzada' 
  }
];

const QA_ITEMS = [
  {
    q: "¿Cómo garantizamos la interoperabilidad con sistemas de farmacia tan dispares como los del IMSS, ISSSTE o Institutos Nacionales?",
    a: "No buscamos sustituir la infraestructura existente. Red Integra opera mediante un Middleware de integración que consume datos de manera estandarizada bajo protocolos HL7 FHIR. Somos agnósticos a la plataforma; nuestro sistema actúa como un traductor que normaliza la información de inventarios y consumos para que el Comisionado tenga una visión única, sin importar el software de origen de la unidad."
  },
  {
    q: "¿Qué riesgos de seguridad informática implica esta interconexión y cómo protegemos la información?",
    a: "La seguridad es nuestro pilar fundamental, cumpliendo estrictamente con la NOM-024-SSA3. Implementamos niveles de acceso por roles, cifrado de extremo a extremo y bitácoras de auditoría inalterables para cada movimiento. La soberanía de los datos de cada institución permanece intacta; solo compartimos la información necesaria para la trazabilidad del insumo y el correcto funcionamiento del ecosistema."
  },
  {
    q: "El personal de farmacia ya está saturado de trabajo. ¿Cómo evitaremos que esto sea visto como una carga administrativa adicional?",
    a: "Precisamente, este ecosistema está diseñado para eliminar la carga administrativa. Al automatizar la visibilidad de los insumos y los indicadores (TFIRM, RECA, IRCO), reducimos las llamadas telefónicas, los correos de búsqueda de insumos y la gestión manual de compras de de emergencia. El sistema trabaja por ellos, permitiéndoles enfocarse en la gestión clínica del paciente."
  },
  {
    q: "Algunos directores podrían no estar dispuestos a compartir sus costos de adquisición. ¿Cómo forzamos esta transparencia?",
    a: "La transparencia no es una opción, es una consecuencia del diseño del RECA. Al utilizar una línea base de comparación (proxy), el sistema evidencia automáticamente las desviaciones financieras. Ningún director deseará quedar fuera del rango de eficiencia de costos cuando los resultados sean comparables a nivel nacional; el indicador genera, por sí mismo, el incentivo institucional para alinearse a las mejores prácticas."
  },
  {
    q: "¿Este sistema intenta evadir las licitaciones públicas centrales?",
    a: "De ninguna manera. Red Integra es una herramienta de contención que da 'aire operativo' a las instituciones. Permite que los procesos de licitación sigan su curso natural sin la urgencia de la escasez, asegurando que, mientras llega el contrato central, el hospital tenga el insumo necesario para no interrumpir el tratamiento de ningún paciente."
  }
];

function App() {
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'presentation' | 'qa'>('dashboard');
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [hospitals, setHospitals] = useState<Hospital[]>(INITIAL_HOSPITALS);
  const [selectedHospitalId, setSelectedHospitalId] = useState<string>('hgm');
  const [activeTransfer, setActiveTransfer] = useState<Transfer | null>(null);
  const [transfersHistory, setTransfersHistory] = useState<Transfer[]>([]);

  // Q&A accordion state
  const [activeQaIdx, setActiveQaIdx] = useState<number | null>(0);

  // Set initial theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const selectedHospital = hospitals.find(h => h.id === selectedHospitalId) || hospitals[0];

  const handleToggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  // Trigger transfer and update stocks dynamically
  const handleTriggerTransfer = (transfer: Transfer) => {
    setActiveTransfer(transfer);
    setTransfersHistory(prev => [transfer, ...prev]);

    // Animate and complete transfer
    setTimeout(() => {
      setHospitals(prevHospitals => {
        return prevHospitals.map(h => {
          if (h.id === transfer.originHospitalId) {
            // Deduct stock from donor
            const newStocks = { ...h.stocks };
            newStocks[transfer.keyCode] = Math.max(0, (newStocks[transfer.keyCode] || 0) - transfer.quantity);
            
            // Calculate new IRCO coverage
            const cpm = h.cpm[transfer.keyCode] || 1;
            const newCoverage = newStocks[transfer.keyCode] / cpm;
            const newStatus = newCoverage < 1.0 ? 'critical' : newCoverage > 3.0 ? 'warning' : 'optimal';
            
            return {
              ...h,
              stocks: newStocks,
              irco: Math.round(Math.min(100, Math.max(20, h.irco - 5))), // Visual indicator shift
              status: newStatus
            };
          }
          if (h.id === transfer.destinationHospitalId) {
            // Add stock to receiver
            const newStocks = { ...h.stocks };
            newStocks[transfer.keyCode] = (newStocks[transfer.keyCode] || 0) + transfer.quantity;
            
            // Calculate new IRCO coverage
            const cpm = h.cpm[transfer.keyCode] || 1;
            const newCoverage = newStocks[transfer.keyCode] / cpm;
            const newStatus = newCoverage < 1.0 ? 'critical' : newCoverage > 3.0 ? 'warning' : 'optimal';
            
            return {
              ...h,
              stocks: newStocks,
              tfirm: Math.min(100, h.tfirm + 4), // Increase fill rate as a result
              irco: Math.round(Math.min(100, h.irco + 15)), // Increase coverage score
              status: newStatus
            };
          }
          return h;
        });
      });
      setActiveTransfer(null);
    }, 3000); // 3 seconds matching the floating particle animation
  };

  return (
    <div className="app-container">
      {/* Top Navbar */}
      <header className="glass-panel" style={{ 
        margin: '16px', 
        padding: '12px 24px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        borderRadius: '16px',
        borderWidth: '1.5px'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <img 
            src="/logo.png" 
            alt="Red Integra Logo" 
            style={{ 
              height: '60px', 
              borderRadius: '12px',
              backgroundColor: 'white',
              padding: '4px 12px',
              boxShadow: theme === 'dark' ? '0 0 12px rgba(255,255,255,0.15)' : '0 4px 6px rgba(0,0,0,0.05)',
              transition: 'all 0.3s ease',
              objectFit: 'contain'
            }} 
          />
          <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '4px 8px', borderRadius: '8px', background: 'var(--color-primary-glow)', color: 'var(--color-primary)', alignSelf: 'center' }}>
            V1.0
          </span>
        </div>

        {/* Tabs Selector */}
        <div className="tabs-nav">
          <button 
            onClick={() => setCurrentTab('dashboard')} 
            className={`tab-btn ${currentTab === 'dashboard' ? 'active' : ''}`}
          >
            <Compass size={16} /> Dashboard Operativo
          </button>
          <button 
            onClick={() => setCurrentTab('presentation')} 
            className={`tab-btn ${currentTab === 'presentation' ? 'active' : ''}`}
          >
            <Layers size={16} /> Presentación Ejecutiva
          </button>
          <button 
            onClick={() => setCurrentTab('qa')} 
            className={`tab-btn ${currentTab === 'qa' ? 'active' : ''}`}
          >
            <MessageSquare size={16} /> Q&A Comisionado
          </button>
        </div>

        {/* Theme Toggler & Help */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <button 
            onClick={handleToggleTheme}
            className="btn-playful btn-outline"
            style={{ padding: '8px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            {theme === 'dark' ? <Sun size={18} style={{ color: 'var(--color-warning)' }} /> : <Moon size={18} style={{ color: 'var(--color-primary)' }} />}
          </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '0 16px 16px 16px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
        
        {currentTab === 'dashboard' && (
          <div className="dashboard-grid">
            {/* Column 1: Map and Inventory Simulator */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              <NetworkMap 
                hospitals={hospitals} 
                activeTransfer={activeTransfer}
                selectedHospitalId={selectedHospitalId}
                onSelectHospital={setSelectedHospitalId}
              />
              
              <KeysSimulator 
                keys={INITIAL_KEYS}
                selectedHospital={selectedHospital}
                hospitals={hospitals}
                onTriggerTransfer={handleTriggerTransfer}
                activeTransfer={activeTransfer}
              />
            </div>

            {/* Column 2: Selected Hospital Indicators & Mitigation Matrix */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Selected Hospital Info */}
              <div className="glass-panel" style={{ padding: '20px 24px' }}>
                <h3 style={{ margin: '0 0 4px 0', fontSize: '1.2rem', color: 'var(--text-header)' }}>
                  {selectedHospital.name}
                </h3>
                <div style={{ display: 'flex', gap: '12px', color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '16px' }}>
                  <span>Estructura: <strong>{selectedHospital.type}</strong></span>
                  <span>Claves Activas: <strong>4 claves prioritarias</strong></span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  <IndicatorCard 
                    type="tfirm"
                    value={selectedHospital.tfirm}
                    title="TFIRM (Tasa de Fill Rate)"
                    definition="Porcentaje de medicamentos entregados sin sustitución terapéutica."
                    target="95% - 100%"
                    justification="Mide la capacidad de respuesta operativa frente a la demanda real en base a equivalencias estrictas, mitigando el riesgo clínico de sustitución inadecuada."
                    impact="Asegura el nivel de servicio óptimo para proteger el tratamiento prescrito y la seguridad clínica del paciente."
                  />

                  <IndicatorCard 
                    type="reca"
                    value={selectedHospital.reca}
                    title="RECA (Eficiencia de Costos)"
                    definition="Desviación de costos frente a la línea base de referencia."
                    target="< 100%"
                    justification="Elimina la asimetría de información. Crea un 'costo techo' para evitar que se cobren precios excesivos en traspasos de emergencia."
                    impact="Audita la transparencia financiera e incentiva la rendición de cuentas involuntaria de gastos de abasto."
                    symbol="%"
                  />

                  <IndicatorCard 
                    type="irco"
                    value={selectedHospital.irco}
                    title="IRCO (Cobertura Óptima)"
                    definition="Porcentaje de claves con inventario útil entre 1 y 3 meses."
                    target="Máxima Optimización"
                    justification="Resuelve la contradicción logística de tener inventarios en cero o saturados de caducidades próximas. Provee el 'oxígeno temporal' necesario."
                    impact="Mitiga el desabasto y la obsolescencia por caducidad, dándole aire a las licitaciones públicas tradicionales."
                  />
                </div>
              </div>

              {/* Risk Mitigation Matrix */}
              <RiskMatrix risks={INITIAL_RISKS} />

              {/* Bitácora de Traspasos Recientes */}
              {transfersHistory.length > 0 && (
                <div className="glass-panel" style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: '12px', animation: 'fadeIn 0.3s ease' }}>
                  <h3 style={{ margin: '0 0 4px 0', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '8px', fontFamily: 'var(--font-display)', color: 'var(--text-header)' }}>
                    <GitCommit size={18} style={{ color: 'var(--color-success)' }} />
                    Bitácora de Traspasos Recientes
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '160px', overflowY: 'auto' }}>
                    {transfersHistory.map((t, idx) => {
                      const origin = hospitals.find(h => h.id === t.originHospitalId);
                      const dest = hospitals.find(h => h.id === t.destinationHospitalId);
                      const key = INITIAL_KEYS.find(k => k.code === t.keyCode);
                      return (
                        <div key={t.id || idx} style={{ 
                          padding: '8px 12px', 
                          borderRadius: '10px', 
                          backgroundColor: 'var(--bg-primary)', 
                          border: '1px solid var(--border-color)',
                          fontSize: '0.78rem',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center'
                        }}>
                          <div>
                            <span style={{ fontWeight: 600, color: 'var(--text-header)' }}>{origin?.shortName}</span>
                            <span style={{ color: 'var(--text-muted)' }}> ➔ </span>
                            <span style={{ fontWeight: 600, color: 'var(--text-header)' }}>{dest?.shortName}</span>
                            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                              {key?.name} ({t.quantity} pzas)
                            </div>
                          </div>
                          <div style={{ textAlign: 'right' }}>
                            <span style={{ color: 'var(--color-success)', fontWeight: 700, fontSize: '0.7rem' }}>COMPLETO</span>
                            <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: '2px' }}>{t.timestamp}</div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {currentTab === 'presentation' && (
          <div style={{ maxWidth: '1100px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <div style={{ marginBottom: '10px' }}>
              <h2 style={{ fontSize: '1.6rem', margin: '0 0 4px 0', fontFamily: 'var(--font-display)' }}>
                Presentación del Proyecto Red Integra
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Material de presentación ejecutivo optimizado para el Comisionado de la CCINSHAE.
              </p>
            </div>
            <ExecutivePresentation />
          </div>
        )}

        {currentTab === 'qa' && (
          <div style={{ maxWidth: '900px', width: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <h2 style={{ fontSize: '1.6rem', margin: '0 0 4px 0', fontFamily: 'var(--font-display)' }}>
                Guion Estratégico y Respuestas Q&A
              </h2>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
                Preguntas frecuentes del Comisionado sobre la viabilidad técnica, normativa y cultural del ecosistema.
              </p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {QA_ITEMS.map((item, idx) => (
                <div 
                  key={idx} 
                  className="glass-panel" 
                  style={{ 
                    padding: '18px 24px', 
                    cursor: 'pointer',
                    borderColor: activeQaIdx === idx ? 'var(--color-primary)' : 'var(--border-color)',
                    backgroundColor: activeQaIdx === idx ? 'var(--bg-secondary)' : 'var(--bg-card)'
                  }}
                  onClick={() => setActiveQaIdx(activeQaIdx === idx ? null : idx)}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h3 style={{ 
                      margin: 0, 
                      fontSize: '1rem', 
                      color: activeQaIdx === idx ? 'var(--color-primary)' : 'var(--text-header)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px',
                      fontWeight: 600
                    }}>
                      <HelpCircle size={18} style={{ color: activeQaIdx === idx ? 'var(--color-primary)' : 'var(--text-muted)' }} />
                      {item.q}
                    </h3>
                    <ChevronRight size={18} style={{ 
                      transform: activeQaIdx === idx ? 'rotate(90deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s ease',
                      color: 'var(--text-muted)'
                    }} />
                  </div>

                  {activeQaIdx === idx && (
                    <div style={{ 
                      marginTop: '14px', 
                      paddingTop: '14px', 
                      borderTop: '1px solid var(--border-color)',
                      fontSize: '0.88rem',
                      lineHeight: 1.5,
                      color: 'var(--text-main)',
                      animation: 'fadeIn 0.2s ease'
                    }}>
                      <p style={{ margin: 0, whiteSpace: 'pre-line' }}>{item.a}</p>
                      
                      {idx === 2 && (
                        <div style={{ 
                          marginTop: '12px', 
                          padding: '10px 14px', 
                          borderRadius: '10px', 
                          backgroundColor: 'rgba(16, 185, 129, 0.05)',
                          borderLeft: '3px solid var(--color-success)',
                          fontSize: '0.8rem',
                          fontStyle: 'italic',
                          color: 'var(--text-header)'
                        }}>
                          "El mensaje clave: Señor Comisionado, con Red Integra no eliminamos la compra pública; le damos a nuestras instituciones el oxígeno operativo necesario para licitar mejor..."
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="glass-panel" style={{ 
        margin: '0 16px 16px 16px', 
        padding: '12px 24px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        fontSize: '0.75rem', 
        color: 'var(--text-muted)',
        borderRadius: '16px',
        borderWidth: '1.5px'
      }}>
        <div>
          © 2026 Red Integra. CCINSHAE - Hospital General de México. Todos los derechos reservados.
        </div>
        <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <ShieldCheck size={14} style={{ color: 'var(--color-success)' }} />
            Cumplimiento Oficial NOM-024-SSA3-2012
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
            <GitCommit size={14} style={{ color: 'var(--color-primary)' }} />
            Seguridad de Traspasos Cifrada FIEL
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
