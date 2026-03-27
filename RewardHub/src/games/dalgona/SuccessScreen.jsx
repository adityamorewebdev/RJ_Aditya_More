import { useNavigate } from 'react-router-dom';
import TriangleGuard from './TriangleGuard';

const SHOW_GUARD = false;

export default function SuccessScreen({ score, reward, rewardLoading, onClaim }) {
  const navigate = useNavigate();

  return (
    <div className="fixed inset-0 z-50 bg-dark/90 shadow-[inset_0_0_100px_#00E5CC20] flex items-center justify-center">
      <div className="flex items-center gap-12">
        <div className="flex flex-col items-center gap-4">
          <h1 className="font-bebas text-7xl text-teal text-center">SURVIVED</h1>
          <p className="font-mono text-gold text-center text-lg">
            {Math.round(score?.accuracy ?? 0)}% Accuracy
          </p>

          {reward && (
            <div className="flex flex-col items-center gap-2">
              <p className="font-bebas text-gold text-2xl">★ {reward.coinsEarned} coins earned</p>
              {reward.missionsUpdated?.length > 0 && (
                <div className="flex flex-wrap gap-2 justify-center">
                  {reward.missionsUpdated.map(m => (
                    <span
                      key={m}
                      className="bg-teal/20 border border-teal text-teal text-xs font-mono rounded px-2 py-1"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex gap-4 mt-2">
            {!reward && (
              <button
                onClick={onClaim}
                disabled={rewardLoading}
                className="font-bebas bg-teal text-dark px-8 py-3 rounded hover:opacity-90 transition-opacity disabled:opacity-50 flex items-center gap-2"
              >
                {rewardLoading ? (
                  <>
                    <span className="inline-block w-4 h-4 border-2 border-dark border-t-transparent rounded-full animate-spin" />
                    CLAIMING...
                  </>
                ) : 'CLAIM REWARD'}
              </button>
            )}
            <button
              onClick={() => navigate('/dashboard')}
              className="font-bebas border-2 border-pink text-pink px-8 py-3 rounded hover:bg-pink/10 transition-colors"
            >
              EXIT
            </button>
          </div>
        </div>
        {SHOW_GUARD && (
          <div className="animate-floatSway">
            <TriangleGuard pose="success" />
          </div>
        )}
      </div>
    </div>
  );
}
