export default function RewardHubEmbed() {
  return (
    <div style={{
      position: 'fixed', inset: 0,
      width: '100vw', height: '100vh',
      zIndex: 9999,
    }}>
      <iframe
        src="http://localhost:5174"
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
        title="RewardHub"
      />
    </div>
  );
}
