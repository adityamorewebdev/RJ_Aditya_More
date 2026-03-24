import { useState, useRef, useCallback, useEffect } from 'react'
import { useSocket } from '../../context/SocketContext.jsx'

const MessageInput = ({ roomId, onSend }) => {
  const { startTyping, stopTyping } = useSocket()
  const [text, setText] = useState('')
  const typingTimeoutRef = useRef(null)
  const isTypingRef = useRef(false)
  const textareaRef = useRef(null)

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'
    }
  }, [text])

  const handleTyping = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true
      startTyping(roomId)
    }

    // Clear previous timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current)
    }

    // Stop typing after a few seconds of silence
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false
      stopTyping(roomId)
    }, 3000)
  }, [roomId, startTyping, stopTyping])

  const handleSend = useCallback(() => {
    const trimmed = text.trim()
    if (!trimmed) return

    // Parse @mentions
    const mentionRegex = /@(\w+)/g
    const mentions = []
    let match
    while ((match = mentionRegex.exec(trimmed)) !== null) {
      mentions.push(match[1])
    }

    // Stop typing on send
    if (isTypingRef.current) {
      isTypingRef.current = false
      stopTyping(roomId)
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current)
      }
    }

    onSend(trimmed, mentions)
    setText('')
  }, [text, roomId, onSend, stopTyping])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChange = (e) => {
    setText(e.target.value)
    // Debounce typing indicator — we call handleTyping per keystroke,
    // the timeout inside handles the 300ms debounce equivalent
    handleTyping()
  }

  return (
    <div className="message-input-container">
      <div className="message-input-form">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Type a message..."
          rows={1}
        />
        <button
          className="send-btn"
          onClick={handleSend}
          disabled={!text.trim()}
          title="Send"
        >
          ➤
        </button>
      </div>
    </div>
  )
}

export default MessageInput
