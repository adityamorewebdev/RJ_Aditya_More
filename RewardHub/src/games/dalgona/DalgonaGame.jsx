import CanvasBoard from './CanvasBoard';
import TimerBar from './TimerBar';
import ShapeSelector from './ShapeSelector';
import GameOverScreen from './GameOverScreen';
import SuccessScreen from './SuccessScreen';
import TriangleGuard from './TriangleGuard';
import { useDalgonaGame } from './useDalgonaGame';

const SHOW_GUARD = false;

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
    <div className="min-h-screen bg-dark">
      <div className="lg:grid lg:grid-cols-2 min-h-screen">
        {/* Left: Timer + Canvas */}
        <div className="flex flex-col items-center justify-center p-8 gap-4">
          {shape && (
            <div className="w-full max-w-[370px]">
              <TimerBar timeRemaining={timeRemaining} totalTime={60} />
            </div>
          )}
          {shape && (
            <CanvasBoard
              shape={shape}
              onScore={handleScore}
              active={gameState === 'PLAYING'}
            />
          )}
          {!shape && gameState === 'IDLE' && (
            <div className="flex flex-col items-center gap-4 text-center">
              <div
                className="rounded-full border-2 border-teal/30 flex items-center justify-center"
                style={{
                  width: 370,
                  height: 370,
                  background: 'radial-gradient(ellipse at center, #c4b56f 0%, #c1a94f 62%, #6b4c14 90%, #c1a94f 93%, #956b1b 100%)',
                  opacity: 0.4,
                }}
              />
              <p className="font-raj text-muted text-sm">Select a shape to begin</p>
            </div>
          )}
        </div>

        {/* Right: Guard (only if SHOW_GUARD) */}
        {SHOW_GUARD && (
          <div className="hidden lg:flex flex-col items-center justify-center p-8 gap-4">
            <TriangleGuard pose={guardPose} />
            <div className="bg-dark border border-teal text-teal font-raj text-sm px-4 py-2 rounded-lg max-w-xs text-center">
              {dialogue}
            </div>
          </div>
        )}
      </div>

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
  );
}
