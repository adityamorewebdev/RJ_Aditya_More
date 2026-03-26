import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import api from '../utils/api';
import circleGuard from '../assets/circle-guard.png';

const GAMES = [
  { id: 'red-light-green-light', icon: '🔴', label: 'Red Light Green Light' },
  { id: 'dalgona',               icon: '🍪', label: 'Dalgona Challenge' },
  { id: 'glass-bridge',          icon: '🌉', label: 'Glass Bridge' },
  { id: 'marble-dealer',         icon: '🎱', label: 'Marble Dealer' },
];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [nameInput, setNameInput] = useState('');
  const [selectedGames, setSelectedGames] = useState([]);
  const [loading, setLoading] = useState(false);

  const { userProfile, setUserProfile } = useAuth();
  const navigate = useNavigate();

  const handleSkip = async () => {
    setLoading(true);
    try {
      const res = await api.patch('/api/auth/onboarding-skip');
      setUserProfile(res.data);
    } catch { /* ignore */ }
    navigate('/dashboard');
  };

  const handleStep2Submit = async () => {
    setLoading(true);
    try {
      const res = await api.patch('/api/auth/update-profile', { displayName: nameInput || userProfile?.displayName });
      setUserProfile(res.data);
      setStep(3);
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  };

  const handleStep3Submit = async () => {
    setLoading(true);
    try {
      const res = await api.patch('/api/auth/update-profile', { gamePreferences: selectedGames });
      setUserProfile(res.data);
      setStep(4);
    } catch { /* ignore */ } finally {
      setLoading(false);
    }
  };

  const handleBegin = async () => {
    setLoading(true);
    try {
      const res = await api.patch('/api/auth/onboarding-complete');
      setUserProfile(res.data);
    } catch { /* ignore */ }
    navigate('/dashboard');
  };

  const toggleGame = (id) => {
    setSelectedGames(prev =>
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const dot = (n) => (
    <div key={n} style={{
      width: 10, height: 10, borderRadius: '50%',
      background: n < step ? '#00E5CC' : n === step ? '#FF0055' : 'transparent',
      border: `2px solid ${n < step ? '#00E5CC' : n === step ? '#FF0055' : '#ffffff30'}`,
      transition: 'all 0.4s',
    }} />
  );

  const dialogBubble = (text) => (
    <div style={{
      background: '#0f0f18', border: '1px solid #FF005530',
      padding: '12px 20px', marginBottom: '24px', position: 'relative',
      fontFamily: "'Rajdhani', sans-serif", fontSize: '1rem',
      color: '#8888aa', fontStyle: 'italic', fontWeight: 500,
    }}>
      <span style={{ color: '#FF0055', marginRight: 8 }}>○</span>{text}
    </div>
  );

  const btnPrimary = (label, onClick, disabled = false) => (
    <button
      onClick={onClick}
      disabled={disabled || loading}
      style={{
        background: '#FF0055', color: 'white', border: 'none',
        padding: '14px 40px', fontFamily: "'Bebas Neue', sans-serif",
        fontSize: '1.1rem', letterSpacing: '0.12em', cursor: 'pointer',
        boxShadow: '0 0 20px #FF005540', opacity: (disabled || loading) ? 0.6 : 1,
        transition: 'all 0.3s',
        clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)',
      }}
    >
      {loading ? '...' : label}
    </button>
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #060608; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
        @keyframes pinkGlow { 0%,100%{filter:drop-shadow(0 0 12px #FF005560)} 50%{filter:drop-shadow(0 0 25px #FF0055aa)} }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
      `}</style>

      {/* Skip button */}
      <button
        onClick={handleSkip}
        style={{
          position: 'fixed', top: '24px', right: '32px', zIndex: 200,
          background: 'none', border: 'none', cursor: 'pointer',
          fontFamily: "'Rajdhani', sans-serif", fontSize: '0.9rem',
          color: '#8888aa', fontWeight: 600, letterSpacing: '0.05em',
        }}
      >
        Skip for now →
      </button>

      <div style={{
        minHeight: '100vh', background: '#060608',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', padding: '60px 24px',
      }}>
        {/* Progress dots */}
        <div style={{ display: 'flex', gap: '10px', marginBottom: '48px' }}>
          {[1, 2, 3, 4].map(dot)}
        </div>

        <div style={{
          width: '100%', maxWidth: '560px',
          animation: 'fadeSlideUp 0.5s ease both',
          key: step,
        }}>
          {/* Guard image */}
          <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '32px' }}>
            <img
              src={circleGuard}
              alt="Circle Guard"
              style={{
                width: '140px',
                animation: 'float 4s ease-in-out infinite, pinkGlow 3s ease-in-out infinite',
              }}
            />
          </div>

          {/* Step 1 — Player Number */}
          {step === 1 && (
            <div style={{ textAlign: 'center' }}>
              {dialogBubble('Welcome. You have been selected.')}
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.75rem', color: '#FF0055', letterSpacing: '0.3em', marginBottom: '12px' }}>YOUR PLAYER NUMBER</div>
              <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2rem', color: 'white', letterSpacing: '0.05em', marginBottom: '24px' }}>YOUR PLAYER NUMBER</h2>
              <div style={{
                display: 'inline-block', padding: '20px 48px',
                background: '#0f0f18', border: '2px solid #FF0055',
                boxShadow: '0 0 30px #FF005540, inset 0 0 20px #FF005508',
                marginBottom: '24px',
              }}>
                <span style={{
                  fontFamily: "'Bebas Neue', sans-serif", fontSize: '4rem',
                  color: '#FF0055', letterSpacing: '0.1em',
                  textShadow: '0 0 20px #FF005580',
                }}>
                  #{userProfile?.playerNumber ?? '????'}
                </span>
              </div>
              <p style={{
                fontFamily: "'Rajdhani', sans-serif", color: '#8888aa',
                fontSize: '0.95rem', fontWeight: 500, marginBottom: '36px',
              }}>
                This is your identity in the game. Remember it.
              </p>
              {btnPrimary('ACKNOWLEDGE', () => { setNameInput(userProfile?.displayName || ''); setStep(2); })}
            </div>
          )}

          {/* Step 2 — Display Name */}
          {step === 2 && (
            <div style={{ textAlign: 'center' }}>
              {dialogBubble('What do they call you?')}
              <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2rem', color: 'white', letterSpacing: '0.05em', marginBottom: '24px' }}>YOUR IDENTITY</h2>
              <input
                type="text"
                value={nameInput}
                onChange={e => setNameInput(e.target.value)}
                style={{
                  width: '100%', background: '#0d0d12',
                  border: '1px solid #ffffff15', padding: '14px 16px',
                  fontFamily: "'Rajdhani', sans-serif", fontSize: '1.1rem',
                  color: '#F0EBE3', outline: 'none', marginBottom: '12px',
                  letterSpacing: '0.05em', textAlign: 'center',
                  transition: 'border-color 0.3s',
                }}
                onFocus={e => e.target.style.borderColor = '#FF0055'}
                onBlur={e => e.target.style.borderColor = '#ffffff15'}
              />
              <p style={{
                fontFamily: "'Rajdhani', sans-serif", color: '#8888aa',
                fontSize: '0.9rem', fontWeight: 500, marginBottom: '32px',
              }}>
                Other players will know you by this name
              </p>
              {btnPrimary('CONFIRM IDENTITY', handleStep2Submit, !nameInput.trim())}
            </div>
          )}

          {/* Step 3 — Game Preferences */}
          {step === 3 && (
            <div style={{ textAlign: 'center' }}>
              {dialogBubble('Choose your battles wisely.')}
              <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2rem', color: 'white', letterSpacing: '0.05em', marginBottom: '24px' }}>CHOOSE YOUR GAMES</h2>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '12px' }}>
                {GAMES.map(g => {
                  const selected = selectedGames.includes(g.id);
                  return (
                    <div
                      key={g.id}
                      onClick={() => toggleGame(g.id)}
                      style={{
                        padding: '20px 16px', cursor: 'pointer',
                        background: selected ? '#FF005515' : '#0f0f18',
                        border: `2px solid ${selected ? '#FF0055' : '#ffffff10'}`,
                        boxShadow: selected ? '0 0 20px #FF005530' : 'none',
                        transition: 'all 0.3s', textAlign: 'center',
                      }}
                    >
                      <div style={{ fontSize: '1.8rem', marginBottom: '8px' }}>{g.icon}</div>
                      <div style={{
                        fontFamily: "'Rajdhani', sans-serif", fontSize: '0.85rem',
                        color: selected ? '#FF0055' : '#8888aa', fontWeight: 700,
                        letterSpacing: '0.03em',
                      }}>
                        {g.label}
                      </div>
                    </div>
                  );
                })}
              </div>
              <p style={{
                fontFamily: "'Rajdhani', sans-serif", color: '#8888aa',
                fontSize: '0.85rem', fontWeight: 500, marginBottom: '32px',
              }}>
                You can change this later in settings
              </p>
              {btnPrimary('CONFIRM SELECTION', handleStep3Submit)}
            </div>
          )}

          {/* Step 4 — Mission Briefing */}
          {step === 4 && (
            <div style={{ textAlign: 'center' }}>
              {dialogBubble('The rules are simple. Follow them.')}
              <h2 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2rem', color: 'white', letterSpacing: '0.05em', marginBottom: '28px' }}>SURVIVAL RULES</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '12px' }}>
                {[
                  { icon: '○', color: '#FF0055', text: 'Claim your daily reward every single day' },
                  { icon: '△', color: '#00E5CC', text: 'Complete missions to earn coins' },
                  { icon: '□', color: '#FFB800', text: 'Break your streak and you start over' },
                ].map((r, i) => (
                  <div key={i} style={{
                    display: 'flex', alignItems: 'center', gap: '16px',
                    background: '#0f0f18', border: '1px solid #ffffff08',
                    padding: '16px 20px', textAlign: 'left',
                  }}>
                    <span style={{
                      fontFamily: "'Share Tech Mono', monospace", fontSize: '1.2rem',
                      color: r.color, flexShrink: 0, width: 24,
                    }}>{r.icon}</span>
                    <span style={{
                      fontFamily: "'Rajdhani', sans-serif", fontSize: '0.95rem',
                      color: '#F0EBE3', fontWeight: 600,
                    }}>{r.text}</span>
                  </div>
                ))}
              </div>
              <p style={{
                fontFamily: "'Rajdhani', sans-serif", color: '#8888aa',
                fontSize: '0.9rem', fontWeight: 500, marginBottom: '36px',
                marginTop: '16px',
              }}>
                The game begins now. Don't waste your chance.
              </p>
              <button
                onClick={handleBegin}
                disabled={loading}
                style={{
                  background: '#FF0055', color: 'white', border: 'none',
                  padding: '16px 56px', fontFamily: "'Bebas Neue', sans-serif",
                  fontSize: '1.2rem', letterSpacing: '0.15em', cursor: 'pointer',
                  boxShadow: '0 0 30px #FF005560, 0 0 60px #FF005530',
                  clipPath: 'polygon(8px 0%,100% 0%,calc(100% - 8px) 100%,0% 100%)',
                  opacity: loading ? 0.7 : 1, transition: 'all 0.3s',
                }}
              >
                {loading ? 'ENTERING...' : 'BEGIN'}
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
