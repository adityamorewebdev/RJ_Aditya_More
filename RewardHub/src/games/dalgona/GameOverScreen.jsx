import { useNavigate } from 'react-router-dom';
import TriangleGuard from './TriangleGuard';

const SHOW_GUARD = false;

const reasonText = {
  BROKE_SHAPE:   'You cracked the cookie',
  TIME_UP:       'Time ran out',
  LOW_ACCURACY:  'Your cut was too imprecise',
};

export default function GameOverScreen({ score, onRestart }) {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 bg-dark/90 shadow-[inset_0_0_100px_#FF005540] flex items-center justify-center">
      <div className="flex items-center gap-12">
        <div className="flex flex-col items-center gap-4">
          <h1 className="font-bebas text-7xl text-pink text-center">ELIMINATED</h1>
          <p className="font-raj text-xl text-muted text-center">
            {reasonText[score?.reason] ?? 'You failed'}
          </p>
          {score?.accuracy > 0 && (
            <p className="font-mono text-muted text-sm">
              Accuracy: {Math.round(score.accuracy)}%
            </p>
          )}
          <div className="flex gap-4 mt-2">
            <button
              onClick={onRestart}
              className="font-bebas bg-pink text-white px-8 py-3 rounded hover:opacity-90 transition-opacity"
            >
              TRY AGAIN
            </button>
            <button
              onClick={() => navigate('/dashboard')}
              className="font-bebas border-2 border-teal text-teal px-8 py-3 rounded hover:bg-teal/10 transition-colors"
            >
              EXIT
            </button>
          </div>
        </div>
        {SHOW_GUARD && (
          <div className="animate-darkPulse">
            <TriangleGuard pose="eliminate" />
          </div>
        )}
      </div>
    </div>
  );
}
