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
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-[100] px-4" onClick={onClose}>
      <div className="bg-[#313338] rounded-md flex flex-col w-full max-w-[440px] shadow-2xl overflow-hidden pointer-events-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6 pb-2">
          <h3 className="text-[#F2F3F5] text-2xl font-bold mb-2 text-center tracking-tight">Select Friends</h3>
          <p className="text-[#949BA4] text-[15px] text-center mb-6">You can add friends with their username.</p>

          <div className="bg-[#1E1F22] rounded-[3px] flex items-center px-3 h-10 focus-within:ring-1 focus-within:ring-indigo-500 transition-shadow">
            <input
              type="text"
              placeholder="Type the username of a friend"
              className="bg-transparent border-none outline-none text-[#DBDEE1] text-[15px] w-full"
              value={query}
              onChange={(e) => handleSearch(e.target.value)}
              autoFocus
            />
            {loading && <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin shrink-0"></div>}
          </div>

          <div className="mt-4 min-h-[50px] max-h-[200px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#1A1B1E] scrollbar-track-transparent pr-1">
            {results.map((user) => (
              <div 
                key={user._id} 
                className="flex items-center gap-3 px-2 py-2 rounded-[4px] cursor-pointer mb-1 group hover:bg-[#35373C] transition-colors" 
                onClick={() => handleSelect(user)}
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
                  <div className="text-[12px] text-[#949BA4] truncate">{user.email}</div>
                </div>
              </div>
            ))}

            {query.length >= 2 && results.length === 0 && !loading && (
              <div className="text-center py-6 text-[#949BA4] text-[14px]">
                Wumpus looked, but couldn't find anyone with that name.
              </div>
            )}
          </div>
        </div>
        
        <div className="bg-[#2B2D31] p-4 flex items-center justify-between shrink-0 border-t border-[#1E1F22]/40 mt-2">
          <div className="flex-1"></div>
          <button className="text-[#F2F3F5] hover:underline text-[14px] font-medium px-4" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default NewChatModal
