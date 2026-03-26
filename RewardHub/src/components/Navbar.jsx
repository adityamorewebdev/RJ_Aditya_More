import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { auth, signOut } from '../firebase';

export default function Navbar() {
  const { userProfile } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/');
  };

  return (
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 100,
      padding: '0 60px', height: '72px',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      background: 'rgba(6,6,8,0.95)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid #ffffff10',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
          <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#FF0055', boxShadow: '0 0 8px #FF0055' }} />
          <svg width="10" height="10" viewBox="0 0 10 10"><polygon points="5,1 9,9 1,9" fill="#00E5CC" /></svg>
          <div style={{ width: 10, height: 10, background: '#FFB800' }} />
        </div>
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', letterSpacing: '0.15em', color: 'white' }}>
          REWARD<span style={{ color: '#FF0055' }}>HUB</span>
        </span>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '24px' }}>
        {userProfile && (
          <>
            <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.8rem', color: '#8888aa' }}>
              PLAYER <span style={{ color: '#FF0055' }}>#{userProfile.playerNumber}</span>
            </span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <svg width="14" height="14" viewBox="0 0 14 14">
                <polygon points="7,1 8.8,5.4 13.5,5.4 9.8,8.2 11.2,12.9 7,10.1 2.8,12.9 4.2,8.2 0.5,5.4 5.2,5.4" fill="#FFB800" />
              </svg>
              <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.8rem', color: '#FFB800' }}>
                {userProfile.coinBalance ?? 0}
              </span>
            </div>
          </>
        )}
        <button
          onClick={handleLogout}
          style={{
            background: 'transparent', color: '#8888aa',
            border: '1px solid #ffffff20', padding: '8px 20px',
            fontFamily: "'Bebas Neue', sans-serif", fontSize: '0.9rem',
            letterSpacing: '0.1em', cursor: 'pointer', transition: 'all 0.3s',
          }}
          onMouseOver={e => { e.target.style.color = '#FF0055'; e.target.style.borderColor = '#FF005540'; }}
          onMouseOut={e => { e.target.style.color = '#8888aa'; e.target.style.borderColor = '#ffffff20'; }}
        >
          LOGOUT
        </button>
      </div>
    </nav>
  );
}
