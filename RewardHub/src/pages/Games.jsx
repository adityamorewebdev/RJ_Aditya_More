import { useNavigate } from 'react-router-dom';
import triangleGuard from '../assets/triangle-guard.png';
import circleGuard from '../assets/circle-guard.png';
import squareGuard from '../assets/square-guard.png';

// ─────────────────────────────────────────────────────────────────────────────
// GAME REGISTRY
// To add a new game: push one object to this array.
// Nothing else needs to change.
// ─────────────────────────────────────────────────────────────────────────────
const GAMES = [
  {
    id: 'dalgona',
    name: 'Dalgona Challenge',
    tagline: 'Cut the shape. Don\'t break it.',
    description: 'Trace the groove of your chosen shape without cracking the cookie. Steady hands. No second chances.',
    shape: '○',
    color: '#00E5CC',
    coinRange: '50–87',
    difficulty: 'MEDIUM',
    difficultyColor: '#FFB800',
    route: '/games/dalgona',
    available: true,
    guard: triangleGuard,
    guardAnim: 'floatSway 4s ease-in-out infinite',
  },
  {
    id: 'redlight',
    name: 'Red Light, Green Light',
    tagline: 'Move only when the light is green.',
    description: 'The doll is watching. Stop the instant the light turns red or face elimination.',
    shape: '●',
    color: '#FF0055',
    coinRange: '60–120',
    difficulty: 'HARD',
    difficultyColor: '#FF0055',
    route: '/games/redlight',
    available: false,
    guard: circleGuard,
    guardAnim: 'breathe 5s ease-in-out infinite',
  },
  {
    id: 'marbles',
    name: 'Marble Game',
    tagline: 'Predict odd or even. Win your opponent\'s marbles.',
    description: 'Read your opponent, bluff your hand. The player who takes all marbles survives.',
    shape: '◆',
    color: '#FFB800',
    coinRange: '40–150',
    difficulty: 'EASY',
    difficultyColor: '#00E5CC',
    route: '/games/marbles',
    available: false,
    guard: squareGuard,
    guardAnim: 'float 4s ease-in-out infinite',
  },
];

