export default function TimerBar({ timeRemaining, totalTime = 60 }) {
  const pct = (timeRemaining / totalTime) * 100;
  const urgent = timeRemaining <= 10;
  const warn = timeRemaining <= 30;

  const fillColor = urgent ? 'bg-pink' : warn ? 'bg-gold' : 'bg-teal';

  return (
    <div className="w-full flex items-center gap-3 mb-2">
      <div className="flex-1 h-3 bg-dark2 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${fillColor} ${urgent ? 'animate-pulse2' : ''}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex items-center gap-2 min-w-[80px] justify-end">
        {urgent && (
          <span className="font-bebas text-pink text-sm animate-pulse2">HURRY</span>
        )}
        <span className="font-mono text-sm text-white">{timeRemaining}s</span>
      </div>
    </div>
  );
}
