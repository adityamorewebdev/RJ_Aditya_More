import { useState } from 'react'

const ConversationList = ({ rooms, activeRoom, presenceMap, onSelect, userId }) => {
  const [search, setSearch] = useState('')

  const getDisplayName = (room) => {
    // if (room.type === 'bot') return room.name || 'chat-buddy'
    if (room.type === 'group') return room.name || 'Group'
    const other = room.dmUser
    return other?.username || 'Unknown'
  }

  const getAvatar = (room) => {
    // if (room.type === 'bot') return 'B'
    if (room.type === 'group') return room.name?.[0]?.toUpperCase() || 'G'
    return room.dmUser?.username?.[0]?.toUpperCase() || '?'
  }

  const getAvatarUrl = (room) => {
    // if (room.type === 'bot') return null
    if (room.type === 'group') return room.avatarUrl
    return room.dmUser?.avatarUrl
  }

  const getPresence = (room) => {
    // if (room.type === 'bot') return null
    if (room.type !== 'dm') return null
    const other = room.members?.find((m) => m.userId?.toString() !== userId && m.userId !== userId)
    if (!other) return null
    const otherId = typeof other.userId === 'object' ? other.userId.toString() : other.userId
    const p = presenceMap[otherId]
    return p?.status || room.dmUser?.status || 'offline'
  }

  const formatTime = (dateStr) => {
    if (!dateStr) return ''
    const d = new Date(dateStr)
    const now = new Date()
    const diff = now - d
    if (diff < 86400000 && d.getDate() === now.getDate()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    if (diff < 172800000) return 'Yesterday'
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  const filtered = rooms.filter((r) => {
    if (!search) return true
    const name = getDisplayName(r).toLowerCase()
    return name.includes(search.toLowerCase())
  })

  return (
    <>
      <div className="search-bar">
        <input
          type="text"
          placeholder="Search conversations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="conversation-list">
        {filtered.length === 0 && (
          <div style={{ padding: '20px', textAlign: 'center', color: '#475569', fontSize: '13px' }}>
            No conversations yet
          </div>
        )}
        {filtered.map((room) => {
          const presence = getPresence(room)
          const avatarUrl = getAvatarUrl(room)
          return (
            <div
              key={room._id}
              className={`conversation-item ${activeRoom?._id === room._id ? 'active' : ''}`}
              onClick={() => onSelect(room)}
            >
              <div className="conversation-avatar">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" />
                ) : (
                  <div className="avatar-placeholder">{getAvatar(room)}</div>
                )}
                {presence && (
                  <div className={`presence-dot ${presence}`} />
                )}
              </div>
              <div className="conversation-info">
                <div className="conversation-name">{getDisplayName(room)}</div>
                <div className="conversation-preview">
                  {room.lastMessage?.content || 'No messages yet'}
                </div>
              </div>
              <div className="conversation-meta">
                <span className="conversation-time">
                  {formatTime(room.lastMessage?.sentAt)}
                </span>
                {room.unreadCount > 0 && (
                  <span className="unread-badge">{room.unreadCount}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </>
  )
}

export default ConversationList
