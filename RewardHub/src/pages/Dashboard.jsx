import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Navbar from '../components/Navbar';
import api from '../utils/api';

const cardStyle = {
  background: '#0f0f18',
  border: '1px solid #ffffff10',
  padding: '28px',
  position: 'relative',
  overflow: 'hidden',
  transition: 'all 0.3s',
  cursor: 'pointer',
};

export default function Dashboard() {
  const { userProfile, setUserProfile } = useAuth();
  const [dailyStatus, setDailyStatus] = useState(null);
  const [missions, setMissions] = useState(null);
  const [missionTab, setMissionTab] = useState('Daily');
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimMsg, setClaimMsg] = useState('');
  const [myRank, setMyRank] = useState(null);
  const navigate = useNavigate();
  
  const fetchDashboard = () => {
    api.get('/api/rewards/daily-status').then(r => setDailyStatus(r.data)).catch(() => {});
    api.get('/api/missions').then(r => setMissions(r.data)).catch(() => setMissions([]));
    api.get('/api/leaderboard').then(r => setMyRank(r.data.myRank)).catch(() => {});
  };

  useEffect(() => {
    fetchDashboard();
    const onVisible = () => { if (document.visibilityState === 'visible') fetchDashboard(); };
    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', fetchDashboard);

    const poll = import.meta.env.DEV ? setInterval(fetchDashboard, 4000) : null;

    return () => {
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', fetchDashboard);
      if (poll) clearInterval(poll);
    };
  }, []);

  const handleClaim = async () => {
    if (!dailyStatus?.canClaim || claimLoading) return;
    setClaimLoading(true);
    setClaimMsg('');
    try {
      const res = await api.post('/api/rewards/claim-daily');
      const msg = res.data.missionCoins > 0
        ? `+${res.data.coinsEarned} coins + ${res.data.missionCoins} mission bonus! Streak: ${res.data.newStreak}`
        : `+${res.data.coinsEarned} coins earned! Streak: ${res.data.newStreak}`;
      setClaimMsg(msg);
      setDailyStatus(prev => ({ ...prev, canClaim: false, streakCount: res.data.newStreak, coinBalance: res.data.newBalance }));
      setUserProfile(prev => prev ? { ...prev, coinBalance: res.data.newBalance, streakCount: res.data.newStreak } : prev);
      api.get('/api/missions').then(r => setMissions(r.data)).catch(() => setMissions([]));
    } catch (err) {
      setClaimMsg(err.response?.data?.error || 'Failed to claim');
    } finally {
      setClaimLoading(false);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #060608; }
        @keyframes pulse { 0%,100%{opacity:1;transform:scale(1)} 50%{opacity:0.6;transform:scale(0.95)} }
        @keyframes fadeSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        @keyframes gridMove { from{background-position:0 0} to{background-position:60px 60px} }
        .dash-card:hover { border-color: #FF005540 !important; box-shadow: 0 8px 40px #FF005515; transform: translateY(-4px); }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#060608', color: '#F0EBE3' }}>
        <Navbar />

        <div style={{
          paddingTop: '72px',
          backgroundImage: 'linear-gradient(#ffffff03 1px,transparent 1px),linear-gradient(90deg,#ffffff03 1px,transparent 1px)',
          backgroundSize: '60px 60px',
          animation: 'gridMove 8s linear infinite',
          minHeight: '100vh',
        }}>
          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '60px 40px', animation: 'fadeSlideUp 0.6s ease both' }}>

            {/* Header */}
            <div style={{ marginBottom: '48px' }}>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem', color: '#FF0055', letterSpacing: '0.3em', marginBottom: '8px' }}>
                WELCOME BACK
              </div>
              <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(2rem,5vw,3.5rem)', letterSpacing: '0.05em', color: 'white', lineHeight: 1 }}>
                PLAYER <span style={{ color: '#FF0055' }}>#{userProfile?.playerNumber ?? '????'}</span>
              </h1>
            </div>

            {/* Stats row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '48px' }}>
              <div style={{ ...cardStyle, borderColor: '#FFB80030' }}>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#FFB800', letterSpacing: '0.2em', marginBottom: '8px' }}>COIN BALANCE</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <svg width="20" height="20" viewBox="0 0 14 14">
                    <polygon points="7,1 8.8,5.4 13.5,5.4 9.8,8.2 11.2,12.9 7,10.1 2.8,12.9 4.2,8.2 0.5,5.4 5.2,5.4" fill="#FFB800" />
                  </svg>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem', color: '#FFB800', letterSpacing: '0.05em' }}>
                    {dailyStatus?.coinBalance ?? userProfile?.coinBalance ?? 0}
                  </span>
                </div>
              </div>

              <div style={{ ...cardStyle, borderColor: '#FF005530' }}>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#FF0055', letterSpacing: '0.2em', marginBottom: '8px' }}>STREAK</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '1.6rem' }}>🔥</span>
                  <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem', color: '#FF0055', letterSpacing: '0.05em' }}>
                    {dailyStatus?.streakCount ?? userProfile?.streakCount ?? 0}
                  </span>
                  <span style={{ fontFamily: "'Rajdhani', sans-serif", color: '#8888aa', fontSize: '0.9rem', fontWeight: 600 }}>days</span>
                </div>
              </div>

              <div style={{ ...cardStyle, borderColor: '#00E5CC30' }}>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#00E5CC', letterSpacing: '0.2em', marginBottom: '8px' }}>TODAY'S REWARD</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem', color: '#00E5CC', letterSpacing: '0.05em' }}>
                  +{dailyStatus?.todayReward ?? '—'}
                </div>
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.6rem', color: '#8888aa', marginTop: '4px' }}>coins available</div>
              </div>
            </div>

            {/* Main cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>

              {/* Daily Claim */}
              <div
                className="dash-card"
                style={{ ...cardStyle, borderColor: dailyStatus?.canClaim ? '#FF005560' : '#ffffff10' }}
                onClick={handleClaim}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: '#FF0055', boxShadow: '0 0 15px #FF0055' }} />
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#FF0055', letterSpacing: '0.2em', marginBottom: '12px' }}>DAILY CLAIM</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', color: 'white', marginBottom: '8px' }}>
                  {dailyStatus?.canClaim ? 'CLAIM REWARD' : 'CLAIMED TODAY'}
                </div>
                {dailyStatus?.canClaim && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '16px' }}>
                    <svg width="12" height="12" viewBox="0 0 14 14">
                      <polygon points="7,1 8.8,5.4 13.5,5.4 9.8,8.2 11.2,12.9 7,10.1 2.8,12.9 4.2,8.2 0.5,5.4 5.2,5.4" fill="#FFB800" />
                    </svg>
                    <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.75rem', color: '#FFB800' }}>
                      +{dailyStatus.todayReward} coins
                    </span>
                  </div>
                )}
                {claimMsg && (
                  <div style={{
                    fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem',
                    color: claimMsg.includes('coins') ? '#00E5CC' : '#FF0055',
                    marginTop: '8px',
                  }}>
                    {claimMsg}
                  </div>
                )}
                {claimLoading && (
                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem', color: '#8888aa', animation: 'pulse 1s infinite' }}>
                    CLAIMING...
                  </div>
                )}
                {!dailyStatus?.canClaim && !claimLoading && (
                  <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '0.85rem', color: '#8888aa', fontWeight: 500 }}>
                    Come back tomorrow to keep your streak going.
                  </div>
                )}
              </div>

              {/* Active Missions */}
              <div className="dash-card" style={{ ...cardStyle }}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: '#00E5CC', boxShadow: '0 0 15px #00E5CC' }} />
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#00E5CC', letterSpacing: '0.2em' }}>ACTIVE MISSIONS</div>
                  <button onClick={() => api.get('/api/missions').then(r => setMissions(r.data)).catch(() => {})} style={{ background: 'transparent', border: 'none', color: '#8888aa', fontFamily: "'Share Tech Mono', monospace", fontSize: '0.6rem', cursor: 'pointer', letterSpacing: '0.1em', padding: 0 }}>↻</button>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '4px', marginBottom: '14px' }}>
                  {['Daily', 'Weekly'].map(tab => (
                    <button
                      key={tab}
                      onClick={() => setMissionTab(tab)}
                      style={{
                        flex: 1,
                        padding: '5px 0',
                        background: missionTab === tab ? '#00E5CC18' : 'transparent',
                        border: `1px solid ${missionTab === tab ? '#00E5CC60' : '#ffffff15'}`,
                        color: missionTab === tab ? '#00E5CC' : '#8888aa',
                        fontFamily: "'Share Tech Mono', monospace",
                        fontSize: '0.6rem',
                        letterSpacing: '0.15em',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      {tab.toUpperCase()}
                    </button>
                  ))}
                </div>

                {(() => {
                  if (missions === null) {
                    return <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem', color: '#8888aa', animation: 'pulse 1s infinite' }}>LOADING...</div>;
                  }
                  const filtered = missions.filter(m => m.type === missionTab);
                  if (filtered.length === 0) {
                    return <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '0.85rem', color: '#8888aa', fontWeight: 500 }}>No {missionTab.toLowerCase()} missions.</div>;
                  }
                  return filtered.map((m, i) => (
                    <div key={i} style={{ marginBottom: '10px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px', alignItems: 'center' }}>
                        <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '0.8rem', color: m.completed ? '#8888aa' : '#F0EBE3', fontWeight: 600, textDecoration: m.rewardClaimed ? 'line-through' : 'none' }}>{m.Mission}</span>
                        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.6rem', color: '#FFB800' }}>+{m.reward}</span>
                          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#8888aa' }}>{m.progress}/{m.count}</span>
                        </div>
                      </div>
                      <div style={{ height: '2px', background: '#ffffff10' }}>
                        <div style={{ height: '100%', width: `${Math.min((m.progress / m.count) * 100, 100)}%`, background: m.rewardClaimed ? '#8888aa' : '#00E5CC', transition: 'width 0.5s' }} />
                      </div>
                    </div>
                  ));
                })()}
              </div>

              {/* Games */}
              <div className="dash-card" style={{ ...cardStyle }} onClick={() => navigate('/games')}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: '#FFB800', boxShadow: '0 0 15px #FFB800' }} />
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#FFB800', letterSpacing: '0.2em', marginBottom: '12px' }}>GAMES</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', color: 'white', marginBottom: '8px' }}>PLAY GAMES</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '8px' }}>
                  <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.75rem', color: '#FFB800' }}>1 game available</span>
                </div>
                <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '0.85rem', color: '#8888aa', fontWeight: 500 }}>
                  Dalgona Challenge · more coming soon
                </div>
              </div>

              {/* Leaderboard */}
              <div className="dash-card" style={{ ...cardStyle }} onClick={() => navigate('/leaderboard')}>
                <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: '#8888aa', boxShadow: '0 0 15px #8888aa' }} />
                <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#8888aa', letterSpacing: '0.2em', marginBottom: '12px' }}>LEADERBOARD</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.6rem', color: 'white', marginBottom: '8px' }}>YOUR RANK</div>
                <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.5rem', color: '#FF0055', lineHeight: 1 }}>
                  {myRank ? `#${myRank}` : '—'}
                </div>
                <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '0.85rem', color: '#8888aa', fontWeight: 500, marginTop: '8px' }}>
                  View full leaderboard
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
