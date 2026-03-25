import { useState } from 'react'

const ConversationList = ({ rooms, activeRoom, presenceMap, onSelect, userId, onOpenSearch }) => {
  const [search, setSearch] = useState('')

  const getDmUser = (room) => {
    if (room.dmUser?.username) return room.dmUser
    const otherMember = room.members?.find((m) => {
      const id = m.userId?._id || m.userId || m.user?._id || m.user
      return String(id) !== String(userId)
    })
    return otherMember?.user || otherMember || {}
  }

  const getDisplayName = (room) => {
    if (room.type === 'group') return room.name || 'Group'
    return getDmUser(room).username || 'Unknown'
  }

  const getAvatar = (room) => {
    if (room.type === 'group') return room.name?.[0]?.toUpperCase() || 'G'
    return getDmUser(room).username?.[0]?.toUpperCase() || '?'
  }

  const getAvatarUrl = (room) => {
    if (room.type === 'group') return room.avatarUrl
    return getDmUser(room).avatarUrl
  }

  const getPresence = (room) => {
    if (room.type !== 'dm') return null
    const other = room.members?.find((m) => m.userId?.toString() !== userId && m.userId !== userId)
    if (!other) return null
    const otherId = typeof other.userId === 'object' ? other.userId.toString() : other.userId
    const p = presenceMap[otherId]
    return p?.status || room.dmUser?.status || 'offline'
  }

  const filtered = rooms.filter((r) => {
    if (!search) return true
    const name = getDisplayName(r).toLowerCase()
    return name.includes(search.toLowerCase())
  })

  return (
    <div className="flex flex-col w-full py-3">
      <div className="px-2 mb-4">
        <button 
          className="bg-[#1E1F22] hover:bg-[#111214] text-[#949BA4] rounded-[4px] h-7 px-2 w-full text-[13px] font-medium text-left transition-colors cursor-pointer"
          onClick={onOpenSearch}
        >
          Find or start a conversation
        </button>
      </div>

      <div className="flex flex-col gap-[2px]">
        {filtered.length === 0 && (
          <div className="px-4 py-8 text-center text-[#949BA4] text-[13px]">
            No conversations yet
          </div>
        )}
        
        {filtered.map((room) => {
          const presence = getPresence(room)
          const avatarUrl = getAvatarUrl(room)
          const isActive = activeRoom?._id === room._id
          
          return (
            <div
              key={room._id}
              className={`flex items-center gap-3 px-2 mx-2 h-[42px] rounded cursor-pointer transition-colors group ${
                isActive 
                  ? 'bg-[#404249] text-white' 
                  : 'text-[#949BA4] hover:bg-[#35373C] hover:text-[#DBDEE1]'
              }`}
              onClick={() => onSelect(room)}
            >
              <div className="relative w-8 h-8 shrink-0">
                {avatarUrl ? (
                  <img src={avatarUrl} alt="" className="w-full h-full rounded-[16px] object-cover" />
                ) : (
                  <div className={`w-full h-full rounded-[16px] flex items-center justify-center text-sm font-semibold ${
                    room.type === 'group' ? 'bg-[#5865F2] text-white' : 'bg-indigo-500 text-white'
                  }`}>
                    {getAvatar(room)}
                  </div>
                )}
                
                {/* Presence Indicator for DMs */}
                {presence && (
                  <div className={`absolute bottom-[-2px] right-[-2px] w-3.5 h-3.5 rounded-full flex items-center justify-center ${
                    isActive ? 'bg-[#404249]' : 'bg-[#2B2D31] group-hover:bg-[#35373C]'
                  } transition-colors`}>
                    <div className={`w-2.5 h-2.5 rounded-full ${
                      presence === 'online' || presence === 'ONLINE' ? 'bg-[#23A559]' : 'bg-[#80848E]'
                    }`} />
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0 flex items-center justify-between">
                <span className={`text-[15px] truncate ${isActive ? 'font-medium' : 'font-medium'}`}>
                  {getDisplayName(room)}
                </span>
                
                {room.unreadCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-[#F23F42] text-white text-[10px] font-bold flex items-center justify-center ml-2 shrink-0">
                    {room.unreadCount > 9 ? '9+' : room.unreadCount}
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ConversationList
