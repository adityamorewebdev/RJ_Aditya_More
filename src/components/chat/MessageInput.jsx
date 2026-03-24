import { useState, useRef, useCallback, useEffect } from 'react'
import EmojiPicker from 'emoji-picker-react'
import { useSocket } from '../../context/SocketContext.jsx'

const MessageInput = ({ roomId, onSend, disableTyping }) => {
  const { startTyping, stopTyping } = useSocket()
  const [text, setText] = useState('')
  const [showEmojis, setShowEmojis] = useState(false)
  const typingTimeoutRef = useRef(null)
  const isTypingRef = useRef(false)
  const textareaRef = useRef(null)
  const emojiPickerRef = useRef(null)

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current
    if (ta) {
      ta.style.height = 'auto'
      ta.style.height = Math.min(ta.scrollHeight, 120) + 'px'
    }
  }, [text])

  useEffect(() => {
    if (!showEmojis) return
    const handleClickOutside = (e) => {
      if (emojiPickerRef.current && !emojiPickerRef.current.contains(e.target)) {
        setShowEmojis(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [showEmojis])

  const handleTyping = useCallback(() => {
    if (disableTyping) return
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

  const insertEmoji = (emoji) => {
    const ta = textareaRef.current
    if (!ta) return
    const start = ta.selectionStart ?? text.length
    const end = ta.selectionEnd ?? text.length
    const next = text.slice(0, start) + emoji + text.slice(end)
    setText(next)
    requestAnimationFrame(() => {
      ta.focus()
      const cursor = start + emoji.length
      ta.setSelectionRange(cursor, cursor)
    })
    setShowEmojis(false)
    handleTyping()
  }

  const handleEmojiClick = (emojiData) => {
    if (!emojiData?.emoji) return
    insertEmoji(emojiData.emoji)
  }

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
    if (!disableTyping && isTypingRef.current) {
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
    if (!disableTyping) {
      handleTyping()
    }
  }

  return (
    <div className="message-input-container">
      <div className="message-input-form">
        <div className="emoji-picker" ref={emojiPickerRef}>
          <button
            type="button"
            className="emoji-btn"
            onClick={() => setShowEmojis((v) => !v)}
            title="Emoji"
          >
            🙂
          </button>
          {showEmojis && (
            <div className="emoji-popover">
              <EmojiPicker
                onEmojiClick={handleEmojiClick}
                theme="dark"
                height={360}
                width={320}
                lazyLoadEmojis
              />
            </div>
          )}
        </div>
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
