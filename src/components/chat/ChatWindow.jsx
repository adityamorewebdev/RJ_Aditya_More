import { useState, useEffect, useRef, useCallback } from 'react'
import { useSocket } from '../../context/SocketContext.jsx'
import { chatApiGet, chatApiPost } from '../../services/chatApiClient.js'
import ChatHeader from './ChatHeader.jsx'
import MessageBubble from './MessageBubble.jsx'
import MessageInput from './MessageInput.jsx'

const ChatWindow = ({ room, userId, presenceMap, onBack, onRoomUpdate }) => {
  const { on, sendMessage, editMessage, deleteMessage, markRead, joinRoom } = useSocket()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [typingUsers, setTypingUsers] = useState([])
  const [contextMenu, setContextMenu] = useState({ open: false, x: 0, y: 0, message: null })
  const [editModal, setEditModal] = useState({ open: false, message: null, text: '', loading: false })
  const [deleteModal, setDeleteModal] = useState({ open: false, message: null, loading: false })
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)
  const topSentinelRef = useRef(null)
  const pendingRef = useRef(new Map()) // clientId -> optimistic message data
  const roomIdRef = useRef(room._id)
  // const isBotRoom = room.type === 'bot' || room._id === 'chat-buddy'

  // Track room changes
  useEffect(() => {
    roomIdRef.current = room._id
  }, [room._id])

  // Initial messages fetch
  useEffect(() => {
    setMessages([])
    setLoading(true)
    setHasMore(true)
    setTypingUsers([])

    // if (isBotRoom) {
    //   setLoading(false)
    //   setHasMore(false)
    //   return
    // }

    joinRoom(room._id)

    chatApiGet(`/api/rooms/${room._id}/messages?limit=30`)
      .then((data) => {
        setMessages(data.messages)
        setHasMore(data.hasMore)

        // Mark as read
        if (data.messages.length > 0) {
          const maxSeq = Math.max(...data.messages.map((m) => m.sequenceNo))
          markRead(room._id, maxSeq)
          // Save for reconnect sync
          const seqs = JSON.parse(sessionStorage.getItem('chat_room_seqs') || '{}')
          seqs[room._id] = maxSeq
          sessionStorage.setItem('chat_room_seqs', JSON.stringify(seqs))
        }
      })
      .catch((err) => console.error('Failed to fetch messages:', err))
      .finally(() => {
        setLoading(false)
        setTimeout(() => scrollToBottom(), 50)
      })
  }, [room._id, joinRoom, markRead])
  // }, [room._id, joinRoom, markRead, isBotRoom])

  // Listen for new messages
  useEffect(() => {
    // if (isBotRoom) return
    const unsub = on('message:new', (msg) => {
      if (msg.roomId !== roomIdRef.current) return

      setMessages((prev) => {
        // Deduplicate by clientId
        if (prev.some((m) => m.clientId === msg.clientId)) return prev
        return [...prev, msg]
      })

      // Auto-scroll and mark read
      setTimeout(() => scrollToBottom(), 50)
      markRead(roomIdRef.current, msg.sequenceNo)

      // Update stored seq
      const seqs = JSON.parse(sessionStorage.getItem('chat_room_seqs') || '{}')
      seqs[roomIdRef.current] = msg.sequenceNo
      sessionStorage.setItem('chat_room_seqs', JSON.stringify(seqs))
    })
    return unsub
    // }, [on, markRead, isBotRoom])
  }, [on, markRead])

  // Listen for message status updates
  useEffect(() => {
    // if (isBotRoom) return
    const unsub = on('message:status', (data) => {
      if (data.roomId !== roomIdRef.current) return

      setMessages((prev) =>
        prev.map((m) => {
          if (data.messageId && m._id === data.messageId) {
            return { ...m, status: data.status }
          }
          // Batch update for read receipts
          if (data.upToSeq && m.sequenceNo <= data.upToSeq && m.senderId?._id === userId) {
            return { ...m, status: data.status }
          }
          return m
        })
      )
    })
    return unsub
  }, [on, userId])
  // }, [on, userId, isBotRoom])

  // Listen for message edits
  useEffect(() => {
    const unsub = on('message:edit', (data) => {
      if (data.roomId !== roomIdRef.current) return
      setMessages((prev) =>
        prev.map((m) =>
          m._id === data.messageId ? { ...m, content: data.content, editedAt: data.editedAt } : m
        )
      )
    })
    return unsub
  }, [on])

  // Listen for message deletions (for everyone)
  useEffect(() => {
    const unsub = on('message:delete', (data) => {
      if (data.roomId !== roomIdRef.current) return
      if (data.mode === 'all') {
        setMessages((prev) => prev.filter((m) => m._id !== data.messageId))
      }
    })
    return unsub
  }, [on])

  // Listen for group member join/leave events
  useEffect(() => {
    const unsub = on('room:member', (data) => {
      if (!data || data.roomId !== roomIdRef.current) return
      const name = data.username || 'Someone'
      const content =
        data.action === 'joined'
          ? `${name} joined`
          : data.action === 'left'
            ? `${name} left`
            : `${name} updated`
      const sysMsg = {
        _id: `system-${Date.now()}-${Math.random()}`,
        _system: true,
        content,
        createdAt: new Date().toISOString(),
      }
      setMessages((prev) => [...prev, sysMsg])
      setTimeout(() => scrollToBottom(), 50)
    })
    return unsub
  }, [on])

  // Close context menu on outside click/escape/scroll
  useEffect(() => {
    if (!contextMenu.open) return

    const handleClick = () => closeContextMenu()
    const handleKey = (e) => {
      if (e.key === 'Escape') closeContextMenu()
    }
    const handleScroll = () => closeContextMenu()

    window.addEventListener('click', handleClick)
    window.addEventListener('contextmenu', handleClick)
    window.addEventListener('keydown', handleKey)
    messagesContainerRef.current?.addEventListener('scroll', handleScroll)

    return () => {
      window.removeEventListener('click', handleClick)
      window.removeEventListener('contextmenu', handleClick)
      window.removeEventListener('keydown', handleKey)
      messagesContainerRef.current?.removeEventListener('scroll', handleScroll)
    }
  }, [contextMenu.open])

  // Listen for typing updates
  useEffect(() => {
    // if (isBotRoom) return
    const unsub = on('typing:update', (data) => {
      if (data.roomId !== roomIdRef.current) return
      const normalizeId = (value) => {
        if (!value) return null
        if (typeof value === 'object') {
          return (value._id || value.id || value.userId || value.user)?.toString?.() || null
        }
        return value.toString()
      }

      if (Array.isArray(data.typingUsers)) {
        const next = data.typingUsers
          .map(normalizeId)
          .filter((id) => id && id !== userId)
        setTypingUsers(next)
        return
      }

      const singleId = normalizeId(data.userId)
      if (!singleId || singleId === userId) return

      const isTyping =
        data.isTyping ??
        data.typing ??
        (data.status ? data.status === 'start' : undefined)

      setTypingUsers((prev) => {
        const next = new Set(prev)
        if (isTyping === false) {
          next.delete(singleId)
        } else {
          next.add(singleId)
        }
        return Array.from(next)
      })
    })
    return unsub
  }, [on, userId])
  // }, [on, userId, isBotRoom])

  // IntersectionObserver for loading more messages
  useEffect(() => {
    // if (isBotRoom) return
    const sentinel = topSentinelRef.current
    if (!sentinel || !hasMore || loadingMore) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && hasMore && !loadingMore && messages.length > 0) {
          loadOlderMessages()
        }
      },
      { threshold: 0.1 }
    )

    observer.observe(sentinel)
    return () => observer.disconnect()
  }, [hasMore, loadingMore, messages.length])
  // }, [hasMore, loadingMore, messages.length, isBotRoom])
  const loadOlderMessages = async () => {
    // if (isBotRoom) return
    if (loadingMore || !hasMore || messages.length === 0) return
    setLoadingMore(true)

    const container = messagesContainerRef.current
    const prevScrollHeight = container?.scrollHeight || 0

    try {
      const oldestSeq = messages[0]?.sequenceNo
      const data = await chatApiGet(
        `/api/rooms/${roomIdRef.current}/messages?before=${oldestSeq}&limit=30`
      )
      setMessages((prev) => [...data.messages, ...prev])
      setHasMore(data.hasMore)

      // Preserve scroll position
      requestAnimationFrame(() => {
        if (container) {
          container.scrollTop = container.scrollHeight - prevScrollHeight
        }
      })
    } catch (err) {
      console.error('Failed to load more messages:', err)
    } finally {
      setLoadingMore(false)
    }
  }

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  const isWithinEditWindow = (msg) => {
    if (!msg?.createdAt) return false
    const createdAt = new Date(msg.createdAt).getTime()
    return Date.now() - createdAt <= 5 * 60 * 1000
  }

  const openContextMenu = (event, msg) => {
    if (!msg || msg._optimistic) return
    event.preventDefault()
    setContextMenu({ open: true, x: event.clientX, y: event.clientY, message: msg })
  }

  const closeContextMenu = () => {
    setContextMenu({ open: false, x: 0, y: 0, message: null })
  }

  const openEditModal = (msg) => {
    if (!msg) return
    if (!isWithinEditWindow(msg)) return
    setEditModal({ open: true, message: msg, text: msg.content || '', loading: false })
    closeContextMenu()
  }

  const openDeleteModal = (msg) => {
    if (!msg) return
    setDeleteModal({ open: true, message: msg, loading: false })
    closeContextMenu()
  }

  // Send message with optimistic UI
  const handleSend = useCallback(
    async (content, mentions, attachments = []) => {
      // if (isBotRoom) {
      //   if (attachments.length > 0) {
      //     const botMsg = {
      //       _id: `bot-${crypto.randomUUID()}`,
      //       roomId: room._id,
      //       senderId: { _id: 'chat-buddy', username: 'chat-buddy' },
      //       content: 'chat-buddy supports text only for now.',
      //       createdAt: new Date().toISOString(),
      //       sequenceNo: Infinity,
      //     }
      //     setMessages((prev) => [...prev, botMsg])
      //     setTimeout(() => scrollToBottom(), 50)
      //     return
      //   }

      //   const userClientId = crypto.randomUUID()
      //   const userMsg = {
      //     _id: `bot-user-${userClientId}`,
      //     clientId: userClientId,
      //     roomId: room._id,
      //     senderId: { _id: userId, username: 'You' },
      //     content,
      //     status: 'sent',
      //     createdAt: new Date().toISOString(),
      //     sequenceNo: Infinity,
      //   }

      //   setMessages((prev) => [...prev, userMsg])
      //   setTimeout(() => scrollToBottom(), 50)

      //   const history = [...messages, userMsg].map((m) => ({
      //     role: (m.senderId?._id || m.senderId) === userId ? 'user' : 'assistant',
      //     content: m.content,
      //   }))

      //   try {
      //     const data = await chatApiPost('/api/chatbot', { messages: history })
      //     const botMsg = {
      //       _id: `bot-${crypto.randomUUID()}`,
      //       roomId: room._id,
      //       senderId: { _id: 'chat-buddy', username: 'chat-buddy' },
      //       content: data.reply || '...',
      //       createdAt: new Date().toISOString(),
      //       sequenceNo: Infinity,
      //     }
      //     setMessages((prev) => [...prev, botMsg])
      //     setTimeout(() => scrollToBottom(), 50)
      //   } catch (err) {
      //     const botMsg = {
      //       _id: `bot-${crypto.randomUUID()}`,
      //       roomId: room._id,
      //       senderId: { _id: 'chat-buddy', username: 'chat-buddy' },
      //       content: 'Sorry, chat-buddy is not responding right now.',
      //       createdAt: new Date().toISOString(),
      //       sequenceNo: Infinity,
      //     }
      //     setMessages((prev) => [...prev, botMsg])
      //     setTimeout(() => scrollToBottom(), 50)
      //   }
      //   return
      // }

      const clientId = crypto.randomUUID()

      // Optimistic message
      const optimistic = {
        _id: `pending-${clientId}`,
        clientId,
        roomId: room._id,
        senderId: { _id: userId, username: 'You' },
        content,
        status: 'pending',
        createdAt: new Date().toISOString(),
        sequenceNo: Infinity, // sort to end
        mentions,
        attachments,
        _optimistic: true,
      }

      setMessages((prev) => [...prev, optimistic])
      setTimeout(() => scrollToBottom(), 50)

      let retries = 0
      const maxRetries = 3

      const trySend = async () => {
        try {
          const ack = await sendMessage({ roomId: room._id, content, clientId, mentions, attachments })
          // Reconcile: replace optimistic with real data
          setMessages((prev) =>
            prev.map((m) =>
              m.clientId === clientId
                ? { ...m, _id: ack.messageId, sequenceNo: ack.sequenceNo, status: 'sent', _optimistic: false }
                : m
            )
          )

          // Update stored seq
          const seqs = JSON.parse(sessionStorage.getItem('chat_room_seqs') || '{}')
          seqs[room._id] = Math.max(seqs[room._id] || 0, ack.sequenceNo)
          sessionStorage.setItem('chat_room_seqs', JSON.stringify(seqs))

          onRoomUpdate?.()
        } catch (err) {
          retries++
          if (retries < maxRetries) {
            // Auto retry with jitter
            const jitter = Math.random() * 1000
            await new Promise((r) => setTimeout(r, 1000 * retries + jitter))
            return trySend()
          }
          // Mark as failed
          setMessages((prev) =>
            prev.map((m) =>
              m.clientId === clientId ? { ...m, status: 'failed', _optimistic: true } : m
            )
          )
        }
      }

      trySend()
    },
    [room._id, userId, sendMessage, onRoomUpdate, messages]
    // [room._id, userId, sendMessage, onRoomUpdate, isBotRoom, messages]
  )

  // Retry failed message
  const handleRetry = useCallback(
    (msg) => {
      // Remove failed message and resend
      setMessages((prev) => prev.filter((m) => m.clientId !== msg.clientId))
      handleSend(msg.content, msg.mentions, msg.attachments || [])
    },
    [handleSend]
  )

  const handleConfirmEdit = async () => {
    const msg = editModal.message
    if (!msg) return
    const trimmed = editModal.text.trim()
    if (!trimmed) return

    setEditModal((prev) => ({ ...prev, loading: true }))
    try {
      await editMessage({ roomId: room._id, messageId: msg._id, content: trimmed })
      setMessages((prev) =>
        prev.map((m) =>
          m._id === msg._id ? { ...m, content: trimmed, editedAt: new Date().toISOString() } : m
        )
      )
      setEditModal({ open: false, message: null, text: '', loading: false })
    } catch (err) {
      console.error('Failed to edit message:', err)
      setEditModal((prev) => ({ ...prev, loading: false }))
    }
  }

  const handleConfirmDelete = async (mode) => {
    const msg = deleteModal.message
    if (!msg) return
    setDeleteModal((prev) => ({ ...prev, loading: true }))
    try {
      await deleteMessage({ roomId: room._id, messageId: msg._id, mode })
      setMessages((prev) => prev.filter((m) => m._id !== msg._id))
      setDeleteModal({ open: false, message: null, loading: false })
    } catch (err) {
      console.error('Failed to delete message:', err)
      setDeleteModal((prev) => ({ ...prev, loading: false }))
    }
  }

  // Group messages by date
  const getDateLabel = (dateStr) => {
    const d = new Date(dateStr)
    const now = new Date()
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
    const msgDate = new Date(d.getFullYear(), d.getMonth(), d.getDate())

    if (msgDate.getTime() === today.getTime()) return 'Today'
    if (today - msgDate === 86400000) return 'Yesterday'
    return d.toLocaleDateString([], { weekday: 'long', month: 'long', day: 'numeric' })
  }

  let lastDate = ''

  const handleClearChat = useCallback(async () => {
    try {
      const data = await chatApiPost(`/api/rooms/${room._id}/clear`)
      setMessages([])
      setHasMore(false)
      setTypingUsers([])

      const clearedSeq = data?.clearedUpToSeq ?? 0
      const seqs = JSON.parse(sessionStorage.getItem('chat_room_seqs') || '{}')
      seqs[room._id] = clearedSeq
      sessionStorage.setItem('chat_room_seqs', JSON.stringify(seqs))

      onRoomUpdate?.()
    } catch (err) {
      console.error('Failed to clear chat:', err)
    }
  }, [room._id, onRoomUpdate])

  return (
    <div className="flex flex-col h-full bg-[#313338] w-full min-w-0">
      <ChatHeader
        room={room}
        userId={userId}
        presenceMap={presenceMap}
        typingUsers={typingUsers}
        onBack={onBack}
        onClearChat={handleClearChat}
        canClearChat={room.type !== 'bot' && room._id !== 'chat-buddy'}
      />

      <div
        className="flex-1 overflow-y-auto w-full scrollbar-thin scrollbar-thumb-[#1A1B1E] scrollbar-track-transparent"
        ref={messagesContainerRef}
      >
        <div className="min-h-full flex flex-col justify-end">
          {hasMore && (
            <div className="flex justify-center items-center py-4 text-[#949BA4]" ref={topSentinelRef}>
              {loadingMore ? (
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
              ) : null}
            </div>
          )}

          {loading && (
            <div className="flex justify-center items-center py-10 w-full min-h-[50vh]">
              <div className="w-8 h-8 border-[3px] border-[#5865F2] border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {/* Welcome Message for Group chat */}
          {!loading && !hasMore && messages.length > 0 && (
            <div className="px-4 py-8 max-w-2xl mt-auto">
              {room.type === 'group' ? (
                <div className="w-16 h-16 rounded-[24px] bg-[#5865F2] flex items-center justify-center text-white text-3xl font-bold mb-4">
                  #
                </div>
              ) :
              // Welcome message for DM 
              (
                <div className="w-16 h-16 rounded-full bg-indigo-500 flex items-center justify-center text-white text-3xl font-bold mb-4">
                  @
                </div>
              )}
              <h1 className="text-[#F2F3F5] text-[32px] font-bold mb-2 tracking-tight">
                Welcome to {room.type === 'group' ? room.name : room.dmUser?.username || 'the beginning'}!
              </h1>
              <p className="text-[#949BA4] text-[16px]">
                {room.type === 'group'
                  ? 'This is the start of the ' + room.name + ' group.'
                  : 'This is the beginning of your direct message history with @' + (room.dmUser?.username || 'user') + '.'}
              </p>
              <div className="w-full h-px bg-[#3F4147] mt-8 mb-4"></div>
            </div>
          )}

          {messages.map((msg, index) => {
            if (msg._system) {
              return (
                <div key={msg._id || msg.clientId} className="w-full">
                  <div className="flex items-center justify-center my-3 px-4">
                    <span className="text-[12px] text-[#949BA4] bg-[#2B2D31] px-3 py-1 rounded-full">
                      {msg.content}
                    </span>
                  </div>
                </div>
              )
            }
            const dateLabel = getDateLabel(msg.createdAt)
            const showDate = dateLabel !== lastDate
            lastDate = dateLabel

            // Should show full bubble if it's the first message of the day, 
            // the first message in the list, 
            // or the previous message was from a different sender,
            // or if it's been more than 5 minutes since the last message
            const prevMsg = messages[index - 1]
            const isDifferentSender = !prevMsg ||
              (msg.senderId?._id || msg.senderId) !== (prevMsg.senderId?._id || prevMsg.senderId)
            const isLate = prevMsg && (new Date(msg.createdAt) - new Date(prevMsg.createdAt) > 5 * 60 * 1000)
            const needFullHeader = showDate || isDifferentSender || isLate
            const isMineMessage = (msg.senderId?._id || msg.senderId) === userId
            const withinEditWindow = isWithinEditWindow(msg)
            const canEdit = isMineMessage && withinEditWindow && !msg._optimistic && (msg.content || '').trim().length > 0
            const canDeleteForAll = isMineMessage && withinEditWindow && !msg._optimistic
            const canDeleteForMe = !msg._optimistic

            // Actually I'll let MessageBubble handle it for now, and keep it straightforward
            return (
              <div key={msg._id || msg.clientId} className="w-full">
                {showDate && (
                  <div className="flex items-center justify-center my-4 group pointer-events-none px-4">
                    <div className="h-px bg-[#3F4147] group-hover:bg-[#4E5058] flex-1 transition-colors"></div>
                    <span className="px-2 text-[12px] font-semibold text-[#949BA4] group-hover:text-[#B5BAC1] transition-colors bg-[#313338] pointer-events-auto cursor-default">
                      {dateLabel}
                    </span>
                    <div className="h-px bg-[#3F4147] group-hover:bg-[#4E5058] flex-1 transition-colors"></div>
                  </div>
                )}
                <MessageBubble
                  message={msg}
                  isMine={isMineMessage}
                  isGroup={room.type === 'group'}
                  onRetry={() => handleRetry(msg)}
                  showFullHeader={true} // In more advanced implementation, pass needFullHeader
                  room={room}
                  onEdit={openEditModal}
                  onDelete={openDeleteModal}
                  onContextMenu={openContextMenu}
                  canEdit={canEdit}
                  canDeleteForMe={canDeleteForMe}
                  canDeleteForAll={canDeleteForAll}
                />
              </div>
            )
          })}

          <div ref={messagesEndRef} className="h-4" />
        </div>
      </div>

      <MessageInput
        roomId={room._id}
        onSend={handleSend}
      />

      {/* Custom Context Menu */}
      {contextMenu.open && contextMenu.message && (
        <div
          className="fixed z-50 min-w-[180px] bg-[#1E1F22] border border-[#2B2D31] rounded-md shadow-lg py-2 text-[#DBDEE1] text-[13px]"
          style={{ top: contextMenu.y, left: contextMenu.x }}
          onClick={(e) => e.stopPropagation()}
        >
          <button
            className={`w-full text-left px-3 py-2 hover:bg-[#2B2D31] ${(!contextMenu.message || !isWithinEditWindow(contextMenu.message) || (contextMenu.message.senderId?._id || contextMenu.message.senderId) !== userId || !(contextMenu.message.content || '').trim()) ? 'opacity-40 cursor-not-allowed' : ''}`}
            onClick={() => {
              const isMine = (contextMenu.message.senderId?._id || contextMenu.message.senderId) === userId
              if (!isMine || !isWithinEditWindow(contextMenu.message) || !(contextMenu.message.content || '').trim()) return
              openEditModal(contextMenu.message)
            }}
          >
            Edit message
          </button>
          <button
            className="w-full text-left px-3 py-2 hover:bg-[#2B2D31]"
            onClick={() => openDeleteModal(contextMenu.message)}
          >
            Delete
          </button>
        </div>
      )}

      {/* Edit Modal */}
      {editModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-md bg-[#2B2D31] border border-[#1E1F22] rounded-lg shadow-xl p-5">
            <h3 className="text-[#F2F3F5] text-[16px] font-semibold mb-3">Edit message</h3>
            <textarea
              className="w-full min-h-[120px] bg-[#1E1F22] border border-[#3F4147] rounded-md p-3 text-[#DBDEE1] text-[14px] focus:outline-none focus:border-[#5865F2]"
              value={editModal.text}
              onChange={(e) => setEditModal((prev) => ({ ...prev, text: e.target.value }))}
            />
            <div className="flex justify-end gap-2 mt-4">
              <button
                className="px-4 py-2 rounded-md text-[#DBDEE1] hover:bg-[#3F4147]"
                onClick={() => setEditModal({ open: false, message: null, text: '', loading: false })}
                disabled={editModal.loading}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded-md bg-[#5865F2] text-white hover:bg-[#4752C4] disabled:opacity-60"
                onClick={handleConfirmEdit}
                disabled={editModal.loading || !editModal.text.trim()}
              >
                {editModal.loading ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModal.open && deleteModal.message && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-md bg-[#2B2D31] border border-[#1E1F22] rounded-lg shadow-xl p-5">
            <h3 className="text-[#F2F3F5] text-[16px] font-semibold mb-2">Delete message</h3>
            <p className="text-[#B5BAC1] text-[13px] mb-4">
              Choose how you want to delete this message.
            </p>
            <div className="flex flex-col gap-2">
              <button
                className={`w-full px-4 py-2 rounded-md text-left bg-[#1E1F22] hover:bg-[#2B2D31] text-[#DBDEE1] disabled:opacity-50`}
                onClick={() => handleConfirmDelete('me')}
                disabled={deleteModal.loading}
              >
                Delete for me
              </button>
              {(deleteModal.message.senderId?._id || deleteModal.message.senderId) === userId && (
                <button
                  className="w-full px-4 py-2 rounded-md text-left bg-[#3A1F22] hover:bg-[#4A2327] text-[#F2A3A5] disabled:opacity-50"
                  onClick={() => handleConfirmDelete('all')}
                  disabled={deleteModal.loading || !isWithinEditWindow(deleteModal.message)}
                >
                  Delete for everyone
                  {!isWithinEditWindow(deleteModal.message) && (
                    <span className="text-[11px] text-[#C9CDD3] ml-2">
                      (5 minute window)
                    </span>
                  )}
                </button>
              )}
            </div>
            <div className="flex justify-end mt-4">
              <button
                className="px-4 py-2 rounded-md text-[#DBDEE1] hover:bg-[#3F4147]"
                onClick={() => setDeleteModal({ open: false, message: null, loading: false })}
                disabled={deleteModal.loading}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ChatWindow
