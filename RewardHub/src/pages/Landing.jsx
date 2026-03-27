import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import LoadingScreen from '../components/LoadingScreen';

import circleGuard from '../assets/circle-guard.png';
import frontman from '../assets/frontman.png';
import squareGuard from '../assets/square-guard.png';
import triangleGuard from '../assets/triangle-guard.png';

const IMAGES = { circleGuard, frontman, squareGuard, triangleGuard };

const globalStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  :root {
    --pink: #FF0055; --teal: #00E5CC; --gold: #FFB800;
    --dark: #060608; --dark2: #0d0d12; --card: #0f0f18;
    --border: #ffffff15; --text: #F0EBE3; --muted: #8888aa;
  }
  html { scroll-behavior: smooth; }
  body { background: var(--dark); color: var(--text); overflow-x: hidden; }

  @keyframes float { 0%,100%{transform:translateY(0) rotate(0deg)} 33%{transform:translateY(-14px) rotate(-1deg)} 66%{transform:translateY(-7px) rotate(1deg)} }
  @keyframes floatSway { 0%,100%{transform:translateY(0) rotate(-1deg)} 50%{transform:translateY(-10px) rotate(1.5deg)} }
  @keyframes breathe { 0%,100%{transform:scale(1)} 50%{transform:scale(1.04)} }
  @keyframes darkPulse { 0%,100%{transform:scale(1) translateY(0);filter:brightness(0.85) drop-shadow(0 0 8px #00000080)} 50%{transform:scale(1.02) translateY(-4px);filter:brightness(1) drop-shadow(0 0 20px #ffffff20)} }
  @keyframes pinkGlow { 0%,100%{filter:drop-shadow(0 0 12px #FF005560) drop-shadow(0 0 30px #FF005530)} 50%{filter:drop-shadow(0 0 25px #FF0055aa) drop-shadow(0 0 60px #FF005560)} }
  @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(0.95)} }
  @keyframes scanline { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
  @keyframes fadeSlideUp { from{opacity:0;transform:translateY(40px)} to{opacity:1;transform:translateY(0)} }
  @keyframes fadeSlideLeft { from{opacity:0;transform:translateX(60px)} to{opacity:1;transform:translateX(0)} }
  @keyframes rotateSlow { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
  @keyframes gridMove { from{background-position:0 0} to{background-position:60px 60px} }
  @keyframes streakPulse { 0%,100%{box-shadow:0 0 0 0 #FF005560} 50%{box-shadow:0 0 0 8px #FF005500} }

  .nav-link { position:relative; color:var(--muted); text-decoration:none; font-family:'Rajdhani',sans-serif; font-weight:600; font-size:0.9rem; letter-spacing:0.08em; text-transform:uppercase; transition:color 0.3s; }
  .nav-link::after { content:''; position:absolute; bottom:-4px; left:0; width:0; height:1px; background:var(--pink); transition:width 0.3s; }
  .nav-link:hover { color:var(--text); }
  .nav-link:hover::after { width:100%; }

  .btn-primary { background:var(--pink); color:white; border:none; padding:14px 32px; font-family:'Bebas Neue',sans-serif; font-size:1.1rem; letter-spacing:0.12em; cursor:pointer; clip-path:polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%); transition:all 0.3s; box-shadow:0 0 20px #FF005540; }
  .btn-primary:hover { background:#ff2266; box-shadow:0 0 40px #FF005580,0 0 80px #FF005530; transform:translateY(-2px); }
  .btn-outline { background:transparent; color:var(--teal); border:1px solid var(--teal); padding:13px 32px; font-family:'Bebas Neue',sans-serif; font-size:1.1rem; letter-spacing:0.12em; cursor:pointer; clip-path:polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%); transition:all 0.3s; }
  .btn-outline:hover { background:#00E5CC15; box-shadow:0 0 30px #00E5CC40; transform:translateY(-2px); }

  .mission-card { background:var(--card); border:1px solid var(--border); padding:24px; position:relative; overflow:hidden; transition:all 0.4s cubic-bezier(0.34,1.56,0.64,1); cursor:pointer; }
  .mission-card:hover { transform:translateY(-6px); border-color:var(--pink); box-shadow:0 20px 60px #FF005520,inset 0 0 30px #FF005508; }
  .mission-card:hover .mission-guard { transform:scale(1.15) rotate(-5deg); }

  .tier-card { background:var(--card); border:1px solid var(--border); padding:32px 24px; text-align:center; position:relative; overflow:hidden; transition:all 0.4s; }
  .tier-card:hover { transform:translateY(-8px); }

  .step-card { background:var(--card); border:1px solid var(--border); padding:36px 28px; position:relative; overflow:hidden; transition:all 0.4s; }
  .step-card:hover { transform:translateY(-6px); }

  .day-tile { display:flex; flex-direction:column; align-items:center; gap:8px; cursor:pointer; transition:transform 0.3s; }
  .day-tile:hover { transform:scale(1.1); }
`;

const ShapeIcon = ({ shape, color, size = 28 }) => {
  if (shape === 'circle') return <div style={{ width: size, height: size, borderRadius: '50%', border: `2.5px solid ${color}`, boxShadow: `0 0 12px ${color}` }} />;
  if (shape === 'triangle') return <svg width={size} height={size} viewBox="0 0 28 28"><polygon points="14,2 26,26 2,26" fill="none" stroke={color} strokeWidth="2.5" /></svg>;
  return <div style={{ width: size - 2, height: size - 2, border: `2.5px solid ${color}`, boxShadow: `0 0 12px ${color}` }} />;
};

const FloatingShapes = () => (
  <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none', zIndex: 0 }}>
    {[
      { shape: 'circle', size: 120, top: '8%', left: '5%', opacity: 0.04, dur: '12s' },
      { shape: 'triangle', size: 80, top: '20%', left: '88%', opacity: 0.05, dur: '9s' },
      { shape: 'square', size: 60, top: '70%', left: '3%', opacity: 0.04, dur: '15s' },
      { shape: 'circle', size: 200, top: '85%', left: '80%', opacity: 0.03, dur: '18s' },
      { shape: 'triangle', size: 40, top: '45%', left: '92%', opacity: 0.06, dur: '7s' },
    ].map((s, i) => (
      <div key={i} style={{ position: 'absolute', top: s.top, left: s.left, width: s.size, height: s.size, opacity: s.opacity, animation: `rotateSlow ${s.dur} linear infinite`, animationDelay: `${i * -2}s` }}>
        {s.shape === 'circle' && <div style={{ width: '100%', height: '100%', borderRadius: '50%', border: '3px solid #FF0055' }} />}
        {s.shape === 'square' && <div style={{ width: '100%', height: '100%', border: '3px solid #00E5CC' }} />}
        {s.shape === 'triangle' && <svg viewBox="0 0 100 100" style={{ width: '100%', height: '100%' }}><polygon points="50,5 95,95 5,95" fill="none" stroke="#FFB800" strokeWidth="3" /></svg>}
      </div>
    ))}
  </div>
);

const LandingNavbar = ({ onEnterGame, onGamesClick, onLeaderboardClick }) => {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);
  return (
    <nav style={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100, padding: '0 60px', height: '72px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: scrolled ? 'rgba(6,6,8,0.95)' : 'transparent', backdropFilter: scrolled ? 'blur(20px)' : 'none', borderBottom: scrolled ? '1px solid #ffffff10' : 'none', transition: 'all 0.4s' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF0055', boxShadow: '0 0 8px #FF0055' }} />
          <svg width="10" height="10" viewBox="0 0 10 10"><polygon points="5,1 9,9 1,9" fill="#00E5CC" /></svg>
          <div style={{ width: 10, height: 10, background: '#FFB800' }} />
        </div>
        <span style={{ fontFamily: 'Bebas Neue', fontSize: '1.6rem', letterSpacing: '0.15em', color: 'white' }}>REWARD<span style={{ color: '#FF0055' }}>HUB</span></span>
      </div>
      <div style={{ display: 'flex', gap: '40px', alignItems: 'center' }}>
        <a href="#" className="nav-link" onClick={e => { e.preventDefault(); onGamesClick(); }}>Games</a>
        {['Missions', 'Rewards'].map(l => <a key={l} href="#" className="nav-link">{l}</a>)}
        <a href="#" className="nav-link" onClick={e => { e.preventDefault(); onLeaderboardClick(); }}>Leaderboard</a>
      </div>
      <button className="btn-primary" style={{ padding: '10px 28px', fontSize: '0.95rem' }} onClick={onEnterGame}>Enter the Game</button>
    </nav>
  );
};

const Hero = ({ onEnterGame }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let n = 0; const target = 2847; const step = Math.ceil(target / 60);
    const t = setInterval(() => { n = Math.min(n + step, target); setCount(n); if (n >= target) clearInterval(t); }, 30);
    return () => clearInterval(t);
  }, []);
  return (
    <section style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', position: 'relative', overflow: 'hidden', background: 'radial-gradient(ellipse 80% 60% at 70% 50%, #1a0010 0%, #060608 60%)', paddingTop: '72px' }}>
      <div style={{ position: 'absolute', inset: 0, backgroundImage: 'linear-gradient(#ffffff05 1px,transparent 1px),linear-gradient(90deg,#ffffff05 1px,transparent 1px)', backgroundSize: '60px 60px', animation: 'gridMove 8s linear infinite' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, height: '2px', background: 'linear-gradient(90deg,transparent,#FF005530,transparent)', animation: 'scanline 4s linear infinite', zIndex: 1 }} />
      <FloatingShapes />
      <div style={{ position: 'relative', zIndex: 2, width: '100%', maxWidth: '1400px', margin: '0 auto', padding: '0 60px', display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', gap: '60px' }}>
        <div style={{ animation: 'fadeSlideUp 0.8s ease both' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', marginBottom: '28px' }}>
            <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#00E5CC', animation: 'pulse 2s infinite' }} />
            <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.75rem', color: '#00E5CC', letterSpacing: '0.25em', textTransform: 'uppercase' }}>Player Recruitment Open</span>
          </div>
          <h1 style={{ fontFamily: 'Bebas Neue', fontSize: 'clamp(3.5rem,6vw,6rem)', lineHeight: 0.95, letterSpacing: '0.03em', marginBottom: '28px' }}>
            <span style={{ display: 'block', color: 'white' }}>SURVIVE.</span>
            <span style={{ display: 'block', color: '#FF0055', textShadow: '0 0 40px #FF005580' }}>PLAY.</span>
            <span style={{ display: 'block', color: 'white' }}>CLAIM YOUR</span>
            <span style={{ display: 'block', color: 'white' }}>REWARDS.</span>
          </h1>
          <p style={{ fontFamily: 'Rajdhani', fontSize: '1.15rem', color: '#8888aa', lineHeight: 1.7, marginBottom: '40px', maxWidth: '440px', fontWeight: 500 }}>Complete daily missions, maintain your streak, and earn rewards before your time runs out. The game never stops.</p>
          <div style={{ display: 'flex', gap: '16px', marginBottom: '48px' }}>
            <button className="btn-primary" onClick={onEnterGame}>Start Playing</button>
            <button className="btn-outline">View Missions</button>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{ display: 'flex' }}>
              {[...Array(4)].map((_, i) => (
                <div key={i} style={{ width: 28, height: 28, borderRadius: '50%', background: `hsl(${i * 40},60%,50%)`, border: '2px solid #060608', marginLeft: i > 0 ? -8 : 0, fontSize: '0.6rem', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontFamily: 'Bebas Neue' }}>P</div>
              ))}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#00E5CC', animation: 'pulse 1.5s infinite' }} />
              <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.8rem', color: '#8888aa' }}><span style={{ color: 'white', fontWeight: 700 }}>{count.toLocaleString()}</span> players active today</span>
            </div>
          </div>
        </div>
        <div style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'flex-end', height: '600px', animation: 'fadeSlideLeft 0.8s ease 0.2s both' }}>
          <div style={{ position: 'absolute', width: '350px', height: '350px', borderRadius: '50%', background: 'radial-gradient(circle,#FF005530 0%,transparent 70%)', top: '50%', left: '50%', transform: 'translate(-50%,-50%)' }} />
          <div style={{ position: 'absolute', bottom: '20px', left: '20px', zIndex: 1, animation: 'darkPulse 5s ease-in-out infinite' }}>
            <img src={IMAGES.frontman} alt="Front Man" style={{ width: '160px', filter: 'drop-shadow(0 0 20px #00000080) brightness(0.8)' }} />
            <div style={{ position: 'absolute', bottom: -10, left: '50%', transform: 'translateX(-50%)', fontFamily: 'Share Tech Mono', fontSize: '0.65rem', color: '#ffffff40', letterSpacing: '0.1em', whiteSpace: 'nowrap' }}>FRONT MAN</div>
          </div>
          <div style={{ position: 'absolute', bottom: '40px', right: '60px', zIndex: 2, animation: 'float 4s ease-in-out infinite' }}>
            <img src={IMAGES.circleGuard} alt="Circle Guard" style={{ width: '220px', filter: 'drop-shadow(0 0 30px #FF005560) drop-shadow(0 0 60px #FF005530)' }} />
            <div style={{ position: 'absolute', bottom: -12, left: '50%', transform: 'translateX(-50%)', background: '#FF0055', padding: '3px 10px', fontFamily: 'Bebas Neue', fontSize: '0.7rem', letterSpacing: '0.15em', color: 'white', whiteSpace: 'nowrap' }}>CIRCLE GUARD</div>
          </div>
          <div style={{ position: 'absolute', width: '280px', height: '280px', borderRadius: '50%', border: '1px solid #FF005520', top: '50%', left: '50%', transform: 'translate(-50%,-50%)', animation: 'rotateSlow 20s linear infinite' }}>
            <div style={{ position: 'absolute', top: -4, left: '50%', width: 8, height: 8, borderRadius: '50%', background: '#FF0055', boxShadow: '0 0 12px #FF0055' }} />
          </div>
          <div style={{ position: 'absolute', top: 20, right: 20, fontFamily: 'Bebas Neue', fontSize: '6rem', color: '#ffffff06', lineHeight: 1, letterSpacing: '-0.02em' }}>456</div>
        </div>
      </div>
      <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '120px', background: 'linear-gradient(transparent,#060608)' }} />
    </section>
  );
};

const HowItWorks = () => {
  const steps = [
    { shape: 'circle', color: '#FF0055', num: '01', title: 'Enter the Game', desc: 'Create your account, receive your player number, and join thousands of active participants.', guard: IMAGES.circleGuard },
    { shape: 'triangle', color: '#00E5CC', num: '02', title: 'Complete Missions', desc: 'Play games daily, claim rewards, and maintain your streak. Every action earns you points.', guard: IMAGES.triangleGuard },
    { shape: 'square', color: '#FFB800', num: '03', title: 'Claim Rewards', desc: 'Survive long enough and the Square Guard brings your prize. Miss a day, face the consequences.', guard: IMAGES.squareGuard },
  ];
  return (
    <section style={{ padding: '120px 60px', maxWidth: '1400px', margin: '0 auto', position: 'relative' }}>
      <div style={{ textAlign: 'center', marginBottom: '80px' }}>
        <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.75rem', color: '#FF0055', letterSpacing: '0.3em' }}>THE RULES</span>
        <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 'clamp(2.5rem,4vw,4rem)', letterSpacing: '0.05em', marginTop: '12px', color: 'white' }}>HOW YOU SURVIVE</h2>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '24px' }}>
        {steps.map((s, i) => (
          <div key={i} className="step-card">
            <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: s.color, boxShadow: `0 0 20px ${s.color}` }} />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
              <div style={{ width: 56, height: 56, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${s.color}15`, border: `1px solid ${s.color}40` }}>
                <ShapeIcon shape={s.shape} color={s.color} />
              </div>
              <img src={s.guard} alt="" className="mission-guard" style={{ width: '64px', opacity: 0.7, filter: `drop-shadow(0 0 8px ${s.color}60)`, transition: 'transform 0.4s,opacity 0.4s' }} />
            </div>
            <div style={{ fontFamily: 'Share Tech Mono', fontSize: '0.7rem', color: s.color, marginBottom: '10px', letterSpacing: '0.2em' }}>STEP {s.num}</div>
            <h3 style={{ fontFamily: 'Bebas Neue', fontSize: '1.6rem', letterSpacing: '0.05em', marginBottom: '12px', color: 'white' }}>{s.title}</h3>
            <p style={{ fontFamily: 'Rajdhani', color: '#8888aa', lineHeight: 1.7, fontWeight: 500 }}>{s.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
};

const MissionsPreview = () => {
  const missions = [
    { label: 'DAILY', color: '#00E5CC', guard: IMAGES.circleGuard, title: 'Claim Daily Reward', reward: 10, progress: 1, total: 1, status: 'COMPLETE' },
    { label: 'WEEKLY', color: '#FF0055', guard: IMAGES.triangleGuard, title: 'Claim 5 Times This Week', reward: 120, progress: 3, total: 5, status: 'IN PROGRESS' },
    { label: 'STREAK', color: '#FFB800', guard: IMAGES.squareGuard, title: 'Maintain 7-Day Streak', reward: 300, progress: 5, total: 7, status: 'IN PROGRESS' },
  ];
  return (
    <section style={{ padding: '60px', background: '#09090f', borderTop: '1px solid #ffffff08', borderBottom: '1px solid #ffffff08' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '48px' }}>
          <div>
            <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.75rem', color: '#FF0055', letterSpacing: '0.3em' }}>ACTIVE MISSIONS</span>
            <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 'clamp(2rem,3vw,3rem)', letterSpacing: '0.05em', color: 'white', marginTop: '8px' }}>TODAY'S MISSIONS</h2>
          </div>
          <a href="#" style={{ fontFamily: 'Rajdhani', color: '#FF0055', fontWeight: 700, textDecoration: 'none', fontSize: '0.9rem', letterSpacing: '0.05em' }}>View All Missions →</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '20px' }}>
          {missions.map((m, i) => (
            <div key={i} className="mission-card">
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '3px', background: m.color, boxShadow: `0 0 15px ${m.color}` }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                <div>
                  <div style={{ fontFamily: 'Share Tech Mono', fontSize: '0.65rem', color: m.color, letterSpacing: '0.2em', marginBottom: '6px' }}>{m.label}</div>
                  <h4 style={{ fontFamily: 'Rajdhani', fontWeight: 700, fontSize: '1rem', color: 'white', lineHeight: 1.3 }}>{m.title}</h4>
                </div>
                <img src={m.guard} alt="" className="mission-guard" style={{ width: '52px', filter: `drop-shadow(0 0 6px ${m.color}60)`, transition: 'transform 0.4s' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                <svg width="14" height="14" viewBox="0 0 14 14"><polygon points="7,1 8.8,5.4 13.5,5.4 9.8,8.2 11.2,12.9 7,10.1 2.8,12.9 4.2,8.2 0.5,5.4 5.2,5.4" fill="#FFB800" /></svg>
                <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.8rem', color: '#FFB800' }}>+{m.reward} coins</span>
              </div>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
                  <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.65rem', color: '#8888aa' }}>Progress</span>
                  <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.65rem', color: 'white' }}>{m.progress}/{m.total}</span>
                </div>
                <div style={{ height: '3px', background: '#ffffff10', borderRadius: '2px' }}>
                  <div style={{ height: '100%', width: `${(m.progress / m.total) * 100}%`, background: m.color, boxShadow: `0 0 8px ${m.color}`, borderRadius: '2px', transition: 'width 1s ease' }} />
                </div>
              </div>
              <div style={{ display: 'inline-block', padding: '3px 10px', background: m.status === 'COMPLETE' ? '#00E5CC20' : '#ffffff08', border: `1px solid ${m.status === 'COMPLETE' ? '#00E5CC60' : '#ffffff15'}`, fontFamily: 'Share Tech Mono', fontSize: '0.6rem', color: m.status === 'COMPLETE' ? '#00E5CC' : '#8888aa', letterSpacing: '0.1em' }}>
                {m.status === 'COMPLETE' ? '✓ ' : ''}{m.status}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const StreakSection = () => {
  const days = [
    { day: 1, reward: 25, status: 'claimed' }, { day: 2, reward: 25, status: 'claimed' },
    { day: 3, reward: 50, status: 'claimed' }, { day: 4, reward: 50, status: 'claimed' },
    { day: 5, reward: 75, status: 'today' }, { day: 6, reward: 75, status: 'locked' },
    { day: 7, reward: 150, status: 'locked' },
  ];
  return (
    <section style={{ padding: '120px 60px', maxWidth: '1400px', margin: '0 auto', position: 'relative' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '80px', alignItems: 'center' }}>
        <div>
          <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.75rem', color: '#FF0055', letterSpacing: '0.3em' }}>DAILY REWARDS</span>
          <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 'clamp(2.5rem,4vw,4rem)', letterSpacing: '0.05em', color: 'white', marginTop: '12px', marginBottom: '16px' }}>YOUR SURVIVAL<br /><span style={{ color: '#FF0055' }}>STREAK</span></h2>
          <p style={{ fontFamily: 'Rajdhani', color: '#8888aa', fontSize: '1rem', lineHeight: 1.7, fontWeight: 500, marginBottom: '48px' }}>Claim your reward every day to maintain your streak. Break it and start over. The guards are watching.</p>
          <div style={{ display: 'flex', gap: '12px', marginBottom: '24px', flexWrap: 'wrap' }}>
            {days.map((d, i) => (
              <div key={i} className="day-tile">
                <div style={{ width: 52, height: 52, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', ...(d.status === 'claimed' ? { background: '#FF005330', border: '2px solid #FF0055', boxShadow: '0 0 15px #FF005560' } : d.status === 'today' ? { background: '#00E5CC15', border: '2px solid #00E5CC', animation: 'streakPulse 2s infinite' } : { background: '#ffffff05', border: '2px solid #ffffff15' }) }}>
                  {d.status === 'claimed' && <span style={{ color: '#FF0055', fontSize: '1.1rem' }}>✓</span>}
                  {d.status === 'today' && <span style={{ fontFamily: 'Bebas Neue', fontSize: '0.75rem', color: '#00E5CC' }}>NOW</span>}
                  {d.status === 'locked' && <span style={{ color: '#ffffff30', fontSize: '0.9rem' }}>🔒</span>}
                </div>
                <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.55rem', color: d.status === 'claimed' ? '#FF0055' : d.status === 'today' ? '#00E5CC' : '#ffffff30', letterSpacing: '0.05em' }}>D{d.day}</span>
                <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.55rem', color: d.status === 'locked' ? '#ffffff20' : '#FFB800' }}>+{d.reward}</span>
              </div>
            ))}
          </div>
          <p style={{ fontFamily: 'Rajdhani', fontSize: '0.85rem', color: '#ffffff30', fontStyle: 'italic', fontWeight: 500 }}>"Don't break your streak. The Front Man is watching."</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', position: 'relative' }}>
          <div style={{ position: 'absolute', width: '300px', height: '300px', borderRadius: '50%', background: 'radial-gradient(circle,#ffffff08 0%,transparent 70%)' }} />
          <img src={IMAGES.frontman} alt="Front Man" style={{ width: '260px', animation: 'darkPulse 4s ease-in-out infinite', filter: 'drop-shadow(0 0 40px #00000080)', position: 'relative', zIndex: 1 }} />
          <div style={{ position: 'absolute', bottom: '30px', fontFamily: 'Share Tech Mono', fontSize: '0.7rem', color: '#ffffff20', letterSpacing: '0.2em', textAlign: 'center' }}>ALWAYS WATCHING</div>
        </div>
      </div>
    </section>
  );
};

const RewardTiers = () => {
  const tiers = [
    { rank: 'Circle Guard', shape: 'circle', color: '#FF0055', guard: IMAGES.circleGuard, label: 'ENTRY TIER', range: 'Up to 150 coins', missions: ['Claim Daily Reward', 'DailyClaim 3 Days', 'Weekly Claim x3'], anim: 'float 3.5s ease-in-out infinite' },
    { rank: 'Triangle Guard', shape: 'triangle', color: '#00E5CC', guard: IMAGES.triangleGuard, label: 'VETERAN TIER', range: 'Up to 500 coins', missions: ['Weekly Claim x5', '5-Day Streak', 'Almost Perfect Week'], anim: 'floatSway 4s ease-in-out infinite', featured: true },
    { rank: 'Square Guard', shape: 'square', color: '#FFB800', guard: IMAGES.squareGuard, label: 'PRESTIGE TIER', range: '1000+ coins', missions: ['30-Day Streak', 'Perfect Week', '10-Day Streak'], anim: 'breathe 5s ease-in-out infinite' },
  ];
  return (
    <section style={{ padding: '120px 60px', background: '#09090f', borderTop: '1px solid #ffffff08' }}>
      <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '80px' }}>
          <span style={{ fontFamily: 'Share Tech Mono', fontSize: '0.75rem', color: '#FFB800', letterSpacing: '0.3em' }}>GUARD RANKS</span>
          <h2 style={{ fontFamily: 'Bebas Neue', fontSize: 'clamp(2.5rem,4vw,4rem)', letterSpacing: '0.05em', color: 'white', marginTop: '12px' }}>EARN YOUR RANK</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.1fr 1fr', gap: '24px', alignItems: 'start' }}>
          {tiers.map((t, i) => (
            <div key={i} className="tier-card" style={{ borderColor: t.featured ? t.color : 'var(--border)', boxShadow: t.featured ? `0 0 60px ${t.color}25,inset 0 0 40px ${t.color}08` : 'none', marginTop: t.featured ? 0 : '20px' }}>
              {t.featured && <div style={{ position: 'absolute', top: -1, left: '50%', transform: 'translateX(-50%)', background: t.color, padding: '4px 16px', fontFamily: 'Bebas Neue', fontSize: '0.7rem', letterSpacing: '0.15em', color: '#000', whiteSpace: 'nowrap' }}>MOST PRESTIGIOUS</div>}
              <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: t.color, boxShadow: `0 0 15px ${t.color}` }} />
              <div style={{ marginBottom: '24px', display: 'flex', justifyContent: 'center' }}>
                <img src={t.guard} alt={t.rank} style={{ width: t.featured ? '130px' : '100px', animation: t.anim, filter: `drop-shadow(0 0 15px ${t.color}60)` }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '16px' }}>
                <div style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${t.color}15`, border: `1px solid ${t.color}50`, borderRadius: t.shape === 'circle' ? '50%' : '0' }}>
                  <ShapeIcon shape={t.shape} color={t.color} size={18} />
                </div>
              </div>
              <div style={{ fontFamily: 'Share Tech Mono', fontSize: '0.65rem', color: t.color, letterSpacing: '0.2em', marginBottom: '8px' }}>{t.label}</div>
              <h3 style={{ fontFamily: 'Bebas Neue', fontSize: '1.5rem', letterSpacing: '0.05em', color: 'white', marginBottom: '8px' }}>{t.rank}</h3>
              <div style={{ fontFamily: 'Share Tech Mono', fontSize: '0.75rem', color: t.color, marginBottom: '24px' }}>{t.range}</div>
              <div style={{ textAlign: 'left', borderTop: '1px solid #ffffff10', paddingTop: '20px' }}>
                {t.missions.map((m, j) => (
                  <div key={j} style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                    <div style={{ width: 5, height: 5, borderRadius: '50%', background: t.color, flexShrink: 0 }} />
                    <span style={{ fontFamily: 'Rajdhani', fontSize: '0.85rem', color: '#8888aa', fontWeight: 500 }}>{m}</span>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
  <footer style={{ background: '#030305', borderTop: '1px solid #ffffff08', padding: '60px', textAlign: 'center' }}>
    <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF0055' }} />
          <svg width="8" height="8" viewBox="0 0 10 10"><polygon points="5,1 9,9 1,9" fill="#00E5CC" /></svg>
          <div style={{ width: 8, height: 8, background: '#FFB800' }} />
        </div>
        <span style={{ fontFamily: 'Bebas Neue', fontSize: '1.4rem', letterSpacing: '0.15em', color: '#ffffff40' }}>REWARD<span style={{ color: '#FF005540' }}>HUB</span></span>
      </div>
      <p style={{ fontFamily: 'Rajdhani', fontStyle: 'italic', fontWeight: 500, color: '#ffffff25', fontSize: '0.95rem', marginBottom: '32px', letterSpacing: '0.05em' }}>"The game is not over. It never is."</p>
      <div style={{ display: 'flex', justifyContent: 'center', gap: '32px', marginBottom: '24px' }}>
        {['Privacy', 'Terms', 'Contact'].map(l => <a key={l} href="#" style={{ fontFamily: 'Rajdhani', fontSize: '0.85rem', color: '#ffffff30', textDecoration: 'none', fontWeight: 600, letterSpacing: '0.05em' }}>{l}</a>)}
      </div>
      <div style={{ fontFamily: 'Share Tech Mono', fontSize: '0.65rem', color: '#ffffff15', letterSpacing: '0.15em' }}>© 2026 REWARDHUB — ALL RIGHTS RESERVED — PLAYER 456</div>
    </div>
  </footer>
);

export default function Landing() {
  const [showLoading, setShowLoading] = useState(false);
  const { currentUser, userProfile, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const handleAnimComplete = useCallback(() => {
    if (authLoading) return; // wait a bit more — shouldn't normally happen
    if (!currentUser) {
      navigate('/auth');
    } else if (userProfile && !userProfile.onboardingComplete && !userProfile.onboardingSkipped) {
      navigate('/onboarding');
    } else {
      navigate('/dashboard');
    }
  }, [currentUser, userProfile, authLoading, navigate]);

  const handleEnterGame = () => {
    setShowLoading(true);
  };

  const handleGamesClick = () => {
    if (currentUser) {
      navigate('/games');
    } else {
      setShowLoading(true);
    }
  };

  const handleLeaderboardClick = () => {
    if (currentUser) {
      navigate('/leaderboard');
    } else {
      setShowLoading(true);
    }
  };

  return (
    <>
      <style>{globalStyles}</style>
      {showLoading && <LoadingScreen onComplete={handleAnimComplete} />}
      <div style={{ minHeight: '100vh', background: 'var(--dark)' }}>
        <LandingNavbar onEnterGame={handleEnterGame} onGamesClick={handleGamesClick} onLeaderboardClick={handleLeaderboardClick} />
        <Hero onEnterGame={handleEnterGame} />
        <HowItWorks />
        <MissionsPreview />
        <StreakSection />
        <RewardTiers />
        <Footer />
      </div>
    </>
  );
}
