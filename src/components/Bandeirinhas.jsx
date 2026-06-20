const COLORS = ['#e74c3c', '#e67e22', '#f1c40f', '#2ecc71', '#3498db', '#9b59b6']

export default function Bandeirinhas({ count = 12 }) {
  const flags = Array.from({ length: count })
  return (
    <div style={{ display: 'flex', justifyContent: 'center', gap: 0, padding: '4px 0' }}>
      {flags.map((_, i) => (
        <svg key={i} width="28" height="36" viewBox="0 0 28 36">
          <line x1="14" y1="0" x2="14" y2="6" stroke="#5d3a1a" strokeWidth="1.5" />
          <polygon
            points="0,6 28,6 20,32 8,32"
            fill={COLORS[i % COLORS.length]}
            stroke="#5d3a1a"
            strokeWidth="1"
          />
        </svg>
      ))}
    </div>
  )
}
