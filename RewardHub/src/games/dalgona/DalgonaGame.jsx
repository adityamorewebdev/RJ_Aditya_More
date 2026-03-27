import CanvasBoard from './CanvasBoard';
import TimerBar from './TimerBar';
import ShapeSelector from './ShapeSelector';
import GameOverScreen from './GameOverScreen';
import SuccessScreen from './SuccessScreen';
import TriangleGuard from './TriangleGuard';
import { useDalgonaGame } from './useDalgonaGame';

const SHOW_GUARD = false;

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
  @keyframes gridMove { from{background-position:0 0} to{background-position:60px 60px} }
  @keyframes scanlineMove { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
  @keyframes fadeSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes canvasGlow { 0%,100%{box-shadow:0 0 30px #00E5CC20,0 0 60px #00E5CC08} 50%{box-shadow:0 0 50px #00E5CC40,0 0 100px #00E5CC15} }
  @keyframes idlePulse { 0%,100%{opacity:0.3} 50%{opacity:0.5} }

  .dalgona-root {
    position: fixed;
    inset: 0;
    overflow-y: auto;
    z-index: 1;
    background: #060608;
    color: #F0EBE3;
    font-family: 'Rajdhani', sans-serif;
    background-image: linear-gradient(#ffffff03 1px,transparent 1px),linear-gradient(90deg,#ffffff03 1px,transparent 1px);
    background-size: 60px 60px;
    animation: gridMove 10s linear infinite;
  }
  .game-scanner {
    position: fixed;
    top: 0; left: 0; right: 0;
    height: 2px;
    background: linear-gradient(90deg, transparent, #00E5CC30, transparent);
    animation: scanlineMove 6s linear infinite;
    pointer-events: none;
    z-index: 10;
  }
  .canvas-glow {
    border-radius: 50%;
    animation: canvasGlow 3s ease infinite;
  }
  .idle-canvas-wrap {
    animation: idlePulse 2.5s ease infinite;
  }
  .shape-badge {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 6px 16px;
    border: 1px solid #00E5CC30;
    background: #00E5CC08;
  }
`;

const shapeSymbols = { circle: '○', triangle: '△', star: '★' };

const guardDialogue = {
  IDLE: 'Choose your shape carefully.',
  PLAYING_SAFE: "I'm watching every move.",
  PLAYING_URGENT: 'Hurry up. Time is running out.',
  SUCCESS: 'You survived... this time.',
  GAME_OVER: 'Eliminated.',
};

export default function DalgonaGame() {
  const {
    gameState,
    shape,
    score,
    timeRemaining,
    guardPose,
    reward,
    rewardLoading,
    selectShape,
    handleScore,
    handleTimeUp,
    restartGame,
    claimReward,
  } = useDalgonaGame();

  const dialogue = (() => {
    if (gameState === 'IDLE') return guardDialogue.IDLE;
    if (gameState === 'PLAYING') return timeRemaining > 10 ? guardDialogue.PLAYING_SAFE : guardDialogue.PLAYING_URGENT;
    if (gameState === 'SUCCESS') return guardDialogue.SUCCESS;
    return guardDialogue.GAME_OVER;
  })();

  return (
    <>
      <style>{css}</style>
      <div className="dalgona-root">
        <div className="game-scanner" />

        {/* Header bar */}
        <div style={{
          position: 'relative', zIndex: 2,
          borderBottom: '1px solid #ffffff08',
          background: '#060608cc',
          backdropFilter: 'blur(10px)',
          padding: '14px 40px',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          animation: 'fadeSlideUp 0.4s ease both',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              fontFamily: "'Share Tech Mono', monospace",
              fontSize: '0.6rem', color: '#FF0055', letterSpacing: '0.3em',
            }}>
              GAME 1
            </div>
            <div style={{ width: '1px', height: '16px', background: '#ffffff15' }} />
            <div style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: '1.2rem', color: '#F0EBE3', letterSpacing: '0.12em',
            }}>
              DALGONA CHALLENGE
            </div>
          </div>

          {shape && (
            <div className="shape-badge">
              <span style={{ color: '#8888aa', fontFamily: "'Share Tech Mono', monospace", fontSize: '0.6rem', letterSpacing: '0.15em' }}>SHAPE</span>
              <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1rem', color: '#00E5CC', letterSpacing: '0.1em' }}>
                {shapeSymbols[shape]} {shape.toUpperCase()}
              </span>
            </div>
          )}

          <div style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.6rem', color: '#8888aa', letterSpacing: '0.2em',
          }}>
            50–87 ★ COINS
          </div>
        </div>

        {/* Main content */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: 'calc(100vh - 57px)',
          padding: '40px 20px',
        }}>
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '20px',
            animation: 'fadeSlideUp 0.5s ease 0.1s both',
          }}>

            {/* Timer — only when playing */}
            {shape && (
              <div style={{ width: '100%', maxWidth: '390px' }}>
                <TimerBar timeRemaining={timeRemaining} totalTime={60} />
              </div>
            )}

            {/* Canvas or idle placeholder */}
            {shape ? (
              <div className="canvas-glow">
                <CanvasBoard
                  shape={shape}
                  onScore={handleScore}
                  active={gameState === 'PLAYING'}
                />
              </div>
            ) : (
              <div className="idle-canvas-wrap" style={{ position: 'relative' }}>
                <div style={{
                  width: 370, height: 370,
                  borderRadius: '50%',
                  border: '2px solid #00E5CC20',
                  background: 'radial-gradient(ellipse at center, #c4b56f 0%, #c1a94f 62%, #6b4c14 90%, #c1a94f 93%, #956b1b 100%)',
                  opacity: 0.35,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }} />
                <div style={{
                  position: 'absolute', inset: 0,
                  display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  gap: '6px',
                }}>
                  <div style={{
                    fontFamily: "'Share Tech Mono', monospace",
                    fontSize: '0.65rem', color: '#8888aa', letterSpacing: '0.2em',
                  }}>
                    SELECT A SHAPE
                  </div>
                </div>
              </div>
            )}

            {/* Instruction when playing */}
            {gameState === 'PLAYING' && (
              <div style={{
                fontFamily: "'Share Tech Mono', monospace",
                fontSize: '0.65rem', color: '#8888aa', letterSpacing: '0.2em',
                textAlign: 'center',
              }}>
                TRACE THE GROOVE — DO NOT BREAK THE SHAPE
              </div>
            )}
          </div>
        </div>

        {/* Guard column */}
        {SHOW_GUARD && (
          <div style={{
            position: 'fixed', right: '5%', top: '50%', transform: 'translateY(-50%)',
            display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px',
            zIndex: 3,
          }}>
            <TriangleGuard pose={guardPose} />
            <div style={{
              background: '#0f0f18', border: '1px solid #00E5CC30',
              padding: '10px 18px', maxWidth: '200px',
              fontFamily: "'Rajdhani', sans-serif",
              fontSize: '0.85rem', color: '#8888aa', textAlign: 'center',
            }}>
              {dialogue}
            </div>
          </div>
        )}

        {/* Overlays */}
        {gameState === 'IDLE' && <ShapeSelector onSelect={selectShape} />}
        {gameState === 'GAME_OVER' && (
          <GameOverScreen score={score} onRestart={restartGame} />
        )}
        {gameState === 'SUCCESS' && (
          <SuccessScreen
            score={score}
            reward={reward}
            rewardLoading={rewardLoading}
            onClaim={claimReward}
          />
        )}
      </div>
    </>
  );
}
