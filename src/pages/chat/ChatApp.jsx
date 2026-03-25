import { useState, useEffect, useCallback } from 'react'
import { Routes, Route, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useChatAuth } from '../../context/ChatAuthContext.jsx'
import { useSocket } from '../../context/SocketContext.jsx'
import { chatApiGet } from '../../services/chatApiClient.js'
import ConversationList from '../../components/chat/ConversationList.jsx'
import ChatWindow from '../../components/chat/ChatWindow.jsx'
import NewChatModal from '../../components/chat/NewChatModal.jsx'
import CreateGroupModal from '../../components/chat/CreateGroupModal.jsx'
import GroupInfoPage from '../../components/chat/GroupInfoPage.jsx'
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
  const location = useLocation()
  const navigate = useNavigate()
  const { id: projectId } = useParams()

  // Fetch rooms
  const fetchRooms = useCallback(async () => {
    try {
      const data = await chatApiGet('/api/rooms')
      setRooms(data.rooms || [])
    } catch (err) {
      console.error('Failed to fetch rooms:', err)
    }
  }, [])

  useEffect(() => {
    fetchRooms()
  }, [fetchRooms])

  useEffect(() => {
    document.body.classList.add('chat-layout')
    return () => document.body.classList.remove('chat-layout')
  }, [])

  // Listen for presence updates
  useEffect(() => {
    const unsub = on('presence:update', (data) => {
      const id = typeof data.userId === 'object' ? data.userId.toString() : String(data.userId)
      setPresenceMap((prev) => ({
        ...prev,
        [id]: { status: data.status, lastSeen: data.lastSeen },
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
                content: msg.content || '',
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
    const unsubCreated = on('room:created', () => {
      // Refetch rooms to get full enriched data (with dmUser info, unread counts)
      fetchRooms()
    })
    const unsubUpdated = on('room:updated', () => {
      fetchRooms()
    })
    const unsubRemoved = on('room:removed', (data) => {
      if (!data?.roomId) return
      setRooms((prev) => prev.filter((r) => r._id !== data.roomId))
      if (activeRoom?._id === data.roomId) {
        setActiveRoom(null)
      }
    })
    return () => {
      unsubCreated?.()
      unsubUpdated?.()
      unsubRemoved?.()
    }
  }, [on, fetchRooms, activeRoom])

  const handleSelectRoom = (room) => {
    setActiveRoom(room)
    if (location.pathname.includes('/info')) {
      navigate(`/project/${projectId}/chat`)
    }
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
    if (location.pathname.includes('/info')) {
      navigate(`/project/${projectId}/chat`)
    }
  }

  useEffect(() => {
    const match = location.pathname.match(/\/chat\/([^/]+)(?:\/info)?$/)
    if (!match) return
    const roomId = match[1]
    const found = rooms.find((r) => r._id === roomId)
    if (found && (!activeRoom || activeRoom._id !== found._id)) {
      setActiveRoom(found)
    }
  }, [location.pathname, rooms, activeRoom])

  useEffect(() => {
    const targetId = location.state?.openRoomId
    if (!targetId) return
    const found = rooms.find((r) => r._id === targetId)
    if (found) {
      setActiveRoom(found)
      navigate(`/project/${projectId}/chat`, { replace: true, state: {} })
    }
  }, [location.state, rooms, navigate, projectId])

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#1E1F22] text-[#DBDEE1] font-sans">
      {/* Connection banners */}
      {reconnecting && (
        <div className="absolute top-0 w-full z-50 bg-yellow-600/90 text-white text-center text-sm py-1 shadow-md">
          Reconnecting...
        </div>
      )}
      {!connected && !reconnecting && (
        <div className="absolute top-0 w-full z-50 bg-red-600/90 text-white text-center text-sm py-1 shadow-md">
          Disconnected - trying to reconnect...
        </div>
      )}

      {/* 1. Server Sidebar */}
      <div className="w-[72px] bg-[#1E1F22] flex flex-col items-center py-3 gap-2 shrink-0 z-20">
        <div className="w-12 h-12 rounded-[24px] hover:rounded-[16px] bg-[#313338] text-white flex items-center justify-center cursor-pointer transition-all duration-200 hover:bg-[#5865F2]">
          <span className="text-xl font-bold">D</span>
        </div>
        <div className="w-8 h-[2px] bg-[#35363C] rounded my-1" />
      </div>

      {/* 2. Channel/DM Sidebar */}
      <div
        className={`flex flex-col w-[240px] shrink-0 bg-[#2B2D31] transition-transform duration-200 z-10 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full absolute h-full md:relative md:translate-x-0'
        }`}
      >
        <div className="h-12 border-b border-[#1E1F22]/60 flex items-center justify-between px-4 shadow-sm shrink-0 bg-[#2B2D31] hover:bg-[#35373C] transition-colors text-white font-medium shadow-[0_1px_2px_rgba(0,0,0,0.2)]">
          <h3>Direct Messages</h3>
          <div className="flex gap-3 items-center">
            <button 
              onClick={() => setShowNewChat(true)} 
              title="Start a new Direct Message"
              className="text-[#B5BAC1] hover:text-[#DBDEE1] text-[18px] font-bold leading-none"
            >
              +
            </button>
            <button 
              onClick={() => setShowCreateGroup(true)} 
              title="Create a New Group"
              className="text-[#B5BAC1] hover:text-[#DBDEE1]"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="8.5" cy="7" r="4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M20 8v6M23 11h-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto w-full scrollbar-thin scrollbar-thumb-[#1A1B1E] scrollbar-track-transparent">
          <ConversationList
            rooms={rooms}
            activeRoom={activeRoom}
            presenceMap={presenceMap}
            onSelect={handleSelectRoom}
            userId={userId}
            onOpenSearch={() => setShowNewChat(true)}
          />
        </div>

        {/* User profile section at bottom */}
        <div className="h-[52px] bg-[#232428] shrink-0 px-2 flex items-center justify-between">
          <div className="flex items-center gap-2 hover:bg-[#3F4147] rounded p-1 cursor-pointer transition-colors max-w-[70%]">
            <div className="w-8 h-8 rounded-full bg-indigo-500 text-white flex items-center justify-center shrink-0 text-sm font-semibold relative">
              {user?.username?.[0]?.toUpperCase() || '?'}
              <div className="absolute bottom-[-2px] right-[-2px] w-3.5 h-3.5 bg-[#232428] rounded-full flex items-center justify-center">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />
              </div>
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[14px] text-white font-semibold truncate leading-tight">
                {user?.username}
              </span>
              <span className="text-[12px] text-[#949BA4] truncate leading-tight">
                {user?.email}
              </span>
            </div>
          </div>
          <div className="flex items-center">
            <button
              onClick={logout}
              className="w-8 h-8 flex items-center justify-center text-[#B5BAC1] hover:text-[#DBDEE1] hover:bg-[#3F4147] rounded cursor-pointer transition-colors"
              title="Log Out"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M17 16L21 12M21 12L17 8M21 12L9 12M13 16V17C13 18.6569 11.6569 20 10 20H6C4.34315 20 3 18.6569 3 17V7C3 5.34315 4.34315 4 6 4H10C11.6569 4 13 5.34315 13 7V8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Main Chat Area */}
      <div className="flex-1 flex flex-col bg-[#313338] min-w-0 relative h-full">
        <Routes>
          <Route
            index
            element={
              activeRoom ? (
                <ChatWindow
                  room={activeRoom}
                  userId={userId}
                  presenceMap={presenceMap}
                  onBack={() => setSidebarOpen(true)}
                  onRoomUpdate={fetchRooms}
                />
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-[#313338]">
                  <div className="mb-4">
                    <svg width="120" height="120" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 13.4876 3.36093 14.891 4 16.1272L3 21L7.8728 20C9.10904 20.6391 10.5124 21 12 21Z" stroke="#4E5058" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M8 12H8.01M12 12H12.01M16 12H16.01" stroke="#4E5058" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  </div>
                  <h2 className="text-[#F2F3F5] text-xl font-semibold mb-2">No Chat Selected</h2>
                  <p className="text-[#949BA4] text-[15px] max-w-md">
                    Select a conversation from the sidebar or start a new direct message to start chatting.
                  </p>
                  <button
                    className="md:hidden mt-6 px-4 py-2 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded font-medium transition-colors"
                    onClick={() => setSidebarOpen(true)}
                  >
                    Open Conversations
                  </button>
                </div>
              )
            }
          />
          <Route path=":roomId/info" element={<GroupInfoPage userId={userId} />} />
        </Routes>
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
      
      {/* Mobile overlay */}
      {sidebarOpen && activeRoom && (
        <div
          className="md:hidden absolute inset-0 bg-black/50 z-[5]"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  )
}

export default ChatApp

