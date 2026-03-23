const MessageBubble = ({ message, isMine, isGroup, onRetry }) => {
  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }

  const renderStatus = () => {
    if (!isMine) return null
    switch (message.status) {
      case 'pending':
        return <span className="message-status" title="Sending...">🕐</span>
      case 'sent':
        return <span className="message-status sent" title="Sent">✓</span>
      case 'delivered':
        return <span className="message-status delivered" title="Delivered">✓✓</span>
      case 'read':
        return <span className="message-status read" title="Read">✓✓</span>
      case 'failed':
        return (
          <span className="message-status failed" title="Failed — click to retry">
            ⚠
            <button className="retry-btn" onClick={onRetry}>Retry</button>
          </span>
        )
      default:
        return null
    }
  }

  // Parse @mentions in content
  const renderContent = () => {
    const parts = message.content.split(/(@\w+)/g)
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        return <span key={i} className="mention">{part}</span>
      }
      return part
    })
  }

  const senderName = message.senderId?.username || 'Unknown'

  return (
    <div className={`message-wrapper ${isMine ? 'sent' : 'received'}`}>
      <div className="message-bubble">
        {isGroup && !isMine && (
          <div className="message-sender">{senderName}</div>
        )}
        <div className="message-content">{renderContent()}</div>
        <div className="message-footer">
          <span className="message-time">{formatTime(message.createdAt)}</span>
          {renderStatus()}
        </div>
      </div>
    </div>
  )
}

export default MessageBubble
