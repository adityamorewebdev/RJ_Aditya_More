import { useEffect, useState } from 'react'
import { chatApiGet } from '../../services/chatApiClient.js'

const ChatHeader = ({ room, userId, presenceMap, typingUsers, onBack }) => {
  const [roomDetails, setRoomDetails] = useState(null)

  const normalizeId = (value) => {
    if (!value) return null
    if (typeof value === 'object') {
      if (value._id) return value._id.toString()
      if (value.userId) return normalizeId(value.userId)
      if (value.user) return normalizeId(value.user)
    }
    return String(value)
  }

  useEffect(() => {
    if (room.type === 'bot' || room._id === 'chat-buddy') {
      setRoomDetails(null)
      return
    }
    chatApiGet(`/api/rooms/${room._id}`)
      .then((data) => setRoomDetails(data.room))
      .catch(() => {})
  }, [room._id])

  const getDisplayName = () => {
    if (room.type === 'bot') return room.name || 'chat-buddy'
    if (room.type === 'group') return room.name || 'Group'
    return room.dmUser?.username || roomDetails?.members?.find(
      (m) => (m.userId?.toString() || m.user?._id) !== userId
    )?.user?.username || 'Chat'
  }

  const getAvatarUrl = () => {
    if (room.type === 'bot') return null
    if (room.type === 'group') return room.avatarUrl
    return room.dmUser?.avatarUrl
  }

  const getAvatar = () => {
    return getDisplayName()[0]?.toUpperCase() || '?'
  }

  const getStatus = () => {
    if (typingUsers.length > 0) {
      return { text: 'typing...', className: 'typing' }
    }

    if (room.type === 'bot') {
      return { text: 'online', className: '' }
    }

    if (room.type === 'group') {
      const memberCount = roomDetails?.members?.length || room.members?.length || 0
      return { text: `${memberCount} members`, className: '' }
    }

    // DM: check presence
    const other = room.members?.find((m) => normalizeId(m.userId ?? m.user ?? m) !== normalizeId(userId))
    const otherId = normalizeId(other?.userId ?? other?.user ?? other)
    let presence = otherId ? presenceMap[otherId] : null
    if (!presence && otherId) {
      const key = Object.keys(presenceMap || {}).find((k) => String(k) === String(otherId))
      presence = key ? presenceMap[key] : null
    }

    const statusValue = presence?.status ?? 'offline'
    if (statusValue === 'online' || statusValue === 'ONLINE') return { text: 'online', className: '' }
    return { text: 'offline', className: 'offline' }
  }

  const statusInfo = getStatus()
  const avatarUrl = getAvatarUrl()

  return (
    <div className="chat-header">
      <button className="mobile-back-btn" onClick={onBack}>← Back</button>

      <div className="conversation-avatar">
        {avatarUrl ? (
          <img src={avatarUrl} alt="" style={{ width: 40, height: 40, borderRadius: '50%' }} />
        ) : (
          <div className="avatar-placeholder" style={{ width: 40, height: 40, fontSize: 16 }}>
            {getAvatar()}
          </div>
        )}
      </div>

      <div className="chat-header-info">
        <div className="chat-header-name">{getDisplayName()}</div>
        <div className={`chat-header-status ${statusInfo.className}`}>
          {statusInfo.text}
        </div>
      </div>
    </div>
  )
}

export default ChatHeader
