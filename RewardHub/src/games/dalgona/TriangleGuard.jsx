const poseImages = {
  idle:      '/src/assets/guards/triangle-guard-idle.png',
  watching:  '/src/assets/guards/triangle-guard-watching.png',
  warning:   '/src/assets/guards/triangle-guard-warning.png',
  success:   '/src/assets/guards/triangle-guard-success.png',
  eliminate: '/src/assets/guards/triangle-guard-eliminate.png',
};

const poseAnimations = {
  idle:      'animate-float',
  watching:  'animate-breathe',
  warning:   'animate-pulse2',
  success:   'animate-floatSway',
  eliminate: 'animate-darkPulse',
};

const poseShadows = {
  idle:      'drop-shadow-[0_0_16px_#00E5CC80]',
  watching:  'drop-shadow-[0_0_16px_#00E5CC80]',
  warning:   'drop-shadow-[0_0_16px_#FFB80080]',
  success:   'drop-shadow-[0_0_24px_#00E5CCcc]',
  eliminate: 'drop-shadow-[0_0_16px_#FF005580]',
};

export default function TriangleGuard({ pose }) {
  return (
    <img
      src={poseImages[pose]}
      alt={`Guard ${pose}`}
      onError={e => { e.currentTarget.src = '/src/assets/triangle-guard.png'; }}
      className={`w-48 h-auto ${poseAnimations[pose]} ${poseShadows[pose]}`}
    />
  );
}
