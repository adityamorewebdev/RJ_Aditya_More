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

        // Log the raw response before any parsing
        const data = await chatApiUpload('/api/uploads', form)
        console.log('Upload response:', data)        // ← What does this show?
        console.log('Attachment key:', data?.attachment) // ← Is this undefined?

        if (data?.attachment) {
          uploaded.push(data.attachment)
        }
      }
      setAttachments((prev) => [...prev, ...uploaded])
    } catch (err) {
      console.error('Upload error:', err) // ← What error is thrown?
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
    <div className="px-4 pb-6 pt-1 w-full bg-[#313338]">
      <div className="flex flex-col w-full bg-[#383A40] rounded-lg">
        {/* Attachment preview area */}
        {attachments.length > 0 && (
          <div className="flex flex-wrap gap-4 p-4 pb-0 items-center border-b border-[#1E1F22] mx-2">
            {attachments.map((att, i) => (
              <div key={`${att.publicId || att.url}-${i}`} className="relative bg-[#2B2D31] rounded-md p-2 flex items-center justify-between border border-[#1E1F22] max-w-[200px] mb-4">
                <span className="text-[#DBDEE1] text-[13px] font-medium truncate pr-6">{att.originalName || 'Attachment'}</span>
                <button
                  type="button"
                  onClick={() => removeAttachment(i)}
                  className="absolute right-[-8px] top-[-8px] w-6 h-6 rounded-full bg-white border border-[#E3E5E8] flex items-center justify-center text-[#F23F42] hover:bg-[#F23F42] hover:text-white transition-colors cursor-pointer shadow-sm text-sm font-bold shadow-md z-10"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Row */}
        <div className="flex items-start px-4 py-2.5 w-full">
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
            className={`w-6 h-6 rounded-full shrink-0 flex items-center justify-center mr-4 mt-[3px] font-bold text-[18px] transition-colors ${uploading || disableAttachments
                ? 'bg-[#4E5058] text-[#80848E] cursor-not-allowed'
                : 'bg-[#B5BAC1] text-[#383A40] hover:bg-[#DBDEE1] cursor-pointer'
              }`}
            onClick={handlePickFiles}
            title="Attach a file"
            disabled={uploading || disableAttachments}
          >
            +
          </button>

          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            placeholder="Message..."
            rows={1}
            className="bg-transparent border-none outline-none text-[#DBDEE1] flex-1 resize-none overflow-y-auto max-h-[50vh] placeholder-[#949BA4] text-[15px] leading-6 py-0 scrollbar-thin scrollbar-thumb-[#1A1B1E] scrollbar-track-transparent"
          />

          <div className="flex items-center ml-2 space-x-2 shrink-0 h-6 mt-[3px]">
            <div className="relative" ref={emojiPickerRef}>
              <button
                type="button"
                className="text-[#B5BAC1] hover:text-[#DBDEE1] hover:scale-110 transition-all flex items-center justify-center cursor-pointer"
                onClick={() => setShowEmojis((v) => !v)}
                title="Select Emoji"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M12 21C16.9706 21 21 16.9706 21 12C21 7.02944 16.9706 3 12 3C7.02944 3 3 7.02944 3 12C3 16.9706 7.02944 21 12 21Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  <path d="M8 9H8.01M16 9H16.01M8 15.5C8 15.5 9.5 17 12 17C14.5 17 16 15.5 16 15.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>

              {showEmojis && (
                <div className="absolute right-0 bottom-12 z-50 shadow-xl rounded-lg border border-[#1E1F22]">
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

            <button
              className={`w-6 h-6 flex items-center justify-center rounded-sm transition-colors ${uploading || (!text.trim() && attachments.length === 0)
                  ? 'text-[#4E5058] cursor-not-allowed hidden'
                  : 'text-[#5865F2] hover:text-[#4752C4] cursor-pointer block md:hidden'
                }`}
              onClick={handleSend}
              disabled={uploading || (!text.trim() && attachments.length === 0)}
              title="Send Message"
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M22 2L11 13M22 2L15 22L11 13M11 13L2 9L22 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {uploadError && <div className="text-[#F23F42] text-[13px] font-medium mt-2">{uploadError}</div>}
    </div>
  )
}

export default MessageInput