// ─────────────────────────────────────────────────────────────────────────────

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { background: #060608; }

  @keyframes gridMove     { from{background-position:0 0} to{background-position:60px 60px} }
  @keyframes scanlineMove { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
  @keyframes fadeSlideUp  { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
  @keyframes float        { 0%,100%{transform:translateY(0) rotate(0deg)} 50%{transform:translateY(-14px) rotate(-1deg)} }
  @keyframes floatSway    { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-10px) rotate(1.5deg)} }
  @keyframes breathe      { 0%,100%{transform:scale(1)} 50%{transform:scale(1.04)} }

  .games-page {
    min-height: 100vh;
    background: #060608;
    color: #F0EBE3;
    font-family: 'Rajdhani', sans-serif;
    background-image: linear-gradient(#ffffff03 1px,transparent 1px),linear-gradient(90deg,#ffffff03 1px,transparent 1px);
    background-size: 60px 60px;
    animation: gridMove 10s linear infinite;
    position: relative;
  }
  .games-scanner {
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, transparent, #FF005530, transparent);
    animation: scanlineMove 5s linear infinite;
    pointer-events: none;
    z-index: 10;
  }
  .game-card {
    background: #0f0f18;
    border: 1px solid #ffffff10;
    position: relative;
    overflow: hidden;
    transition: all 0.4s cubic-bezier(0.34,1.56,0.64,1);
    display: flex;
    flex-direction: column;
  }
  .game-card.available:hover {
    transform: translateY(-8px);
    border-color: var(--card-color);
    box-shadow: 0 24px 60px color-mix(in srgb, var(--card-color) 15%, transparent),
                inset 0 0 40px color-mix(in srgb, var(--card-color) 5%, transparent);
  }
  .game-card.available:hover .card-guard {
    transform: scale(1.12) rotate(-3deg);
    filter: drop-shadow(0 0 20px var(--card-color));
  }
  .card-guard {
    transition: transform 0.4s ease, filter 0.4s ease;
  }
  .play-btn {
    background: var(--card-color);
    color: #060608;
    border: none;
    width: 100%;
    padding: 13px 0;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 1rem;
    letter-spacing: 0.2em;
    cursor: pointer;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
    transition: all 0.3s;
  }
  .play-btn:hover {
    filter: brightness(1.15);
    box-shadow: 0 0 30px color-mix(in srgb, var(--card-color) 50%, transparent);
  }
  .back-btn {
    background: transparent;
    color: #8888aa;
    border: 1px solid #ffffff15;
    padding: 8px 20px;
    font-family: 'Bebas Neue', sans-serif;
    font-size: 0.85rem;
    letter-spacing: 0.15em;
    cursor: pointer;
    transition: all 0.3s;
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .back-btn:hover {
    color: #F0EBE3;
    border-color: #ffffff30;
  }
  .difficulty-badge {
    display: inline-flex;
    align-items: center;
    padding: 3px 10px;
    border: 1px solid;
    font-family: 'Share Tech Mono', monospace;
    font-size: 0.6rem;
    letter-spacing: 0.15em;
  }
  .soon-overlay {
    position: absolute;
    inset: 0;
    background: rgba(6,6,8,0.82);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 8px;
    z-index: 2;
  }
`;

export default function Games() {
  const navigate = useNavigate();

  return (
    <>
      <style>{css}</style>
      <div className="games-page">
        <div className="games-scanner" />

        {/* Top bar */}
        <div style={{
          borderBottom: '1px solid #ffffff08',
          background: '#060608dd',
          backdropFilter: 'blur(12px)',
          padding: '16px 48px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          position: 'sticky', top: 0, zIndex: 9,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <button className="back-btn" onClick={() => navigate('/dashboard')}>
              ← DASHBOARD
            </button>
            <div style={{ width: '1px', height: '18px', background: '#ffffff15' }} />
            <span style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: '1.2rem', letterSpacing: '0.15em', color: '#F0EBE3',
            }}>
              GAMES
            </span>
          </div>
          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.6rem', color: '#8888aa', letterSpacing: '0.2em',
          }}>
            {GAMES.filter(g => g.available).length} GAME{GAMES.filter(g => g.available).length !== 1 ? 'S' : ''} AVAILABLE
          </div>
        </div>

        {/* Page header */}
        <div style={{
          maxWidth: '1200px', margin: '0 auto',
          padding: '64px 48px 40px',
          animation: 'fadeSlideUp 0.5s ease both',
        }}>
          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.65rem', color: '#FF0055',
            letterSpacing: '0.4em', marginBottom: '14px',
          }}>
            [ SELECT A GAME ]
          </div>
          <h1 style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: 'clamp(2.8rem, 5vw, 4.5rem)',
            letterSpacing: '0.06em', color: '#F0EBE3',
            lineHeight: 1, marginBottom: '12px',
          }}>
            CHOOSE YOUR <span style={{ color: '#FF0055', textShadow: '0 0 40px #FF005560' }}>CHALLENGE</span>
          </h1>
          <p style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: '1rem', color: '#8888aa',
            fontWeight: 500, letterSpacing: '0.03em',
          }}>
            Pick a game. Survive it. Earn your coins.
          </p>
        </div>

        {/* Game cards grid */}
        <div style={{
          maxWidth: '1200px', margin: '0 auto',
          padding: '0 48px 80px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
          gap: '24px',
          animation: 'fadeSlideUp 0.5s ease 0.1s both',
        }}>
          {GAMES.map(game => (
            <GameCard key={game.id} game={game} onPlay={() => navigate(game.route)} />
          ))}
        </div>
      </div>
    </>
  );
}

function GameCard({ game, onPlay }) {
  return (
    <div
      className={`game-card ${game.available ? 'available' : ''}`}
      style={{ '--card-color': game.color }}
    >
      {/* Top accent line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
        background: game.color,
        boxShadow: `0 0 16px ${game.color}`,
        opacity: game.available ? 1 : 0.3,
      }} />

      {/* Card body */}
      <div style={{ padding: '28px 28px 20px', flex: 1, display: 'flex', flexDirection: 'column', gap: '0' }}>
        {/* Top row: shape symbol + guard */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
          <div style={{
            width: 52, height: 52,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `${game.color}15`, border: `1px solid ${game.color}40`,
            opacity: game.available ? 1 : 0.4,
          }}>
            <span style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: '1.8rem', color: game.color, lineHeight: 1,
            }}>
              {game.shape}
            </span>
          </div>
          <img
            src={game.guard}
            alt=""
            className="card-guard"
            style={{
              width: '70px',
              animation: game.guardAnim,
              filter: `drop-shadow(0 0 10px ${game.color}50)`,
              opacity: game.available ? 0.85 : 0.25,
            }}
          />
        </div>

        {/* Labels row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
          <div className="difficulty-badge" style={{
            color: game.difficultyColor,
            borderColor: `${game.difficultyColor}50`,
            background: `${game.difficultyColor}10`,
          }}>
            {game.difficulty}
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: '5px',
            padding: '3px 10px', border: '1px solid #FFB80030',
            background: '#FFB80008',
          }}>
            <svg width="10" height="10" viewBox="0 0 14 14">
              <polygon points="7,1 8.8,5.4 13.5,5.4 9.8,8.2 11.2,12.9 7,10.1 2.8,12.9 4.2,8.2 0.5,5.4 5.2,5.4" fill="#FFB800" />
            </svg>
            <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.6rem', color: '#FFB800', letterSpacing: '0.1em' }}>
              {game.coinRange} coins
            </span>
          </div>
        </div>

        {/* Title */}
        <h2 style={{
          fontFamily: "'Bebas Neue', sans-serif",
          fontSize: '1.7rem', letterSpacing: '0.06em',
          color: game.available ? '#F0EBE3' : '#8888aa',
          marginBottom: '6px', lineHeight: 1.1,
        }}>
          {game.name}
        </h2>
        <p style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: '0.65rem', color: game.color,
          letterSpacing: '0.08em', marginBottom: '12px',
          opacity: game.available ? 1 : 0.5,
        }}>
          {game.tagline}
        </p>
        <p style={{
          fontFamily: "'Rajdhani', sans-serif",
          fontSize: '0.9rem', color: '#8888aa',
          lineHeight: 1.6, fontWeight: 500,
          flex: 1, marginBottom: '24px',
        }}>
          {game.description}
        </p>
      </div>

      {/* Play button */}
      {game.available && (
        <div style={{ padding: '0 28px 28px' }}>
          <button className="play-btn" onClick={onPlay}>
            ▶ PLAY NOW
          </button>
        </div>
      )}

      {/* Coming soon overlay */}
      {!game.available && (
        <div className="soon-overlay">
          <div style={{
            width: 40, height: 40, border: `1px solid ${game.color}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `${game.color}10`,
          }}>
            <span style={{ color: game.color, fontSize: '1.1rem', opacity: 0.6 }}>🔒</span>
          </div>
          <span style={{
            fontFamily: "'Bebas Neue', sans-serif",
            fontSize: '1.1rem', letterSpacing: '0.25em',
            color: '#8888aa',
          }}>
            COMING SOON
          </span>
        </div>
      )}
    </div>
  );
}
