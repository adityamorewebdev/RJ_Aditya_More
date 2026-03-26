import { useState, useCallback } from 'react';
import { DotLottieReact } from '@lottiefiles/dotlottie-react';

export default function LoadingScreen({ onComplete }) {
  const [failed, setFailed] = useState(false);

  const handleRef = useCallback((dotLottie) => {
    if (!dotLottie) return;
    if (onComplete) dotLottie.addEventListener('complete', onComplete);
    dotLottie.addEventListener('loadError', () => setFailed(true));
  }, [onComplete]);

  if (failed) {
    return (
      <div style={{
        position: 'fixed', inset: 0, zIndex: 999, background: '#060608',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.2rem',
        color: '#00E5CC', letterSpacing: '0.3em',
      }}>
        LOADING...
      </div>
    );
  }

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 999, background: '#060608',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <DotLottieReact
        src="https://lottie.host/f1d9467b-40de-481c-aadb-1b74cea2b0b9/YfFBhp31gw.lottie"
        autoplay
        loop={false}
        dotLottieRefCallback={handleRef}
        style={{ width: 280, height: 280 }}
      />
    </div>
  );
}
