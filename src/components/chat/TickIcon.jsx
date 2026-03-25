const TickIcon = ({ delivered, read }) => {
  // Color: grey for sent/delivered, Discord blurple for read
  const color = read ? '#5865F2' : '#949BA4'

  if (!delivered) {
    // Single tick — sent
    return (
      <svg width="14" height="11" viewBox="0 0 14 11" fill="none" title="Sent">
        <path
          d="M1 5.5L4.5 9L12 1"
          stroke={color}
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  // Double tick — delivered (grey) or read (blurple)
  return (
    <svg width="18" height="11" viewBox="0 0 18 11" fill="none" title={read ? 'Read' : 'Delivered'}>
      {/* Back tick */}
      <path
        d="M1 5.5L4.5 9L12 1"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Front tick (offset right) */}
      <path
        d="M5 5.5L8.5 9L16 1"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default TickIcon