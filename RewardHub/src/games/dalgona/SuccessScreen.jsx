import { useNavigate } from 'react-router-dom';

const css = `
  @keyframes surviveFadeIn { from{opacity:0;transform:scale(0.96)} to{opacity:1;transform:scale(1)} }
  @keyframes coinDrop { from{opacity:0;transform:translateY(-20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes tealGlow { 0%,100%{text-shadow:0 0 40px #00E5CC60,0 0 80px #00E5CC20} 50%{text-shadow:0 0 80px #00E5CCaa,0 0 160px #00E5CC40} }
  @keyframes surviveRing { 0%{transform:scale(1);opacity:0.4} 100%{transform:scale(2.8);opacity:0} }

  .survive-title {
    font-family: 'Bebas Neue', sans-serif;
    font-size: clamp(4rem, 12vw, 8rem);
    letter-spacing: 0.08em;
    color: #00E5CC;
    animation: tealGlow 2.5s ease infinite;
    line-height: 1;
  }
  .survive-screen {
    font-family: 'Rajdhani', sans-serif;
    animation: surviveFadeIn 0.5s ease both;
  }
  .btn-claim {
    background: #00E5CC;
    color: #060608;
    border: none;
    padding: 14px 44px;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1.1rem;
    letter-spacing: 0.15em;
    cursor: pointer;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
    transition: all 0.3s;
    box-shadow: 0 0 24px #00E5CC50;
    display: inline-flex;
    align-items: center;
    gap: 8px;
  }
  .btn-claim:hover:not(:disabled) {
    background: #33eedd;
    box-shadow: 0 0 50px #00E5CC80, 0 0 100px #00E5CC30;
    transform: translateY(-2px);
  }
  .btn-claim:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }
  .btn-exit-success {
    background: transparent;
    color: #FF0055;
    border: 1px solid #FF0055;
    padding: 13px 44px;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1.1rem;
    letter-spacing: 0.15em;
    cursor: pointer;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
    transition: all 0.3s;
  }
  .btn-exit-success:hover {
    background: #FF005515;
    box-shadow: 0 0 30px #FF005540;
    transform: translateY(-2px);
  }
  .coin-reveal {
    animation: coinDrop 0.4s ease both;
  }
  .mission-tag {
    background: #00E5CC15;
    border: 1px solid #00E5CC40;
    color: #00E5CC;
    font-family: 'Share Tech Mono', monospace;
    font-size: 0.65rem;
    letter-spacing: 0.1em;
    padding: 4px 10px;
    display: inline-block;
  }
  .survive-ring {
    position: absolute;
    width: 300px; height: 300px;
    border-radius: 50%;
    border: 1px solid #00E5CC30;
    animation: surviveRing 2.4s ease-out infinite;
    pointer-events: none;
  }
  .survive-ring:nth-child(2) { animation-delay: 0.8s; }
  .survive-ring:nth-child(3) { animation-delay: 1.6s; }

  .spin { animation: spin 0.8s linear infinite; }
  @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
`;

export default function SuccessScreen({ score, reward, rewardLoading, onClaim }) {
  const navigate = useNavigate();

  return (
    <>
      <style>{css}</style>
      <div
        className="survive-screen"
        style={{
          position: 'fixed', inset: 0, zIndex: 50,
          background: 'rgba(6,6,8,0.93)',
          boxShadow: 'inset 0 0 150px #00E5CC18',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          backgroundImage: 'linear-gradient(#00E5CC03 1px,transparent 1px),linear-gradient(90deg,#00E5CC03 1px,transparent 1px)',
          backgroundSize: '60px 60px',
        }}
      >
        {/* Pulse rings */}
        <div style={{ position: 'absolute', display: 'flex', alignItems: 'center', justifyContent: 'center', inset: 0, pointerEvents: 'none' }}>
          <div className="survive-ring" />
          <div className="survive-ring" />
          <div className="survive-ring" />
        </div>

        <div style={{ position: 'relative', zIndex: 1, textAlign: 'center', padding: '40px 20px' }}>
          {/* Status tag */}
          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.65rem', letterSpacing: '0.4em',
            color: '#00E5CC80', marginBottom: '16px',
          }}>
            [ SUCCESS ]
          </div>

          <div className="survive-title">SURVIVED</div>

          {/* Accuracy */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '12px',
            padding: '10px 24px', margin: '24px 0',
            border: '1px solid #00E5CC30', background: '#00E5CC08',
          }}>
            <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#8888aa', letterSpacing: '0.2em' }}>
              ACCURACY
            </span>
            <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', color: '#FFB800', letterSpacing: '0.05em', lineHeight: 1 }}>
              {Math.round(score?.accuracy ?? 0)}%
            </span>
          </div>

          {/* Coin reward */}
          {reward && (
            <div className="coin-reveal" style={{ marginBottom: '28px' }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: '10px',
                padding: '12px 28px',
                background: '#FFB80015', border: '1px solid #FFB80040',
                marginBottom: '16px',
              }}>
                <svg width="18" height="18" viewBox="0 0 14 14">
                  <polygon points="7,1 8.8,5.4 13.5,5.4 9.8,8.2 11.2,12.9 7,10.1 2.8,12.9 4.2,8.2 0.5,5.4 5.2,5.4" fill="#FFB800" />
                </svg>
                <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.8rem', color: '#FFB800', letterSpacing: '0.05em', lineHeight: 1 }}>
                  {reward.coinsEarned} COINS EARNED
                </span>
              </div>

              {reward.missionsUpdated?.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', justifyContent: 'center' }}>
                  {reward.missionsUpdated.map(m => (
                    <span key={m} className="mission-tag">✓ {m}</span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div style={{ display: 'flex', gap: '16px', justifyContent: 'center', flexWrap: 'wrap', marginTop: reward ? '8px' : '40px' }}>
            {!reward && (
              <button
                className="btn-claim"
                onClick={onClaim}
                disabled={rewardLoading}
              >
                {rewardLoading ? (
                  <>
                    <span
                      style={{
                        display: 'inline-block', width: '14px', height: '14px',
                        border: '2px solid #060608', borderTopColor: 'transparent',
                        borderRadius: '50%',
                      }}
                      className="spin"
                    />
                    CLAIMING...
                  </>
                ) : '★ CLAIM REWARD'}
              </button>
            )}
            <button className="btn-exit-success" onClick={() => navigate('/dashboard')}>
              EXIT
            </button>
          </div>

          <div style={{
            marginTop: '36px',
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.6rem', color: '#ffffff12', letterSpacing: '0.3em',
          }}>
            YOU HAVE PROVEN YOURSELF — FOR NOW
          </div>
        </div>
      </div>
    </>
  );
}
