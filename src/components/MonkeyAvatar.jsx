import { useEffect, useRef } from 'react';

const MonkeyAvatar = ({ showPassword }) => {
  const handsRef = useRef(null);
  const leftEyeRef = useRef(null);
  const rightEyeRef = useRef(null);

  useEffect(() => {
    const hands = handsRef.current;
    const leftEye = leftEyeRef.current;
    const rightEye = rightEyeRef.current;
    if (!hands || !leftEye || !rightEye) return;

    if (showPassword) {
      // eyes visible → hands down
      hands.style.transform = 'translateY(0)';
      leftEye.style.transform = 'scaleY(1)';
      rightEye.style.transform = 'scaleY(1)';
    } else {
      // password hidden → hands cover eyes
      hands.style.transform = 'translateY(-68px)';
      leftEye.style.transform = 'scaleY(0.05)';
      rightEye.style.transform = 'scaleY(0.05)';
    }
  }, [showPassword]);

  const eyeStyle = {
    transition: 'transform 0.3s ease',
    transformBox: 'fill-box',
    transformOrigin: 'center',
  };

  const handsStyle = {
    transition: 'transform 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
  };

  return (
    <div className="flex justify-center mb-6">
      <svg width="160" height="180" viewBox="0 0 160 180" xmlns="http://www.w3.org/2000/svg" style={{ overflow: 'visible' }}>
        {/* Ears */}
        <circle cx="28" cy="72" r="18" fill="#8B5E3C" />
        <circle cx="132" cy="72" r="18" fill="#8B5E3C" />
        <circle cx="28" cy="72" r="11" fill="#C4956A" />
        <circle cx="132" cy="72" r="11" fill="#C4956A" />

        {/* Head */}
        <ellipse cx="80" cy="80" rx="52" ry="50" fill="#8B5E3C" />
        {/* Muzzle */}
        <ellipse cx="80" cy="98" rx="32" ry="24" fill="#C4956A" />

        {/* Left eye */}
        <g ref={leftEyeRef} style={eyeStyle}>
          <ellipse cx="62" cy="72" rx="9" ry="9" fill="white" />
          <circle cx="62" cy="72" r="5.5" fill="#2d1a0e" />
          <circle cx="64.5" cy="69.5" r="2" fill="white" />
        </g>

        {/* Right eye */}
        <g ref={rightEyeRef} style={eyeStyle}>
          <ellipse cx="98" cy="72" rx="9" ry="9" fill="white" />
          <circle cx="98" cy="72" r="5.5" fill="#2d1a0e" />
          <circle cx="100.5" cy="69.5" r="2" fill="white" />
        </g>

        {/* Nostrils */}
        <ellipse cx="74" cy="100" rx="5" ry="3.5" fill="#7a3f20" />
        <ellipse cx="86" cy="100" rx="5" ry="3.5" fill="#7a3f20" />

        {/* Smile */}
        <path d="M 65 108 Q 80 118 95 108" fill="none" stroke="#7a3f20" strokeWidth="2.5" strokeLinecap="round" />

        {/* Hands */}
        <g ref={handsRef} style={handsStyle}>
          {/* Left hand */}
          <rect x="18" y="118" width="44" height="34" rx="10" fill="#8B5E3C" />
          <circle cx="22" cy="116" r="8" fill="#8B5E3C" />
          <circle cx="33" cy="112" r="8" fill="#8B5E3C" />
          <circle cx="45" cy="111" r="8" fill="#8B5E3C" />
          <circle cx="56" cy="113" r="8" fill="#8B5E3C" />
          {/* Right hand */}
          <rect x="98" y="118" width="44" height="34" rx="10" fill="#8B5E3C" />
          <circle cx="138" cy="116" r="8" fill="#8B5E3C" />
          <circle cx="127" cy="112" r="8" fill="#8B5E3C" />
          <circle cx="115" cy="111" r="8" fill="#8B5E3C" />
          <circle cx="104" cy="113" r="8" fill="#8B5E3C" />
        </g>
      </svg>
    </div>
  );
};
export default MonkeyAvatar;