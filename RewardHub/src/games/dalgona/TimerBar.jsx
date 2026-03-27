const css = `
  @keyframes timerPulse { 0%,100%{opacity:1} 50%{opacity:0.5} }
  .timer-fill { transition: width 1s linear, background 0.5s ease; }
  .timer-urgent { animation: timerPulse 0.6s ease infinite; }
`;

export default function TimerBar({ timeRemaining, totalTime = 60 }) {
  const pct = (timeRemaining / totalTime) * 100;
  const urgent = timeRemaining <= 10;
  const warn   = timeRemaining <= 30;

  const fillColor = urgent ? '#FF0055' : warn ? '#FFB800' : '#00E5CC';
  const fillGlow  = urgent ? '#FF005560' : warn ? '#FFB80040' : '#00E5CC40';

  return (
    <>
      <style>{css}</style>
      <div style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Track */}
        <div style={{
          flex: 1, height: '6px',
          background: '#ffffff0a',
          borderRadius: '3px',
          overflow: 'hidden',
          position: 'relative',
        }}>
          <div
            className={`timer-fill${urgent ? ' timer-urgent' : ''}`}
            style={{
              height: '100%',
              width: `${pct}%`,
              background: fillColor,
              boxShadow: `0 0 10px ${fillGlow}`,
              borderRadius: '3px',
            }}
          />
        </div>

        {/* Right: time + label */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: '90px', justifyContent: 'flex-end' }}>
          {urgent && (
            <span style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: '0.85rem', color: '#FF0055',
              letterSpacing: '0.15em',
              animation: 'timerPulse 0.6s ease infinite',
            }}>
              HURRY
            </span>
          )}
          <span style={{
            fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.9rem',
            color: urgent ? '#FF0055' : warn ? '#FFB800' : '#F0EBE3',
            letterSpacing: '0.05em',
          }}>
            {String(timeRemaining).padStart(2, '0')}s
          </span>
        </div>
      </div>
    </>
  );
}
