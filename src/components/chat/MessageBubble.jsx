import TickIcon from './TickIcon'
const MessageBubble = ({
  message,
  isMine,
  isGroup,
  onRetry,
  room,
  onEdit,
  onDelete,
  onContextMenu,
  canEdit,
  canDeleteForMe,
  canDeleteForAll,
}) => {
  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const today = new Date()

    // Check if it's from yesterday or earlier
    const isToday = d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()

    const timeStr = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })

    if (isToday) return `Today at ${timeStr}`

    // simple fallback
    return `${d.toLocaleDateString([], { month: 'numeric', day: 'numeric', year: 'numeric' })} ${timeStr}`
  }

  const renderStatus = () => {
    if (!isMine) return null

    // Pending and failed states stay as-is
    if (message.status === 'pending') {
      return (
        <span className="text-[#949BA4] text-[11px] italic cursor-help" title="Sending...">
          Sending...
        </span>
      )
    }

    if (message.status === 'failed') {
      return (
        <span
          className="text-[#F23F42] text-[12px] font-medium flex items-center gap-1 cursor-pointer hover:underline"
          onClick={onRetry}
          title="Message could not be sent. Click to retry."
        >
          Message failed to send. <span className="underline">Retry</span>
        </span>
      )
    }

    // Tick logic
    // message.status: 'sent' | 'delivered' | 'read'
    // For groups: 'read' only when ALL members have read (compare message.readBy.length vs room.members.length - 1)
    const isRead =
      room?.type === 'group'
        ? (message.readBy?.length ?? 0) >= (room.members?.length ?? 1) - 1
        : message.status === 'read'

    const isDelivered = isRead || message.status === 'delivered'

    return (
      <TickIcon delivered={isDelivered} read={isRead} />
    )
  }

  // Parse @mentions in content
  const renderContent = () => {
    const parts = message.content.split(/(@\w+)/g)
    return parts.map((part, i) => {
      if (part.startsWith('@')) {
        return <span key={i} className="bg-[#41434A]/50 text-[#C9CDD3] px-1 py-0.5 rounded font-medium cursor-pointer hover:bg-[#5865F2] hover:text-white transition-colors">{part}</span>
      }
      return part
    })
  }

  const renderAttachments = () => {
    if (!message.attachments || message.attachments.length === 0) return null
    return (
      <div className="flex flex-col gap-2 mt-1">
        {message.attachments.map((att, i) => {
          const key = `${att.publicId || att.url}-${i}`
          if (att.resourceType === 'image') {
            return (
              <div key={key} className="max-w-md max-h-[350px] overflow-hidden rounded-md cursor-pointer">
                <img src={att.url} alt={att.originalName || 'image'} className="object-contain max-h-[350px]" />
              </div>
            )
          }
          if (att.resourceType === 'video') {
            return (
              <video key={key} src={att.url} controls className="max-w-md max-h-[350px] rounded-md bg-black" />
            )
          }
          if (att.resourceType === 'audio') {
            return (
              <audio key={key} src={att.url} controls className="my-1" />
            )
          }
          return (
            <a key={key} href={att.url} target="_blank" rel="noreferrer" className="flex items-center p-3 bg-[#2B2D31] border border-[#1E1F22] rounded w-fit max-w-sm hover:bg-[#35373C] transition-colors">
              <svg className="w-8 h-8 text-[#949BA4] mr-3" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M14 2H6C4.89543 2 4 2.89543 4 4V20C4 21.1046 4.89543 22 6 22H18C19.1046 22 20 21.1046 20 20V8L14 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M14 2V8H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex flex-col overflow-hidden">
                <span className="text-[#DBDEE1] text-[15px] font-medium truncate">{att.originalName || 'Attachment'}</span>
                <span className="text-[#949BA4] text-[12px]">Click to download</span>
              </div>
            </a>
          )
        })}
      </div>
    )
  }

  const senderName = message.senderId?.username || 'Unknown'
  const senderAvatar = message.senderId?.avatarUrl
  const senderInitials = senderName[0]?.toUpperCase() || '?'

  return (
    <div
      className={`group flex flex-row px-4 py-0.5 mt-[17px] hover:bg-[#2E3035]/50 ${isMine ? '' : ''}`}
      onContextMenu={(e) => onContextMenu?.(e, message)}
    >
      <div className="w-10 h-10 rounded-full mr-4 shrink-0 cursor-pointer mt-0.5 hover:opacity-80 transition-opacity bg-indigo-500 overflow-hidden flex items-center justify-center text-white text-[16px] font-semibold">
        {senderAvatar ? (
          <img src={senderAvatar} alt={senderName} className="w-full h-full object-cover" />
        ) : (
          senderInitials
        )}
      </div>

      <div className="flex flex-col min-w-0 flex-1 relative group">
        {!message._optimistic && (canEdit || canDeleteForMe || canDeleteForAll) && (
          <div className="absolute top-[-16px] right-2 bg-[#313338] border border-[#1E1F22] shadow-sm rounded flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity h-8 px-1 gap-1">
            {canEdit && (
              <button
                className="px-2 h-7 hover:bg-[#3F4147] rounded text-[#B5BAC1] hover:text-[#DBDEE1] text-[12px] font-semibold"
                onClick={() => onEdit?.(message)}
                title="Edit message"
              >
                Edit
              </button>
            )}
            {(canDeleteForMe || canDeleteForAll) && (
              <button
                className="px-2 h-7 hover:bg-[#3F4147] rounded text-[#F2A3A5] hover:text-[#F23F42] text-[12px] font-semibold"
                onClick={() => onDelete?.(message)}
                title="Delete message"
              >
                Delete
              </button>
            )}
          </div>
        )}

        <div className="flex items-baseline mb-0.5">
          <span className="font-medium text-[16px] mr-1 text-[#F2F3F5] hover:underline cursor-pointer tracking-tight">
            {senderName}
          </span>
          <span className="text-[12px] text-[#949BA4] ml-1 font-medium select-none">
            {formatTime(message.createdAt)}
          </span>
        </div>

        {message.content && (
          <div className={`text-[15px] leading-[1.375rem] text-[#DBDEE1] whitespace-pre-wrap ${message.status === 'failed' ? 'opacity-70' : ''}`}>
            {renderContent()}
            {message.editedAt && (
              <span className="text-[12px] text-[#949BA4] ml-2">(edited)</span>
            )}
          </div>
        )}

        {renderAttachments()}
        {renderStatus()}
      </div>
    </div>
  )
}

export default MessageBubble
