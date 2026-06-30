import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Play, Quote, AlertTriangle, ShieldCheck, Sparkles, TrendingUp, Compass } from 'lucide-react';

interface Slide {
  id: number;
  title: string;
  subtitle: string;
  points: { title: string; content: string }[];
  highlight?: string;
  bgGradient: string;
}

export const ExecutivePresentation: React.FC = () => {
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);
  const [animationClass, setAnimationClass] = useState('active');

  const slides: Slide[] = [
    {
      id: 1,
      title: "El Desafío del Abasto Nacional",
      subtitle: "Fragmentación y Silos en el Sistema de Salud",
      points: [
        { title: "El Problema", content: "La fragmentación del Sistema Nacional de Salud genera silos de información y opacidad en los costos de adquisición." },
        { title: "La Consecuencia", content: "Compras de emergencia apresuradas, desabasto crítico y costos ocultos elevados que afectan la continuidad del tratamiento." },
        { title: "La Solución", content: "Red Integra, el ecosistema de interoperabilidad diseñado para sincronizar el abasto médico nacional." }
      ],
      highlight: "Pasando de la improvisación a la gestión basada en evidencia.",
      bgGradient: "linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)"
    },
    {
      id: 2,
      title: "Propuesta de Valor Estratégica",
      subtitle: "Oxígeno Operativo y Herramienta de Contención",
      points: [
        { title: "Concepto de Contención", content: "No sustituye los procesos de licitación pública central, actúa como una red de contención temporal." },
        { title: "Tiempo de Oxigenación", content: "Proporciona a los hospitales el tiempo y la visibilidad para ejecutar compras ordenadas y eficientes." },
        { title: "Operación por Evidencia", content: "Transforma la gestión de inventario de medicamentos e insumos de un modelo reactivo a uno impulsado por datos." }
      ],
      highlight: "Le damos a nuestras instituciones el tiempo logístico necesario para licitar mejor.",
      bgGradient: "linear-gradient(135deg, #0f172a 0%, #064e3b 100%)"
    },
    {
      id: 3,
      title: "Blindaje Metodológico",
      subtitle: "Indicadores de Alta Criticidad",
      points: [
        { title: "TFIRM (Fill Rate - 95% a 100%)", content: "Garantiza la seguridad clínica midiendo medicamentos entregados correctamente sin sustituciones de receta." },
        { title: "RECA (Eficiencia de Costos < 100%)", content: "Fuerza la rendición de cuentas involuntaria auditando desviaciones frente al costo de referencia." },
        { title: "IRCO (Cobertura Óptima 1-3 meses)", content: "Evita la caducidad y el desabasto manteniendo el stock ideal para compras y licitaciones centralizadas." }
      ],
      highlight: "Una triple garantía: seguridad del paciente, eficiencia del gasto y sostenibilidad logística.",
      bgGradient: "linear-gradient(135deg, #0f172a 0%, #311042 100%)"
    },
    {
      id: 4,
      title: "Impacto Institucional y Transparencia",
      subtitle: "Gobernanza de Abasto de Nivel Nacional",
      points: [
        { title: "Gobernanza Transparente", content: "Evidencia automáticamente desviaciones de precios e ineficiencias, obligando a una transparencia colaborativa." },
        { title: "Seguridad y NOM-024", content: "Canales cifrados extremo a extremo y firmas electrónicas avanzadas que blindan el intercambio de datos." },
        { title: "Escalabilidad Comprobada", content: "Modelo validado exitosamente en el Hospital General de México (HGM) y listo para despliegue sectorial." }
      ],
      highlight: "Arquitectura modular que envuelve y respeta los sistemas existentes sin cambiarlos.",
      bgGradient: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)"
    },
    {
      id: 5,
      title: "Visión de Futuro",
      subtitle: "Integración Nacional Inteligente",
      points: [
        { title: "Integración Progresiva", content: "Conexión de instituciones clave (IMSS, ISSSTE, PEMEX, SSA) a través de APIs robustas bajo protocolos HL7 FHIR." },
        { title: "Garantía de Acceso", content: "Asegura que ningún paciente sufra la interrupción de su tratamiento por fallas logísticas de stock." },
        { title: "Control de Cadena", content: "CCINSHAE toma el control estratégico de la cadena de suministro con visibilidad en tiempo real." }
      ],
      highlight: "Señor Comisionado, con Red Integra no eliminamos la compra pública; le damos a nuestras instituciones el oxígeno operativo necesario para licitar mejor, comprar más barato y, sobre todo, no fallarle nunca al paciente.",
      bgGradient: "linear-gradient(135deg, #0f172a 0%, #0369a1 100%)"
    }
  ];

  const changeSlide = (direction: 'next' | 'prev') => {
    setAnimationClass(direction === 'next' ? 'exit-left' : 'exit-right');
    
    setTimeout(() => {
      let nextIndex = currentSlideIndex;
      if (direction === 'next') {
        nextIndex = (currentSlideIndex + 1) % slides.length;
      } else {
        nextIndex = (currentSlideIndex - 1 + slides.length) % slides.length;
      }
      
      setCurrentSlideIndex(nextIndex);
      setAnimationClass(direction === 'next' ? 'enter-right' : 'enter-left');
      
      setTimeout(() => {
        setAnimationClass('active');
      }, 50);
    }, 300);
  };

  const getSlideIcon = (slideId: number) => {
    switch (slideId) {
      case 1: return <AlertTriangle size={32} style={{ color: 'var(--color-danger)' }} />;
      case 2: return <Compass size={32} style={{ color: 'var(--color-primary)' }} />;
      case 3: return <TrendingUp size={32} style={{ color: 'var(--color-secondary)' }} />;
      case 4: return <ShieldCheck size={32} style={{ color: 'var(--color-success)' }} />;
      case 5: return <Sparkles size={32} style={{ color: 'var(--color-accent)' }} />;
      default: return null;
    }
  };

  const currentSlide = slides[currentSlideIndex];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px', width: '100%' }}>
      {/* Slide Deck Card Container */}
      <div 
        className="slide-deck" 
        style={{ 
          background: currentSlide.bgGradient,
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
          color: '#ffffff'
        }}
      >
        <div className={`slide-content ${animationClass}`}>
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '10px' }}>
            {getSlideIcon(currentSlide.id)}
            <span style={{ fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: 'rgba(255,255,255,0.6)' }}>
              DIAPOSITIVA {currentSlide.id} DE 5
            </span>
          </div>

          <h2 style={{ color: '#ffffff', fontSize: '2.5rem', marginBottom: '4px', textAlign: 'center' }}>
            {currentSlide.title}
          </h2>
          <p style={{ color: 'var(--color-primary)', fontSize: '1.2rem', fontWeight: 500, marginBottom: '32px', fontFamily: 'var(--font-display)' }}>
            {currentSlide.subtitle}
          </p>

          {/* Points list */}
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(3, 1fr)', 
            gap: '24px', 
            width: '100%', 
            maxWidth: '1000px',
            textAlign: 'left',
            marginBottom: '40px'
          }}>
            {currentSlide.points.map((p, idx) => (
              <div 
                key={idx} 
                style={{ 
                  backgroundColor: 'rgba(255, 255, 255, 0.04)', 
                  border: '1px solid rgba(255, 255, 255, 0.1)', 
                  borderRadius: '16px',
                  padding: '18px',
                  backdropFilter: 'blur(8px)'
                }}
              >
                <div style={{ 
                  fontWeight: 700, 
                  fontSize: '0.9rem', 
                  color: 'var(--color-secondary)',
                  marginBottom: '8px',
                  fontFamily: 'var(--font-display)'
                }}>
                  {p.title}
                </div>
                <p style={{ fontSize: '0.82rem', color: '#e2e8f0', lineHeight: 1.5, margin: 0 }}>
                  {p.content}
                </p>
              </div>
            ))}
          </div>

          {/* Quote / Highlight area */}
          {currentSlide.highlight && (
            <div style={{ 
              maxWidth: '850px', 
              borderLeft: '4px solid var(--color-success)', 
              paddingLeft: '18px',
              margin: '0 auto',
              textAlign: 'left',
              display: 'flex',
              gap: '12px',
              alignItems: 'flex-start'
            }}>
              <Quote size={20} style={{ color: 'var(--color-success)', flexShrink: 0, marginTop: '4px' }} />
              <p style={{ 
                fontStyle: 'italic', 
                fontSize: currentSlide.id === 5 ? '1.1rem' : '0.95rem', 
                color: '#f8fafc',
                lineHeight: 1.45,
                fontWeight: currentSlide.id === 5 ? 600 : 400
              }}>
                {currentSlide.highlight}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Control Navigation Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px 20px', borderRadius: '16px', backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
        <button 
          onClick={() => changeSlide('prev')} 
          className="btn-playful btn-outline"
          style={{ padding: '8px 16px' }}
        >
          <ChevronLeft size={16} /> Anterior
        </button>

        {/* Dots indicators */}
        <div style={{ display: 'flex', gap: '8px' }}>
          {slides.map((_, idx) => (
            <button 
              key={idx}
              onClick={() => {
                const direction = idx > currentSlideIndex ? 'next' : 'prev';
                setAnimationClass(direction === 'next' ? 'exit-left' : 'exit-right');
                setTimeout(() => {
                  setCurrentSlideIndex(idx);
                  setAnimationClass(direction === 'next' ? 'enter-right' : 'enter-left');
                  setTimeout(() => setAnimationClass('active'), 50);
                }, 300);
              }}
              style={{
                width: '10px',
                height: '10px',
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
                backgroundColor: currentSlideIndex === idx ? 'var(--color-primary)' : 'var(--border-color)',
                transform: currentSlideIndex === idx ? 'scale(1.3)' : 'scale(1)',
                transition: 'all 0.3s ease'
              }}
            />
          ))}
        </div>

        <button 
          onClick={() => changeSlide('next')} 
          className="btn-playful btn-outline"
          style={{ padding: '8px 16px' }}
        >
          Siguiente <ChevronRight size={16} />
        </button>
      </div>

      {/* Slide Helper Tips */}
      <div className="glass-panel" style={{ padding: '16px', display: 'flex', alignItems: 'center', gap: '12px', background: 'var(--color-primary-glow)', borderColor: 'var(--color-primary)' }}>
        <Play size={20} style={{ color: 'var(--color-primary)' }} />
        <span style={{ fontSize: '0.82rem', color: 'var(--text-main)', lineHeight: 1.4 }}>
          <strong>Consejo de Presentación:</strong> {currentSlideIndex === 4 
            ? "Cierre la diapositiva con tono firme de liderazgo institucional, recalcando que el abasto seguro de Red Integra da 'oxígeno operativo' y blinda el proceso administrativo."
            : currentSlideIndex === 2 
              ? "Enfatice que la tasa TFIRM es de Fill Rate real (sin sustituciones terapéuticas), por lo que se asocia directamente a la seguridad del paciente clínico."
              : "Deslice la presentación interactiva mientras usa el Dashboard para ilustrar los conceptos de flujo en tiempo real."}
        </span>
      </div>
    </div>
  );
};
