import { useNavigate } from 'react-router-dom';

const css = `
  @keyframes elimFlicker { 0%,100%{opacity:1} 92%{opacity:1} 93%{opacity:0.4} 95%{opacity:1} 97%{opacity:0.6} 98%{opacity:1} }
  @keyframes elimFadeIn { from{opacity:0;transform:scale(1.08)} to{opacity:1;transform:scale(1)} }
  @keyframes pingOut { 0%{transform:scale(1);opacity:0.6} 100%{transform:scale(2.5);opacity:0} }

  .elim-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(4rem, 12vw, 8rem);
    letter-spacing: 0.08em;
    color: #FF0055;
    text-shadow: 0 0 60px #FF005580, 0 0 120px #FF005530;
    animation: elimFlicker 3s ease infinite;
    line-height: 1;
  }
  .elim-screen {
    font-family: 'Rajdhani', sans-serif;
    animation: elimFadeIn 0.4s ease both;
  }
  .btn-retry {
    background: #FF0055;
    color: white;
    border: none;
    padding: 14px 40px;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1.1rem;
    letter-spacing: 0.15em;
    cursor: pointer;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
    transition: all 0.3s;
    box-shadow: 0 0 24px #FF005560;
  }
  .btn-retry:hover {
    background: #ff2266;
    box-shadow: 0 0 50px #FF005580, 0 0 100px #FF005530;
    transform: translateY(-2px);
  }
  .btn-exit-elim {
    background: transparent;
    color: #00E5CC;
    border: 1px solid #00E5CC;
    padding: 13px 40px;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1.1rem;
    letter-spacing: 0.15em;
    cursor: pointer;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
    transition: all 0.3s;
  }
  .btn-exit-elim:hover {
    background: #00E5CC15;
    box-shadow: 0 0 30px #00E5CC40;
    transform: translateY(-2px);
  }
  .ping-ring {
    position: absolute;
    width: 300px; height: 300px;
    border-radius: 50%;
    border: 1px solid #FF005540;
    animation: pingOut 2s ease-out infinite;
    pointer-events: none;
  }
  .ping-ring:nth-child(2) { animation-delay: 0.7s; }
  .ping-ring:nth-child(3) { animation-delay: 1.4s; }
`;

const reasonText = {
  BROKE_SHAPE:  'You cracked the cookie.',
  TIME_UP:      'Time ran out.',
  LOW_ACCURACY: 'Your cut was too imprecise.',
};

export default function GameOverScreen({ score, onRestart }) {
  const navigate = useNavigate();

  return (
    <>
      <style>{css}</style>
      <div
        className="elim-screen"
        style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'rgba(6,6,8,0.93)',
          boxShadow: 'inset 0 0 150px #FF005528',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backgroundImage: 'linear-gradient(#FF005503 1px,transparent 1px),linear-gradient(90deg,#FF005503 1px,transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      >
        {/* Pulse rings */}
        <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center', inset: 0, pointerEvents: 'none' }}>
          <div className="ping-ring" />
          <div className="ping-ring" />
          <div className="ping-ring" />
        </div>

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '40px 20px' }}>
          {/* Status tag */}
          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.65rem', letterSpacing: '0.4em',
            color: '#FF005580', marginBottom: '16px',
          }}>
            [ GAME OVER ]
          </div>

          <div className="elim-title">ELIMINATED</div>

          {/* Divider */}
          <div style={{
            width: '80px', height: '1px',
            background: 'linear-gradient(90deg, transparent, #FF005560, transparent)',
            margin: '24px auto',
          }} />

          <p style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: '1.2rem', color: '#8888aa', fontWeight: 600,
            letterSpacing: '0.05em', marginBottom: score?.accuracy > 0 ? '12px' : '40px',
          }}>
            {reasonText[score?.reason] ?? 'You failed.'}
          </p>

          {score?.accuracy > 0 && (
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: '8px',
              padding: '6px 16px', marginBottom: '40px',
              border: '1px solid #ffffff10', background: '#ffffff05',
            }}>
              <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem', color: '#8888aa', letterSpacing: '0.1em' }}>
                ACCURACY
              </span>
              <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.85rem', color: '#F0EBE3' }}>
                {Math.round(score.accuracy)}%
              </span>
            </div>
          )}

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button className="btn-retry" onClick={onRestart}>TRY AGAIN</button>
            <button className="btn-exit-elim" onClick={() => navigate('/dashboard')}>EXIT</button>
          </div>

          {/* Player number style tag */}
          <div style={{
            marginTop: '40px',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.6rem', color: '#ffffff15', letterSpacing: '0.3em',
          }}>
            YOUR PARTICIPATION HAS BEEN TERMINATED
          </div>
        </div>
      </div>
    </>
  );
}
