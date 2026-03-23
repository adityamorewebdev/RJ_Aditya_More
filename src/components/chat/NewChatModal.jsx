import { useState } from 'react'
import { chatApiGet, chatApiPost } from '../../services/chatApiClient.js'

const NewChatModal = ({ onClose, onCreated }) => {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)

  const handleSearch = async (q) => {
    setQuery(q)
    if (q.length < 2) {
      setResults([])
      return
    }
    setLoading(true)
    try {
      const data = await chatApiGet(`/api/users/search?q=${encodeURIComponent(q)}`)
      setResults(data.users)
    } catch (err) {
      console.error('Search failed:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSelect = async (user) => {
    try {
      const data = await chatApiPost('/api/rooms', {
        type: 'dm',
        memberIds: [user._id],
      })
      onCreated(data.room)
    } catch (err) {
      console.error('Failed to create DM:', err)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>New Conversation</h3>
        <input
          type="text"
          placeholder="Search users by name or email..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
          autoFocus
        />

        {loading && <div style={{ textAlign: 'center', padding: '10px' }}><span className="spinner" /></div>}

        {results.map((user) => (
          <div key={user._id} className="user-search-result" onClick={() => handleSelect(user)}>
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt="" style={{ width: 36, height: 36, borderRadius: '50%' }} />
            ) : (
              <div className="avatar-placeholder">
                {user.username?.[0]?.toUpperCase() || '?'}
              </div>
            )}
            <div>
              <div style={{ fontSize: '13px', fontWeight: 500, color: '#e2e8f0' }}>
                {user.username}
              </div>
              <div style={{ fontSize: '11px', color: '#64748b' }}>{user.email}</div>
            </div>
          </div>
        ))}

        {query.length >= 2 && results.length === 0 && !loading && (
          <div style={{ textAlign: 'center', padding: '16px', color: '#64748b', fontSize: '13px' }}>
            No users found
          </div>
        )}

        <button className="modal-close" onClick={onClose}>Cancel</button>
      </div>
    </div>
  )
}

export default NewChatModal
