import { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import {
  auth, googleProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
} from '../firebase';
import api from '../utils/api';
import circleGuard from '../assets/circle-guard.png';

const ERROR_MAP = {
  'auth/email-already-in-use': 'This email is already registered',
  'auth/wrong-password': 'Incorrect password',
  'auth/user-not-found': 'No account found with this email',
  'auth/weak-password': 'Password must be at least 6 characters',
  'auth/popup-closed-by-user': 'Google sign-in was cancelled',
  'auth/invalid-credential': 'Incorrect email or password',
};

const inputStyle = {
  width: '100%',
  background: '#0d0d12',
  border: '1px solid #ffffff15',
  borderRadius: 0,
  padding: '14px 16px',
  fontFamily: "'Rajdhani', sans-serif",
  fontSize: '1rem',
  color: '#F0EBE3',
  outline: 'none',
  transition: 'border-color 0.3s',
  letterSpacing: '0.03em',
};

export default function Auth() {
  const [mode, setMode] = useState('login');
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const { currentUser, setUserProfile } = useAuth();
  const navigate = useNavigate();

  if (currentUser) return <Navigate to="/dashboard" replace />;

  const navigateAfterAuth = (profile) => {
    if (!profile.onboardingComplete && !profile.onboardingSkipped) {
      navigate('/onboarding');
    } else {
      navigate('/dashboard');
    }
  };

  const mapError = (err) => {
    if (ERROR_MAP[err.code]) return ERROR_MAP[err.code];
    if (err.message?.toLowerCase().includes('network') || err.message?.toLowerCase().includes('fetch')) {
      return 'Unable to connect. Please try again.';
    }
    return err.message || 'An error occurred';
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      const { user } = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(user, { displayName });
      const res = await api.post('/api/auth/register', { displayName });
      setUserProfile(res.data);
      navigateAfterAuth(res.data);
    } catch (err) {
      setErrors({ general: mapError(err) });
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErrors({});
    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      const res = await api.get('/api/auth/me');
      setUserProfile(res.data);
      navigateAfterAuth(res.data);
    } catch (err) {
      setErrors({ general: mapError(err) });
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setErrors({});
    setLoading(true);
    try {
      await signInWithPopup(auth, googleProvider);
      const res = await api.post('/api/auth/register');
      setUserProfile(res.data);
      navigateAfterAuth(res.data);
    } catch (err) {
      setErrors({ general: mapError(err) });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #060608; }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-14px)} }
        @keyframes pinkGlow { 0%,100%{filter:drop-shadow(0 0 12px #FF005560) drop-shadow(0 0 30px #FF005530)} 50%{filter:drop-shadow(0 0 25px #FF0055aa) drop-shadow(0 0 60px #FF005560)} }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(30px)} to{opacity:1;transform:translateY(0)} }
      `}</style>
      <div style={{
        minHeight: '100vh', background: '#060608', display: 'grid',
        gridTemplateColumns: window.innerWidth < 768 ? '1fr' : '1fr 1fr',
      }}>
        {/* Left column */}
        <div style={{
          display: window.innerWidth < 768 ? 'none' : 'flex',
          flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          background: 'radial-gradient(ellipse 80% 80% at 50% 50%, #1a0010 0%, #060608 70%)',
          position: 'relative', overflow: 'hidden', padding: '60px',
        }}>
          <div style={{
            position: 'absolute', fontFamily: "'Bebas Neue', sans-serif",
            fontSize: '20rem', color: '#FF005508', lineHeight: 1,
            userSelect: 'none', pointerEvents: 'none',
          }}>?</div>
          <img
            src={circleGuard}
            alt="Circle Guard"
            style={{
              width: '280px', position: 'relative', zIndex: 1,
              animation: 'float 4s ease-in-out infinite, pinkGlow 3s ease-in-out infinite',
            }}
          />
          <div style={{
            marginTop: '32px', fontFamily: "'Share Tech Mono', monospace",
            fontSize: '0.75rem', color: '#FF005580', letterSpacing: '0.3em',
            textAlign: 'center',
          }}>
            PLAYER NUMBER: ?
          </div>
        </div>

        {/* Right column — form */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', padding: '60px 48px',
          animation: 'fadeSlideUp 0.6s ease both',
        }}>
          <div style={{ width: '100%', maxWidth: '400px' }}>
            {/* Logo */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
              <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF0055', boxShadow: '0 0 8px #FF0055' }} />
                <svg width="10" height="10" viewBox="0 0 10 10"><polygon points="5,1 9,9 1,9" fill="#00E5CC" /></svg>
                <div style={{ width: 10, height: 10, background: '#FFB800' }} />
              </div>
              <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.8rem', letterSpacing: '0.15em', color: 'white' }}>
                REWARD<span style={{ color: '#FF0055' }}>HUB</span>
              </span>
            </div>
            <p style={{
              fontFamily: "'Rajdhani', sans-serif", fontSize: '1rem', color: '#8888aa',
              fontStyle: 'italic', marginBottom: '36px', fontWeight: 500,
            }}>
              You have been selected.
            </p>

            {/* Google button */}
            <button
              onClick={handleGoogle}
              disabled={loading}
              style={{
                width: '100%', background: '#FF0055', color: 'white',
                border: 'none', padding: '14px', cursor: 'pointer',
                fontFamily: "'Bebas Neue', sans-serif", fontSize: '1rem',
                letterSpacing: '0.15em', marginBottom: '24px',
                opacity: loading ? 0.7 : 1, transition: 'all 0.3s',
                boxShadow: '0 0 20px #FF005540',
              }}
            >
              ◈ CONTINUE WITH GOOGLE
            </button>

            {/* Divider */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ flex: 1, height: '1px', background: '#ffffff15' }} />
              <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem', color: '#8888aa', letterSpacing: '0.15em' }}>or</span>
              <div style={{ flex: 1, height: '1px', background: '#ffffff15' }} />
            </div>

            {/* Form */}
            <form onSubmit={mode === 'register' ? handleRegister : handleLogin}>
              {mode === 'register' && (
                <div style={{ marginBottom: '16px' }}>
                  <input
                    type="text"
                    placeholder="Display Name"
                    value={displayName}
                    onChange={e => setDisplayName(e.target.value)}
                    required
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#FF0055'}
                    onBlur={e => e.target.style.borderColor = '#ffffff15'}
                  />
                </div>
              )}

              <div style={{ marginBottom: '16px' }}>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  required
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#FF0055'}
                  onBlur={e => e.target.style.borderColor = '#ffffff15'}
                />
              </div>

              <div style={{ marginBottom: '24px' }}>
                <input
                  type="password"
                  placeholder="Password"
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                  style={inputStyle}
                  onFocus={e => e.target.style.borderColor = '#FF0055'}
                  onBlur={e => e.target.style.borderColor = '#ffffff15'}
                />
              </div>

              {errors.general && (
                <div style={{
                  marginBottom: '16px', padding: '10px 14px',
                  background: '#FF005515', border: '1px solid #FF005540',
                  fontFamily: "'Rajdhani', sans-serif", fontSize: '0.9rem',
                  color: '#FF0055', fontWeight: 600,
                }}>
                  {errors.general}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                style={{
                  width: '100%', background: 'transparent', color: '#00E5CC',
                  border: '1px solid #00E5CC', padding: '14px',
                  fontFamily: "'Bebas Neue', sans-serif", fontSize: '1rem',
                  letterSpacing: '0.15em', cursor: 'pointer',
                  opacity: loading ? 0.7 : 1, transition: 'all 0.3s',
                  marginBottom: '20px',
                }}
              >
                {loading ? 'PROCESSING...' : mode === 'register' ? 'ENTER THE GAME' : 'REPORT FOR DUTY'}
              </button>
            </form>

            {/* Toggle */}
            <div style={{ textAlign: 'center' }}>
              <button
                onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErrors({}); }}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  fontFamily: "'Rajdhani', sans-serif", fontSize: '0.9rem',
                  color: '#8888aa', fontWeight: 600, letterSpacing: '0.03em',
                }}
              >
                {mode === 'login'
                  ? 'New recruit? Register →'
                  : 'Already a player? Login →'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
