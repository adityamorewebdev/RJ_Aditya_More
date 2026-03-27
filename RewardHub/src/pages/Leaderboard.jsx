import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Navbar from '../components/Navbar';
import api from '../utils/api';

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Rajdhani:wght@400;500;600;700&family=Share+Tech+Mono&display=swap');
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #060608; }

  @keyframes gridMove    { from{background-position:0 0} to{background-position:60px 60px} }
  @keyframes scanMove    { 0%{transform:translateY(-100%)} 100%{transform:translateY(100vh)} }
  @keyframes fadeSlideUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
  @keyframes pinkPulse   { 0%,100%{box-shadow:0 0 20px #FF005520,0 0 40px #FF005508} 50%{box-shadow:0 0 40px #FF005540,0 0 80px #FF005518} }
  @keyframes goldPulse   { 0%,100%{box-shadow:0 0 20px #FFB80030,0 0 50px #FFB80010} 50%{box-shadow:0 0 50px #FFB80060,0 0 100px #FFB80025} }
  @keyframes shimmer     { 0%{opacity:0.4} 50%{opacity:0.9} 100%{opacity:0.4} }
  @keyframes crownBob    { 0%,100%{transform:translateY(0) rotate(-3deg)} 50%{transform:translateY(-4px) rotate(3deg)} }
  @keyframes rowIn       { from{opacity:0;transform:translateX(-12px)} to{opacity:1;transform:translateX(0)} }

  .lb-scanner {
    position: fixed; top:0; left:0; right:0; height:2px;
    background: linear-gradient(90deg, transparent, #FF005530, transparent);
    animation: scanMove 6s linear infinite;
    pointer-events: none; z-index: 10;
  }

  .lb-row {
    display: grid;
    grid-template-columns: 56px 110px 1fr 120px 90px 100px;
    align-items: center;
    padding: 14px 24px;
    border-bottom: 1px solid #ffffff06;
    transition: background 0.2s;
    animation: rowIn 0.4s ease both;
  }
  .lb-row:hover { background: #ffffff04; }
  .lb-row.current-user { border-left: 3px solid #FF0055; padding-left: 21px; background: #FF005508; }

  .skeleton-row {
    display: grid;
    grid-template-columns: 56px 110px 1fr 120px 90px 100px;
    align-items: center;
    padding: 14px 24px;
    border-bottom: 1px solid #ffffff06;
  }
  .skel-block {
    height: 14px; background: #ffffff08; border-radius: 2px;
    animation: shimmer 1.5s ease infinite;
  }

  .score-tooltip-wrap { position: relative; display: inline-flex; align-items: center; gap: 4px; cursor: default; }
  .score-tooltip {
    position: absolute; top: calc(100% + 8px); left: 50%; transform: translateX(-50%);
    background: #0f0f18; border: 1px solid #00E5CC30;
    padding: 8px 14px; white-space: nowrap; z-index: 20;
    font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; color: #00E5CC; letter-spacing: 0.08em;
    pointer-events: none; opacity: 0; transition: opacity 0.2s;
  }
  .score-tooltip::before {
    content: ''; position: absolute; top: -5px; left: 50%; transform: translateX(-50%);
    border-left: 5px solid transparent; border-right: 5px solid transparent;
    border-bottom: 5px solid #00E5CC30;
  }
  .score-tooltip-wrap:hover .score-tooltip { opacity: 1; }

  .podium-block {
    display: flex; flex-direction: column; align-items: center;
    transition: transform 0.3s;
  }
  .podium-block:hover { transform: translateY(-4px); }

  .retry-btn {
    background: transparent; color: #FF0055;
    border: 1px solid #FF005540;
    padding: 10px 28px;
    font-family: 'Bebas Neue', sans-serif; font-size: 0.9rem; letter-spacing: 0.2em;
    cursor: pointer; transition: all 0.3s;
    clip-path: polygon(8px 0%, 100% 0%, calc(100% - 8px) 100%, 0% 100%);
  }
  .retry-btn:hover { background: #FF005515; border-color: #FF005580; }

  .refresh-btn {
    background: transparent; color: #8888aa;
    border: 1px solid #ffffff15;
    padding: 6px 18px;
    font-family: 'Share Tech Mono', monospace; font-size: 0.6rem; letter-spacing: 0.2em;
    cursor: pointer; transition: all 0.2s;
  }
  .refresh-btn:hover { color: #F0EBE3; border-color: #ffffff30; }
`;

const RANK_COLORS = {
  1: '#FFB800',
  2: '#C0C0C0',
  3: '#CD7F32',
};
function rankColor(rank) {
  return RANK_COLORS[rank] ?? (rank <= 10 ? '#00E5CC' : '#8888aa');
}

function CrownIcon({ color }) {
  return (
    <svg width="18" height="14" viewBox="0 0 18 14" fill="none" style={{ animation: 'crownBob 2s ease-in-out infinite' }}>
      <path d="M1 13h16M1 13L3 5l4 4 2-8 2 8 4-4 2 8" stroke={color} strokeWidth="1.5" strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <circle cx="6" cy="6" r="5.5" stroke="#8888aa" />
      <rect x="5.5" y="5" width="1" height="4" fill="#8888aa" rx="0.5" />
      <rect x="5.5" y="3" width="1" height="1.2" fill="#8888aa" rx="0.5" />
    </svg>
  );
}

function SkeletonRows() {
  return (
    <>
      {Array.from({ length: 10 }, (_, i) => (
        <div key={i} className="skeleton-row">
          <div className="skel-block" style={{ width: 28, animationDelay: `${i * 0.1}s` }} />
          <div className="skel-block" style={{ width: 60, animationDelay: `${i * 0.1 + 0.05}s` }} />
          <div className="skel-block" style={{ width: '70%', animationDelay: `${i * 0.1 + 0.1}s` }} />
          <div className="skel-block" style={{ width: 70, animationDelay: `${i * 0.1 + 0.15}s` }} />
          <div className="skel-block" style={{ width: 40, animationDelay: `${i * 0.1 + 0.2}s` }} />
          <div className="skel-block" style={{ width: 55, animationDelay: `${i * 0.1 + 0.25}s` }} />
        </div>
      ))}
    </>
  );
}

function Podium({ players }) {
  if (!players || players.length < 3) return null;

  const order = [players[1], players[0], players[2]];
  const heights = [110, 150, 90];
  const rankColors = ['#C0C0C0', '#FFB800', '#CD7F32'];
  const ranks = [2, 1, 3];

  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '8px', marginBottom: '48px' }}>
      {order.map((p, i) => (
        <div key={p.playerNumber} className="podium-block" style={{ width: 180 }}>
          {/* Info above podium */}
          <div style={{ textAlign: 'center', marginBottom: '10px' }}>
            {ranks[i] === 1 && (
              <div style={{ marginBottom: '6px', display: 'flex', justifyContent: 'center' }}>
                <CrownIcon color="#FFB800" />
              </div>
            )}
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.6rem', color: rankColors[i], letterSpacing: '0.15em', marginBottom: '4px' }}>
              #{p.playerNumber}
            </div>
            <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '0.9rem', color: '#F0EBE3', fontWeight: 600, marginBottom: '4px' }}>
              {p.displayName}
            </div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.3rem', color: rankColors[i] }}>
              {(p.score ?? 0).toLocaleString()}
            </div>
          </div>

          {/* Podium block */}
          <div style={{
            width: '100%',
            height: heights[i],
            background: `${rankColors[i]}12`,
            border: `1px solid ${rankColors[i]}40`,
            borderBottom: 'none',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            animation: ranks[i] === 1 ? 'goldPulse 3s ease infinite' : undefined,
          }}>
            <div style={{
              fontFamily: "'Bebas Neue', sans-serif",
              fontSize: '2.5rem',
              color: rankColors[i],
              opacity: 0.3,
            }}>
              {ranks[i]}
            </div>
            {/* top accent */}
            <div style={{
              position: 'absolute', top: 0, left: 0, right: 0, height: '2px',
              background: rankColors[i],
              boxShadow: `0 0 12px ${rankColors[i]}`,
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function CurrentUserCard({ user }) {
  if (!user) return null;
  const color = rankColor(user.rank);
  const isTop3 = user.rank <= 3;

  return (
    <div style={{
      background: '#0f0f18',
      border: '1px solid #FF005540',
      padding: '20px 28px',
      marginBottom: '32px',
      position: 'relative',
      overflow: 'hidden',
      animation: 'pinkPulse 3s ease infinite',
    }}>
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: '2px', background: '#FF0055', boxShadow: '0 0 15px #FF0055' }} />

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
          <div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.6rem', color: '#00E5CC', letterSpacing: '0.2em', marginBottom: '6px' }}>
              YOUR RANK
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {isTop3 && <CrownIcon color={color} />}
              <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '2.2rem', color, lineHeight: 1 }}>
                #{user.rank}
              </span>
            </div>
          </div>
          <div style={{ width: '1px', height: '40px', background: '#ffffff10' }} />
          <div>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.6rem', color: '#8888aa', letterSpacing: '0.15em', marginBottom: '4px' }}>
              PLAYER #{user.playerNumber}
            </div>
            <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '1.1rem', color: '#F0EBE3', fontWeight: 600 }}>
              {user.displayName}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '32px', flexWrap: 'wrap' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.55rem', color: '#8888aa', letterSpacing: '0.15em', marginBottom: '4px' }}>SCORE</div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.4rem', color: '#FF0055' }}>{(user.score ?? 0).toLocaleString()}</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.55rem', color: '#8888aa', letterSpacing: '0.15em', marginBottom: '4px' }}>STREAK</div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.4rem', color: '#FF0055' }}>{user.streakCount}🔥</div>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.55rem', color: '#8888aa', letterSpacing: '0.15em', marginBottom: '4px' }}>COINS</div>
            <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.4rem', color: '#FFB800' }}>{(user.coinBalance ?? 0).toLocaleString()}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TableHeader() {
  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '56px 110px 1fr 120px 90px 100px',
      padding: '10px 24px',
      borderBottom: '1px solid #ffffff10',
      background: '#0a0a10',
    }}>
      {[
        { label: 'RANK', align: 'left' },
        { label: 'PLAYER', align: 'left' },
        { label: 'NAME', align: 'left' },
        { label: null, isScore: true },
        { label: 'STREAK', align: 'center' },
        { label: 'COINS', align: 'right' },
      ].map((col, i) => (
        <div key={i} style={{
          fontFamily: "'Share Tech Mono', monospace",
          fontSize: '0.55rem', color: '#8888aa',
          letterSpacing: '0.2em',
          textAlign: col.align ?? 'left',
        }}>
          {col.isScore ? (
            <div className="score-tooltip-wrap">
              SCORE
              <InfoIcon />
              <div className="score-tooltip">
                Score = Coins + (Best Streak × 50) + (Missions × 100)
              </div>
            </div>
          ) : col.label}
        </div>
      ))}
    </div>
  );
}

function LeaderboardRow({ entry, currentUid, index }) {
  const isMe = entry.uid === currentUid;
  const color = rankColor(entry.rank);

  return (
    <div
      className={`lb-row${isMe ? ' current-user' : ''}`}
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      {/* Rank */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
        {entry.rank <= 3 && <CrownIcon color={color} />}
        <span style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1.1rem', color, lineHeight: 1 }}>
          {entry.rank}
        </span>
      </div>

      {/* Player number */}
      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color, letterSpacing: '0.1em' }}>
        #{entry.playerNumber}
      </div>

      {/* Display name */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '0.95rem', color: entry.rank <= 10 ? '#F0EBE3' : '#aaaacc', fontWeight: 600 }}>
          {entry.displayName}
        </span>
        {isMe && (
          <span style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.5rem', color: '#FF0055', letterSpacing: '0.15em', border: '1px solid #FF005540', padding: '1px 6px' }}>
            YOU
          </span>
        )}
      </div>

      {/* Score */}
      <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '1rem', color, textAlign: 'right' }}>
        {(entry.score ?? 0).toLocaleString()}
      </div>

      {/* Streak */}
      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem', color: '#8888aa', textAlign: 'center' }}>
        {entry.streakCount ?? 0}🔥
      </div>

      {/* Coins */}
      <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.7rem', color: '#FFB800', textAlign: 'right' }}>
        {(entry.coinBalance ?? 0).toLocaleString()} ★
      </div>
    </div>
  );
}

export default function Leaderboard() {
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [currentUserData, setCurrentUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchData = () => {
    setLoading(true);
    setError(false);
    api.get('/api/leaderboard')
      .then(r => {
        setLeaderboard(r.data.leaderboard ?? []);
        setCurrentUserData(r.data.currentUser ?? null);
      })
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, []);

  return (
    <>
      <style>{css}</style>
      <div style={{
        minHeight: '100vh',
        background: '#060608',
        color: '#F0EBE3',
        backgroundImage: 'linear-gradient(#ffffff03 1px,transparent 1px),linear-gradient(90deg,#ffffff03 1px,transparent 1px)',
        backgroundSize: '60px 60px',
        animation: 'gridMove 8s linear infinite',
      }}>
        <div className="lb-scanner" />
        <Navbar />

        <div style={{
          paddingTop: '72px',
          maxWidth: '1000px',
          margin: '0 auto',
          padding: '100px 40px 80px',
          animation: 'fadeSlideUp 0.5s ease both',
        }}>

          {/* Heading */}
          <div style={{ marginBottom: '48px', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#FF0055', letterSpacing: '0.4em', marginBottom: '8px' }}>
                [ RANKINGS ]
              </div>
              <h1 style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: 'clamp(2.5rem,6vw,4.5rem)', letterSpacing: '0.06em', color: '#FF0055', textShadow: '0 0 40px #FF005540', lineHeight: 1, marginBottom: '8px' }}>
                LEADERBOARD
              </h1>
              <div style={{ fontFamily: "'Share Tech Mono', monospace", fontSize: '0.65rem', color: '#8888aa', letterSpacing: '0.3em' }}>
                TOP SURVIVORS
              </div>
            </div>
            <button className="refresh-btn" onClick={fetchData} disabled={loading}>
              {loading ? 'LOADING...' : '↻ REFRESH'}
            </button>
          </div>

          {/* Current user card */}
          {currentUserData && <CurrentUserCard user={currentUserData} />}

          {/* Error state */}
          {error && (
            <div style={{ textAlign: 'center', padding: '80px 0' }}>
              <div style={{ fontFamily: "'Rajdhani', sans-serif", fontSize: '1rem', color: '#8888aa', fontWeight: 500, marginBottom: '24px' }}>
                The game is temporarily suspended.
              </div>
              <button className="retry-btn" onClick={fetchData}>RETRY</button>
            </div>
          )}

          {/* Podium */}
          {!loading && !error && leaderboard.length >= 3 && (
            <Podium players={leaderboard.slice(0, 3)} />
          )}

          {/* Table */}
          {!error && (
            <div style={{ background: '#0f0f18', border: '1px solid #ffffff10', overflow: 'hidden' }}>
              <TableHeader />
              {loading ? (
                <SkeletonRows />
              ) : leaderboard.length === 0 ? (
                <div style={{ padding: '60px', textAlign: 'center', fontFamily: "'Rajdhani', sans-serif", color: '#8888aa', fontSize: '0.9rem', fontWeight: 500 }}>
                  No survivors yet. Be the first.
                </div>
              ) : (
                leaderboard.map((entry, i) => (
                  <LeaderboardRow
                    key={entry.playerNumber}
                    entry={entry}
                    currentUid={currentUser?.uid}
                    index={i}
                  />
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
