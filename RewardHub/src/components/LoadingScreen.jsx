import { useEffect } from 'react';
import Lottie from 'lottie-react';

export default function LoadingScreen({ animationData, onComplete }) {
  useEffect(() => {
    if (!animationData) {
      const timer = setTimeout(() => {
        if (onComplete) onComplete();
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [animationData, onComplete]);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 999,
      background: '#060608',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
    }}>
      {animationData ? (
        <Lottie
          animationData={animationData}
          loop={false}
          onComplete={onComplete}
          style={{ width: 200, height: 200 }}
        />
      ) : (
        <div style={{
          width: 80,
          height: 80,
          borderRadius: '50%',
          border: '3px solid #FF0055',
          boxShadow: '0 0 30px #FF005560',
          animation: 'pulse 1.5s ease-in-out infinite',
        }} />
      )}
      <div style={{
        marginTop: 24,
        fontFamily: "'Bebas Neue', sans-serif",
        fontSize: '1.2rem',
        color: '#00E5CC',
        letterSpacing: '0.3em',
      }}>
        LOADING...
      </div>
    </div>
  );
}
