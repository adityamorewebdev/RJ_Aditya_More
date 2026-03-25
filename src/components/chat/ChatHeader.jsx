import { useEffect, useState, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { chatApiGet } from '../../services/chatApiClient.js'
import { useSocket } from '../../context/SocketContext.jsx'

const ChatHeader = ({ room, userId, presenceMap, typingUsers, onBack, onClearChat, canClearChat = true }) => {
  const [roomDetails, setRoomDetails] = useState(null)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)
  const buttonRef = useRef(null)
  const navigate = useNavigate()
  const { id: projectId } = useParams()
  const { on } = useSocket()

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
      .catch(() => { })
  }, [room._id])

  useEffect(() => {
    const unsub = on('room:updated', (data) => {
      if (!data || data.roomId !== room._id) return
      chatApiGet(`/api/rooms/${room._id}`)
        .then((payload) => setRoomDetails(payload.room))
        .catch(() => { })
    })
    return unsub
  }, [on, room._id])

  useEffect(() => {
    if (!menuOpen) return
    const handleClick = (event) => {
      if (menuRef.current?.contains(event.target) || buttonRef.current?.contains(event.target)) {
        return
      }
      setMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [menuOpen])

  const getDisplayName = () => {
    if (room.type === 'bot') return room.name || 'chat-buddy'
    if (room.type === 'group') return room.name || 'Group'
    return room.dmUser?.username || roomDetails?.members?.find(
      (m) => (m.userId?.toString() || m.user?._id) !== userId
    )?.user?.username || 'Chat'
  }

  const getStatus = () => {
    if (typingUsers.length > 0) {
      return { text: 'typing...', className: 'text-[#23A559] font-medium' }
    }

    if (room.type === 'bot') {
      return { text: 'online', className: 'text-[#949BA4]' }
    }

    if (room.type === 'group') {
      const memberCount = roomDetails?.members?.length || room.members?.length || 0
      return { text: `${memberCount} members`, className: 'text-[#949BA4]' }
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
    if (statusValue === 'online' || statusValue === 'ONLINE') return { text: 'online', className: 'text-[#949BA4]' }
    return { text: 'offline', className: 'text-[#949BA4]' }
  }

  const statusInfo = getStatus()
  const isGroup = room.type === 'group'

  return (
    <div className="h-15 border-b border-[#1E1F22]/60 flex items-center px-4 shadow-sm shrink-0 bg-[#313338] z-10 w-full relative before:absolute before:bottom-[-2px] before:left-0 before:right-0 before:h-[2px] before:shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
      <button
        className="md:hidden mr-4 w-8 h-8 rounded hover:bg-[#3F4147] flex items-center justify-center text-[#B5BAC1] transition-colors"
        onClick={onBack}
        title="Back"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      <div className="flex items-center min-w-0 flex-1">
        <span className="text-[#80848E] text-[24px] font-light mr-2 select-none select-none">
          {isGroup ? '#' : '@'}
        </span>
        <div className="flex flex-col">
          <h2 className="text-[#F2F3F5] font-semibold text-[16px] whitespace-nowrap overflow-hidden text-ellipsis mr-3">
            {getDisplayName()}
          </h2>
        </div>
        <div className={`text-[14px] whitespace-nowrap overflow-hidden text-ellipsis ${statusInfo.className}`}>
          {isGroup && roomDetails?.description ? (
            <span className="text-[#949BA4] border-l border-[#4E5058] pl-3 ml-1 block truncate max-w-[300px]">
              {roomDetails.description || 'Welcome to the server!'}
            </span>
          ) : (
            <span className="border-l border-[#4E5058] pl-3 ml-1">
              {statusInfo.text}
            </span>
          )}
        </div>
      </div>

      <div className="relative ml-2">
        <button
          ref={buttonRef}
          className="w-8 h-8 rounded hover:bg-[#3F4147] flex items-center justify-center text-[#B5BAC1] transition-colors"
          onClick={() => setMenuOpen((v) => !v)}
          title="More options"
          aria-expanded={menuOpen}
          aria-haspopup="menu"
        >
          <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <circle cx="4" cy="10" r="1.6" />
            <circle cx="10" cy="10" r="1.6" />
            <circle cx="16" cy="10" r="1.6" />
          </svg>
        </button>

        {menuOpen && (
          <div
            ref={menuRef}
            className="absolute right-0 mt-2 w-44 bg-[#1E1F22] border border-[#2B2D31] rounded-md shadow-lg z-20 py-1"
            role="menu"
          >
            {isGroup && (
              <button
                className="w-full text-left px-3 py-2 text-[#E3E5E8] hover:bg-[#2B2D31] transition-colors"
                onClick={() => {
                  setMenuOpen(false)
                  navigate(`/project/${projectId}/chat/${room._id}/info`)
                }}
                role="menuitem"
              >
                Info
              </button>
            )}
            <button
              className="w-full text-left px-3 py-2 text-[#E3E5E8] hover:bg-[#2B2D31] transition-colors disabled:text-[#6D6F78] disabled:hover:bg-transparent"
              onClick={() => {
                setMenuOpen(false)
                onClearChat?.()
              }}
              disabled={!canClearChat}
              role="menuitem"
            >
              Clear chat
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default ChatHeader
