import { useState, useEffect, useRef, useCallback } from 'react'
import { useSocket } from '../../context/SocketContext.jsx'
import { chatApiGet, chatApiPost } from '../../services/chatApiClient.js'
import ChatHeader from './ChatHeader.jsx'
import MessageBubble from './MessageBubble.jsx'
import MessageInput from './MessageInput.jsx'

const ChatWindow = ({ room, userId, presenceMap, onBack, onRoomUpdate }) => {
  const { on, sendMessage, markRead, joinRoom } = useSocket()
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [hasMore, setHasMore] = useState(true)
  const [typingUsers, setTypingUsers] = useState([])
  const messagesEndRef = useRef(null)
  const messagesContainerRef = useRef(null)
  const topSentinelRef = useRef(null)
  const pendingRef = useRef(new Map()) // clientId -> optimistic message data
  const roomIdRef = useRef(room._id)
  const isBotRoom = room.type === 'bot' || room._id === 'chat-buddy'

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
        // attachments,
        _optimistic: true,
      }

      setMessages((prev) => [...prev, optimistic])
      setTimeout(() => scrollToBottom(), 50)

      let retries = 0
      const maxRetries = 3

      const trySend = async () => {
        try {
          // const ack = await sendMessage({ roomId: room._id, content, clientId, mentions, attachments })
          const ack = await sendMessage({ roomId: room._id, content, clientId, mentions})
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

  return (
    <>
      <ChatHeader
        room={room}
        userId={userId}
        presenceMap={presenceMap}
        typingUsers={typingUsers}
        onBack={onBack}
      />

      <div className="messages-container" ref={messagesContainerRef}>
        {hasMore && (
          <div className="load-more-trigger" ref={topSentinelRef}>
            {loadingMore ? <span className="spinner" /> : null}
          </div>
        )}

        {loading && (
          <div style={{ textAlign: 'center', padding: '40px', color: '#475569' }}>
            <span className="spinner" />
          </div>
        )}

        {messages.map((msg) => {
          const dateLabel = getDateLabel(msg.createdAt)
          const showDate = dateLabel !== lastDate
          lastDate = dateLabel

          return (
            <div key={msg._id || msg.clientId}>
              {showDate && (
                <div className="date-separator">
                  <span>{dateLabel}</span>
                </div>
              )}
              <MessageBubble
                message={msg}
                isMine={
                  (msg.senderId?._id || msg.senderId) === userId
                }
                isGroup={room.type === 'group'}
                onRetry={() => handleRetry(msg)}
              />
            </div>
          )
        })}

        <div ref={messagesEndRef} />
      </div>

      <MessageInput
        roomId={room._id}
        onSend={handleSend}
        // disableTyping={isBotRoom}
        // disableAttachments={isBotRoom}
      />
    </>
  )
}

export default ChatWindow
