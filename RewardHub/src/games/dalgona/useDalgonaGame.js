import { useState, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';
import { useTimer } from './useTimer';

export function useDalgonaGame() {
  const { setUserProfile } = useAuth();
  const [gameState, setGameState] = useState('IDLE');
  const [shape, setShape] = useState(null);
  const [score, setScore] = useState(null);
  const [sessionId, setSessionId] = useState(null);
  const [reward, setReward] = useState(null);
  const [rewardLoading, setRewardLoading] = useState(false);

  const { timeRemaining, resetTimer } = useTimer({
    duration: 60,
    onTick: () => {},
    onComplete: handleTimeUp,
    running: gameState === 'PLAYING',
  });

  const guardPose = (() => {
    if (gameState === 'IDLE') return 'idle';
    if (gameState === 'PLAYING') return timeRemaining > 10 ? 'watching' : 'warning';
    if (gameState === 'SUCCESS') return 'success';
    if (gameState === 'GAME_OVER') return 'eliminate';
    return 'idle';
  })();

  const selectShape = useCallback(async (selectedShape) => {
    try {
      const res = await api.post('/api/games/start', {
        gameType: 'dalgona',
        metadata: { shape: selectedShape },
      });
      setSessionId(res.data.sessionId);
      setShape(selectedShape);
      setGameState('PLAYING');
    } catch {
      // stay IDLE on failure
    }
  }, []);

  const handleScore = useCallback(({ accuracy, reason }) => {
    if (gameState !== 'PLAYING') return;
    const isSuccess = accuracy >= 75 && reason !== 'BROKE_SHAPE' && reason !== 'TIME_UP';
    setScore({ accuracy, reason });
    setGameState(isSuccess ? 'SUCCESS' : 'GAME_OVER');
  }, [gameState]);

  function handleTimeUp() {
    if (gameState !== 'PLAYING') return;
    setScore({ accuracy: 0, reason: 'TIME_UP' });
    setGameState('GAME_OVER');
    // fire and forget
    api.post('/api/games/complete', {
      sessionId,
      result: 'failure',
      accuracy: 0,
      timeRemaining: 0,
      reason: 'TIME_UP',
    }).catch(() => {});
  }

  const claimReward = useCallback(async () => {
    if (reward) return;
    setRewardLoading(true);
    try {
      const res = await api.post('/api/games/complete', {
        sessionId,
        result: 'success',
        accuracy: score?.accuracy ?? 0,
        timeRemaining,
        reason: score?.reason ?? 'COMPLETE',
      });
      setReward({
        coinsEarned: res.data.coinsEarned,
        newBalance: res.data.newBalance,
        missionsUpdated: res.data.missionsUpdated,
      });
      setUserProfile(prev => prev ? { ...prev, coinBalance: res.data.newBalance } : prev);
    } catch {
      // silently fail
    } finally {
      setRewardLoading(false);
    }
  }, [reward, sessionId, score, timeRemaining, setUserProfile]);

  const restartGame = useCallback(() => {
    resetTimer();
    setGameState('IDLE');
    setShape(null);
    setScore(null);
    setSessionId(null);
    setReward(null);
    setRewardLoading(false);
  }, [resetTimer]);

  return {
    gameState,
    shape,
    score,
    timeRemaining,
    guardPose,
    reward,
    rewardLoading,
    sessionId,
    selectShape,
    handleScore,
    handleTimeUp,
    restartGame,
    claimReward,
  };
}
