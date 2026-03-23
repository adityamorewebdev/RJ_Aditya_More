import { useState } from 'react'
import { chatApiGet, chatApiPost } from '../../services/chatApiClient.js'

const CreateGroupModal = ({ onClose, onCreated }) => {
  const [name, setName] = useState('')
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [selected, setSelected] = useState([])
  const [loading, setLoading] = useState(false)
  const [creating, setCreating] = useState(false)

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

  const toggleUser = (user) => {
    setSelected((prev) => {
      const exists = prev.find((u) => u._id === user._id)
      if (exists) return prev.filter((u) => u._id !== user._id)
      return [...prev, user]
    })
  }

  const handleCreate = async () => {
    if (!name.trim() || selected.length === 0) return
    setCreating(true)
    try {
      const data = await chatApiPost('/api/rooms', {
        type: 'group',
        name: name.trim(),
        memberIds: selected.map((u) => u._id),
      })
      onCreated(data.room)
    } catch (err) {
      console.error('Failed to create group:', err)
    } finally {
      setCreating(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <h3>Create Group</h3>

        <input
          type="text"
          placeholder="Group name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoFocus
        />

        {selected.length > 0 && (
          <div className="selected-members">
            {selected.map((user) => (
              <div key={user._id} className="member-chip">
                {user.username}
                <button onClick={() => toggleUser(user)}>×</button>
              </div>
            ))}
          </div>
        )}

        <input
          type="text"
          placeholder="Search users to add..."
          value={query}
          onChange={(e) => handleSearch(e.target.value)}
        />

        {loading && <div style={{ textAlign: 'center', padding: '10px' }}><span className="spinner" /></div>}

        {results.map((user) => {
          const isSelected = selected.some((u) => u._id === user._id)
          return (
            <div
              key={user._id}
              className={`user-search-result ${isSelected ? 'selected' : ''}`}
              onClick={() => toggleUser(user)}
            >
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
              {isSelected && <span style={{ marginLeft: 'auto', color: '#6366f1' }}>✓</span>}
            </div>
          )
        })}

        <button
          className="modal-btn"
          onClick={handleCreate}
          disabled={creating || !name.trim() || selected.length === 0}
          style={{ marginTop: '12px' }}
        >
          {creating ? 'Creating...' : `Create Group (${selected.length} members)`}
        </button>
        <button className="modal-close" onClick={onClose}>Cancel</button>
      </div>
    </div>
  )
}

export default CreateGroupModal
