import { useState, useRef, useCallback, useEffect } from 'react'
import EmojiPicker from 'emoji-picker-react'
import { useSocket } from '../../context/SocketContext.jsx'
import { chatApiUpload } from '../../services/chatApiClient.js'

const MessageInput = ({ roomId, onSend, disableTyping, disableAttachments }) => {
  const { startTyping, stopTyping } = useSocket()
  const [text, setText] = useState('')
  const [showEmojis, setShowEmojis] = useState(false)
  const [attachments, setAttachments] = useState([])
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const typingTimeoutRef = useRef(null)
  const isTypingRef = useRef(false)
  const textareaRef = useRef(null)
  const emojiPickerRef = useRef(null)
  const fileInputRef = useRef(null)

  const MAX_FILE_SIZE = 1024 * 1024 * 1024 // 1GB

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
    if (!trimmed && attachments.length === 0) return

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

    onSend(trimmed, mentions, attachments)
    setText('')
    setAttachments([])
    setUploadError('')
  }, [text, roomId, onSend, stopTyping, attachments])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleChange = (e) => {
    setText(e.target.value)
    // Debounce typing indicator - we call handleTyping per keystroke,
    // the timeout inside handles the 300ms debounce equivalent
    if (!disableTyping) {
      handleTyping()
    }
  }

  const handlePickFiles = () => {
    if (disableAttachments) return
    fileInputRef.current?.click()
  }

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || [])
    if (files.length === 0) return
    setUploadError('')

    const oversize = files.find((f) => f.size > MAX_FILE_SIZE)
    if (oversize) {
      setUploadError('Files larger than 1GB are not supported.')
      e.target.value = ''
      return
    }

    setUploading(true)
    try {
      const uploaded = []
      for (const file of files) {
        const form = new FormData()
        form.append('file', file)
        const data = await chatApiUpload('/api/uploads', form)
        if (data?.attachment) {
          uploaded.push(data.attachment)
        }
      }
      setAttachments((prev) => [...prev, ...uploaded])
    } catch (err) {
      setUploadError(err.message || 'Upload failed.')
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const removeAttachment = (index) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index))
  }

  return (
    <div className="message-input-container">
      <div className="message-input-form">
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={handleFilesSelected}
          multiple
          accept="image/*,video/*,audio/*"
        />
        <button
          type="button"
          className="emoji-btn"
          onClick={handlePickFiles}
          title="Attach"
          disabled={uploading || disableAttachments}
        >
          +
        </button>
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
          disabled={uploading || (!text.trim() && attachments.length === 0)}
          title="Send"
        >
          ➤
        </button>
      </div>
      {uploadError && <div className="attachment-error">{uploadError}</div>}
      {attachments.length > 0 && (
        <div className="attachment-list">
          {attachments.map((att, i) => (
            <div key={`${att.publicId || att.url}-${i}`} className="attachment-chip">
              <span className="attachment-name">{att.originalName || 'Attachment'}</span>
              <button type="button" onClick={() => removeAttachment(i)}>x</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default MessageInput
