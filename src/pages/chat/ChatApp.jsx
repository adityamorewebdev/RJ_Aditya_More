import { useState, useEffect, useCallback } from 'react'
import { useChatAuth } from '../../context/ChatAuthContext.jsx'
import { useSocket } from '../../context/SocketContext.jsx'
import { chatApiGet } from '../../services/chatApiClient.js'
import ConversationList from '../../components/chat/ConversationList.jsx'
import ChatWindow from '../../components/chat/ChatWindow.jsx'
import NewChatModal from '../../components/chat/NewChatModal.jsx'
import CreateGroupModal from '../../components/chat/CreateGroupModal.jsx'
import '../../styles/chat.css'

const ChatApp = () => {
  const { user, logout } = useChatAuth()
  const userId = user?.id || user?._id
  const { connected, reconnecting, on } = useSocket()
  const [rooms, setRooms] = useState([])
  const [activeRoom, setActiveRoom] = useState(null)
  const [showNewChat, setShowNewChat] = useState(false)
  const [showCreateGroup, setShowCreateGroup] = useState(false)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [presenceMap, setPresenceMap] = useState({})

  // Fetch rooms
  const fetchRooms = useCallback(async () => {
    try {
      const data = await chatApiGet('/api/rooms')
      setRooms(data.rooms)
    } catch (err) {
      console.error('Failed to fetch rooms:', err)
    }
  }, [])

  useEffect(() => {
    fetchRooms()
  }, [fetchRooms])

  // Listen for presence updates
  useEffect(() => {
    const unsub = on('presence:update', (data) => {
      setPresenceMap((prev) => ({
        ...prev,
        [data.userId]: { status: data.status, lastSeen: data.lastSeen },
      }))
    })
    return unsub
  }, [on])

  // Listen for new messages to update room list
  useEffect(() => {
    const unsub = on('message:new', (msg) => {
      setRooms((prev) =>
        prev.map((r) => {
          if (r._id === msg.roomId) {
            return {
              ...r,
              lastMessage: {
                content: msg.content,
                sentAt: msg.createdAt,
                senderId: msg.senderId?._id || msg.senderId,
              },
              unreadCount: activeRoom?._id === msg.roomId ? r.unreadCount : (r.unreadCount || 0) + 1,
            }
          }
          return r
        }).sort((a, b) => {
          const aTime = a.lastMessage?.sentAt ? new Date(a.lastMessage.sentAt) : new Date(0)
          const bTime = b.lastMessage?.sentAt ? new Date(b.lastMessage.sentAt) : new Date(0)
          return bTime - aTime
        })
      )
    })
    return unsub
  }, [on, activeRoom])

  // Listen for new rooms created by other users (e.g. someone starts a DM with us)
  useEffect(() => {
    const unsub = on('room:created', () => {
      // Refetch rooms to get full enriched data (with dmUser info, unread counts)
      fetchRooms()
    })
    return unsub
  }, [on, fetchRooms])

  const handleSelectRoom = (room) => {
    setActiveRoom(room)
    // Clear unread for this room in UI
    setRooms((prev) =>
      prev.map((r) => (r._id === room._id ? { ...r, unreadCount: 0 } : r))
    )
    // On mobile, close sidebar
    setSidebarOpen(false)
  }

  const handleRoomCreated = (room) => {
    setRooms((prev) => [room, ...prev])
    setActiveRoom(room)
    setShowNewChat(false)
    setShowCreateGroup(false)
    setSidebarOpen(false)
  }

  return (
    <div class="flex h-screen bg-gradient-to-br from-[#0f172a] via-[#0c1222] to-[#1e1b4b] font-sans text-slate-200 overflow-hidden">
      {/* Connection banners */}
      {reconnecting && (
        <div className="connection-banner reconnecting">⟳ Reconnecting...</div>
      )}
      {!connected && !reconnecting && (
        <div className="connection-banner offline">Disconnected — trying to reconnect...</div>
      )}

      {/* Sidebar */}
      <div className={`chat-sidebar ${sidebarOpen ? 'open' : ''}`}>
        {/* User profile */}
        <div className="user-profile">
          <div className="avatar-placeholder">
            {user?.username?.[0]?.toUpperCase() || '?'}
          </div>
          <div>
            <div className="user-profile-name">{user?.username}</div>
            <div className="user-profile-email">{user?.email}</div>
          </div>
          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>

        <div className="sidebar-header">
          <h2>Chats</h2>
          <div className="sidebar-actions">
            <button className="sidebar-btn" onClick={() => setShowNewChat(true)}>
              + Chat
            </button>
            <button className="sidebar-btn" onClick={() => setShowCreateGroup(true)}>
              + Group
            </button>
          </div>
        </div>

        <ConversationList
          rooms={rooms}
          activeRoom={activeRoom}
          presenceMap={presenceMap}
          onSelect={handleSelectRoom}
          userId={userId}
        />
      </div>

      {/* Main chat area */}
      <div className="chat-main">
        {activeRoom ? (
          <ChatWindow
            room={activeRoom}
            userId={userId}
            presenceMap={presenceMap}
            onBack={() => setSidebarOpen(true)}
            onRoomUpdate={fetchRooms}
          />
        ) : (
          <div className="chat-empty">
            <div className="chat-empty-icon">💬</div>
            <p>Select a conversation or start a new chat</p>
            <button className="mobile-back-btn" onClick={() => setSidebarOpen(true)}>
              ← Show conversations
            </button>
          </div>
        )}
      </div>

      {/* Modals */}
      {showNewChat && (
        <NewChatModal
          onClose={() => setShowNewChat(false)}
          onCreated={handleRoomCreated}
        />
      )}
      {showCreateGroup && (
        <CreateGroupModal
          onClose={() => setShowCreateGroup(false)}
          onCreated={handleRoomCreated}
        />
      )}
    </div>
  )
}

export default ChatApp
