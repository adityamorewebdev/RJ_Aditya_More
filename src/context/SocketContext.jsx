import { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { io } from 'socket.io-client'
import { useChatAuth } from './ChatAuthContext.jsx'

const SocketContext = createContext(null)

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useChatAuth()
  const socketRef = useRef(null)
  const [connected, setConnected] = useState(false)
  const [reconnecting, setReconnecting] = useState(false)

  // Listeners registry (event -> Set of callbacks)
  const listenersRef = useRef({})

  useEffect(() => {
    if (!isAuthenticated) {
      if (socketRef.current) {
        socketRef.current.disconnect()
        socketRef.current = null
        setConnected(false)
      }
      return
    }

    const socket = io(API_URL, {
      withCredentials: true,
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: Infinity,
    })

    socketRef.current = socket

    socket.on('connect', () => {
      setConnected(true)
      setReconnecting(false)

      // Re-join all active rooms on reconnect
      const roomSeqs = JSON.parse(sessionStorage.getItem('chat_room_seqs') || '{}')
      Object.keys(roomSeqs).forEach((roomId) => {
        socket.emit('room:join', roomId)  // ← add this
      })

      if (Object.keys(roomSeqs).length > 0) {
        socket.emit('sync', roomSeqs)
      }
    })

    socket.on('disconnect', () => {
      setConnected(false)
    })

    socket.on('reconnect_attempt', () => {
      setReconnecting(true)
    })

    // Forward all known events to registered listeners
    const eventNames = [
      'message:new',
      'message:status',
      'message:edit',
      'message:delete',
      'typing:update',
      'presence:update',
      'notification:new',
      'room:created',
      'room:updated',
      'room:removed',
      'room:member',
    ]
    for (const eventName of eventNames) {
      socket.on(eventName, (data) => {
        const cbs = listenersRef.current[eventName]
        if (cbs) {
          cbs.forEach((cb) => cb(data))
        }
      })
    }

    return () => {
      socket.disconnect()
      socketRef.current = null
      setConnected(false)
    }
  }, [isAuthenticated])

  const on = useCallback((event, cb) => {
    if (!listenersRef.current[event]) {
      listenersRef.current[event] = new Set()
    }
    listenersRef.current[event].add(cb)

    return () => {
      listenersRef.current[event]?.delete(cb)
    }
  }, [])

  const sendMessage = useCallback((data) => {
    return new Promise((resolve, reject) => {
      console.log('socket connected?', socketRef.current?.connected)
      console.log('socket id:', socketRef.current?.id)
      if (!socketRef.current?.connected) {
        return reject(new Error('Not connected'))
      }
      const timeout = setTimeout(() => {
        reject(new Error('ACK timeout'))
      }, 5000)
      console.log('emitting message:send with:', data)

      socketRef.current.emit('message:send', data, (response) => {
        clearTimeout(timeout)
        console.log('ack response:', response)  // ← what does this say?
        if (response.error) {
          reject(new Error(response.error))
        } else {
          resolve(response)
        }
      })
    })
  }, [])

  const editMessage = useCallback((data) => {
    return new Promise((resolve, reject) => {
      if (!socketRef.current?.connected) {
        return reject(new Error('Not connected'))
      }
      const timeout = setTimeout(() => {
        reject(new Error('ACK timeout'))
      }, 5000)
      socketRef.current.emit('message:edit', data, (response) => {
        clearTimeout(timeout)
        if (response.error) {
          reject(new Error(response.error))
        } else {
          resolve(response)
        }
      })
    })
  }, [])

  const deleteMessage = useCallback((data) => {
    return new Promise((resolve, reject) => {
      if (!socketRef.current?.connected) {
        return reject(new Error('Not connected'))
      }
      const timeout = setTimeout(() => {
        reject(new Error('ACK timeout'))
      }, 5000)
      socketRef.current.emit('message:delete', data, (response) => {
        clearTimeout(timeout)
        if (response.error) {
          reject(new Error(response.error))
        } else {
          resolve(response)
        }
      })
    })
  }, [])

  const markRead = useCallback((roomId, sequenceNo) => {
    socketRef.current?.emit('message:read', { roomId, sequenceNo })
  }, [])

  const startTyping = useCallback((roomId) => {
    socketRef.current?.emit('typing:start', { roomId })
  }, [])

  const stopTyping = useCallback((roomId) => {
    socketRef.current?.emit('typing:stop', { roomId })
  }, [])

  const joinRoom = useCallback((roomId) => {
    socketRef.current?.emit('room:join', roomId)
  }, [])

  const value = useMemo(
    () => ({
      socket: socketRef.current,
      connected,
      reconnecting,
      on,
      sendMessage,
      editMessage,
      deleteMessage,
      markRead,
      startTyping,
      stopTyping,
      joinRoom,
    }),
    [connected, reconnecting, on, sendMessage, editMessage, deleteMessage, markRead, startTyping, stopTyping, joinRoom]
  )

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
}

export const useSocket = () => {
  const context = useContext(SocketContext)
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider')
  }
  return context
}
