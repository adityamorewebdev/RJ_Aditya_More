const SHOW_GUARD = false;

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
  @keyframes scanlineMove { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
  @keyframes fadeUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
  @keyframes shapePulse { 0%,100%{box-shadow:0 0 0 0 #00E5CC30} 50%{box-shadow:0 0 0 8px #00E5CC00} }
  @keyframes glowBreathe { 0%,100%{filter:drop-shadow(0 0 8px #FF005540)} 50%{filter:drop-shadow(0 0 20px #FF005580)} }

  .shape-overlay { font-family:'Rajdhani',sans-serif; }
  .shape-card {
    background: #0f0f18;
    border: 1px solid #ffffff15;
    padding: 28px 24px;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    cursor: pointer;
    transition: all 0.35s cubic-bezier(0.34,1.56,0.64,1);
    position: relative;
    overflow: hidden;
    min-width: 130px;
  }
  .shape-card::before {
    content: '';
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: #00E5CC;
    box-shadow: 0 0 12px #00E5CC;
    transition: all 0.3s;
  }
  .shape-card:hover {
    border-color: #FF005560;
    transform: translateY(-8px) scale(1.04);
    box-shadow: 0 24px 60px #FF005520, inset 0 0 30px #FF005508;
  }
  .shape-card:hover::before {
    background: #FF0055;
    box-shadow: 0 0 20px #FF0055;
  }
  .shape-card:hover .shape-symbol {
    text-shadow: 0 0 30px #FF005580;
    transform: scale(1.15);
  }
  .shape-symbol {
    font-size: 3.2rem;
    color: #F0EBE3;
    transition: all 0.3s;
    display: block;
    line-height: 1;
  }
  .shape-label {
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1rem;
    letter-spacing: 0.2em;
    color: #8888aa;
    transition: color 0.3s;
  }
  .shape-card:hover .shape-label { color: #FF0055; }

  .scanner-line {
    position: absolute;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, transparent, #00E5CC40, transparent);
    animation: scanlineMove 4s linear infinite;
    pointer-events: none;
  }
`;

const shapes = [
  { id: 'circle',   symbol: '○', label: 'CIRCLE',   hint: 'Easiest' },
  { id: 'triangle', symbol: '△', label: 'TRIANGLE', hint: 'Medium' },
  { id: 'star',     symbol: '★', label: 'STAR',     hint: 'Hardest' },
];

export default function ShapeSelector({ onSelect }) {
  return (
    <>
      <style>{css}</style>
      <div
        className="shape-overlay"
        style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'rgba(6,6,8,0.97)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backgroundImage: 'linear-gradient(#ffffff03 1px,transparent 1px),linear-gradient(90deg,#ffffff03 1px,transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      >
        <div className="scanner-line" />

        <div style={{ animation: 'fadeUp 0.5s ease both', textAlign: 'center', padding: '40px 20px' }}>
          {/* Label */}
          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.65rem', letterSpacing: '0.4em',
            color: '#FF0055', marginBottom: '16px',
          }}>
            [ DALGONA CHALLENGE ]
          </div>

          {/* Title */}
          <h1 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(2.8rem, 7vw, 5rem)',
            letterSpacing: '0.08em', color: '#F0EBE3',
            lineHeight: 1, marginBottom: '8px',
            textShadow: '0 0 40px #ffffff10',
          }}>
            CHOOSE YOUR SHAPE
          </h1>
          <p style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: '1rem', color: '#8888aa', fontWeight: 500,
            marginBottom: '48px', letterSpacing: '0.05em',
          }}>
            Choose carefully. You cannot change it.
          </p>

          {/* Shape cards */}
          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            {shapes.map(s => (
              <button
                key={s.id}
                className="shape-card"
                onClick={() => onSelect(s.id)}
              >
                <span className="shape-symbol">{s.symbol}</span>
                <span className="shape-label">{s.label}</span>
                <span style={{
                  fontFamily: "'Share Tech Mono', monospace",
                  fontSize: '0.6rem', color: '#ffffff30',
                  letterSpacing: '0.1em',
                }}>
                  {s.hint}
                </span>
              </button>
            ))}
          </div>

          {/* Warning */}
          <div style={{
            marginTop: '40px',
            display: 'inline-flex', alignItems: 'center', gap: '8px',
            padding: '8px 20px',
            border: '1px solid #FF005530',
            background: '#FF005508',
          }}>
            <span style={{ color: '#FF0055', fontSize: '0.7rem' }}>▲</span>
            <span style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: '0.65rem', color: '#FF0055', letterSpacing: '0.15em',
            }}>
              BREAKING THE SHAPE MEANS ELIMINATION
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
