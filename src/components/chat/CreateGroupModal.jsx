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
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] px-4" onClick={onClose}>
      <div className="bg-[#313338] rounded-md flex flex-col w-full max-w-[440px] shadow-2xl overflow-hidden pointer-events-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 pb-4">
          <h3 className="text-[#F2F3F5] text-2xl font-bold mb-2 text-center tracking-tight">Create a Group</h3>
          <p className="text-[#949BA4] text-[15px] text-center mb-6">Start a new group chat with your friends.</p>

          <div className="mb-4">
            <label className="text-[#B5BAC1] text-[12px] font-bold uppercase mb-2 block tracking-wide">Group Name</label>
            <input
              type="text"
              className="w-full bg-[#1E1F22] rounded-[3px] text-[#DBDEE1] h-10 px-3 outline-none focus:ring-1 focus:ring-indigo-500 transition-shadow text-[16px]"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div className="mb-4">
            <label className="text-[#B5BAC1] text-[12px] font-bold uppercase mb-2 block tracking-wide">Add Friends</label>
            {selected.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-3">
                {selected.map((user) => (
                  <div key={user._id} className="bg-[#2B2D31] text-[#DBDEE1] px-2 py-1 rounded-[4px] text-[13px] flex items-center gap-2 border border-[#1E1F22]">
                    {user.username}
                    <button className="text-[#949BA4] hover:text-[#DBDEE1]" onClick={() => toggleUser(user)}>×</button>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-[#1E1F22] rounded-[3px] flex items-center px-3 h-10 focus-within:ring-1 focus-within:ring-indigo-500 transition-shadow">
              <input
                type="text"
                placeholder="Search users..."
                className="bg-transparent border-none outline-none text-[#DBDEE1] text-[15px] w-full"
                value={query}
                onChange={(e) => handleSearch(e.target.value)}
              />
              {loading && <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin shrink-0"></div>}
            </div>

            <div className="mt-2 max-h-[160px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#1A1B1E] scrollbar-track-transparent pr-1">
              {results.map((user) => {
                const isSelected = selected.some((u) => u._id === user._id)
                return (
                  <div
                    key={user._id}
                    className={`flex items-center gap-3 px-2 py-2 rounded-[4px] cursor-pointer mb-1 group transition-colors ${isSelected ? 'bg-[#404249]/60' : 'hover:bg-[#35373C]'}`}
                    onClick={() => toggleUser(user)}
                  >
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-sm font-semibold shrink-0">
                        {user.username?.[0]?.toUpperCase() || '?'}
                      </div>
                    )}
                    <div className="flex flex-col min-w-0 flex-1">
                      <div className="text-[15px] font-medium text-[#F2F3F5] truncate group-hover:text-white">
                        {user.username}
                      </div>
                      <div className="text-[12px] text-[#949BA4] truncate">
                        {user.email}
                      </div>
                    </div>
                    
                    <div className={`w-5 h-5 rounded flex items-center justify-center border transition-colors shrink-0 ${isSelected ? 'bg-indigo-500 border-indigo-500' : 'border-[#4E5058] group-hover:bg-[#2B2D31]'}`}>
                       {isSelected && <svg className="w-3.5 h-3.5 text-white" viewBox="0 0 24 24" fill="none"><path d="M20 6L9 17L4 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="bg-[#2B2D31] p-4 flex items-center justify-between shrink-0">
          <button className="text-[#F2F3F5] hover:underline text-[14px] font-medium" onClick={onClose}>
            Cancel
          </button>
          <button
            className={`px-6 py-2.5 rounded-[3px] text-white text-[14px] font-medium transition-colors ${
              creating || !name.trim() || selected.length === 0 
                ? 'bg-[#5865F2]/50 cursor-not-allowed text-white/50' 
                : 'bg-[#5865F2] hover:bg-[#4752C4]'
            }`}
            onClick={handleCreate}
            disabled={creating || !name.trim() || selected.length === 0}
          >
            {creating ? 'Creating...' : `Create Group`}
          </button>
        </div>
      </div>
    </div>
  )
}

export default CreateGroupModal
