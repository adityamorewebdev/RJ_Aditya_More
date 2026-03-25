import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { chatApiGet, chatApiPost, chatApiPut } from '../../services/chatApiClient.js'
import { useSocket } from '../../context/SocketContext.jsx'

const GroupInfoPage = ({ userId }) => {
  const { roomId, id: projectId } = useParams()
  const navigate = useNavigate()
  const { on } = useSocket()
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionMember, setActionMember] = useState(null)
  const [saving, setSaving] = useState(false)
  const [showAddMembers, setShowAddMembers] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searchLoading, setSearchLoading] = useState(false)
  const [selectedToAdd, setSelectedToAdd] = useState([])
  const [addingMembers, setAddingMembers] = useState(false)
  const [error, setError] = useState('')

  const normalizeId = (value) => {
    if (!value) return null
    if (typeof value === 'object') {
      return (value._id || value.id || value.userId || value.user)?.toString?.() || null
    }
    return value.toString()
  }

  const currentUserId = normalizeId(userId)
  const currentMember = useMemo(() => {
    return room?.members?.find((m) => normalizeId(m.userId ?? m.user ?? m) === currentUserId)
  }, [room, currentUserId])
  const isCurrentAdmin = !!(currentMember?.isAdmin || currentMember?.role === 'admin')

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    chatApiGet(`/api/rooms/${roomId}`)
      .then((data) => {
        if (!active) return
        setRoom(data.room)
      })
      .catch(() => {
        if (!active) return
        setError('Failed to load group info.')
      })
      .finally(() => {
        if (!active) return
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [roomId])

  useEffect(() => {
    const unsub = on('room:updated', (data) => {
      if (!data || data.roomId !== roomId) return
      chatApiGet(`/api/rooms/${roomId}`)
        .then((payload) => setRoom(payload.room))
        .catch(() => {})
    })
    return unsub
  }, [on, roomId])

  const getInitials = (name = '') => {
    const trimmed = name.trim()
    if (!trimmed) return '?'
    return trimmed[0].toUpperCase()
  }

  const handleMakeAdmin = async (member) => {
    if (!member || saving) return
    setSaving(true)
    try {
      await chatApiPost(`/api/rooms/${roomId}/admins`, { memberId: normalizeId(member.userId ?? member.user ?? member) })
      const data = await chatApiGet(`/api/rooms/${roomId}`)
      setRoom(data.room)
      setActionMember(null)
    } catch (err) {
      setError('Failed to update admin status.')
    } finally {
      setSaving(false)
    }
  }

  const handleRemoveAdmin = async (member) => {
    if (!member || saving) return
    setSaving(true)
    try {
      await chatApiPost(`/api/rooms/${roomId}/admins/remove`, { memberId: normalizeId(member.userId ?? member.user ?? member) })
      const data = await chatApiGet(`/api/rooms/${roomId}`)
      setRoom(data.room)
      setActionMember(null)
    } catch (err) {
      setError('Failed to update admin status.')
    } finally {
      setSaving(false)
    }
  }

  const handleSearch = async (q) => {
    setSearchQuery(q)
    if (q.length < 2) {
      setSearchResults([])
      return
    }
    setSearchLoading(true)
    try {
      const data = await chatApiGet(`/api/users/search?q=${encodeURIComponent(q)}`)
      setSearchResults(data.users || [])
    } catch (err) {
      setSearchResults([])
    } finally {
      setSearchLoading(false)
    }
  }

  const toggleSelect = (user) => {
    setSelectedToAdd((prev) => {
      const exists = prev.find((u) => u._id === user._id)
      if (exists) return prev.filter((u) => u._id !== user._id)
      return [...prev, user]
    })
  }

  const handleAddMembers = async () => {
    if (!selectedToAdd.length) return
    setAddingMembers(true)
    try {
      await chatApiPut(`/api/rooms/${roomId}`, {
        addMemberIds: selectedToAdd.map((u) => u._id),
      })
      const data = await chatApiGet(`/api/rooms/${roomId}`)
      setRoom(data.room)
      setShowAddMembers(false)
      setSelectedToAdd([])
      setSearchQuery('')
      setSearchResults([])
    } catch (err) {
      setError('Failed to add members.')
    } finally {
      setAddingMembers(false)
    }
  }

  const handleLeaveGroup = async () => {
    try {
      await chatApiPost(`/api/rooms/${roomId}/leave`)
      navigate('../')
    } catch (err) {
      setError('Failed to leave group.')
    }
  }

  const handleOpenDm = async (member) => {
    const memberId = normalizeId(member.userId ?? member.user ?? member)
    if (!memberId || memberId === currentUserId) return
    try {
      const data = await chatApiPost('/api/rooms', { type: 'dm', memberIds: [memberId] })
      const targetRoomId = data.room?._id
      if (targetRoomId) {
      navigate(`/project/${projectId}/chat`, { state: { openRoomId: targetRoomId } })
      } else {
        navigate('../')
      }
    } catch (err) {
      setError('Failed to open DM.')
    }
  }

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-[#313338]">
        <div className="w-8 h-8 border-[3px] border-[#5865F2] border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!room) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center bg-[#313338] text-center text-[#DBDEE1]">
        <p className="mb-3">Group not found.</p>
        <button
          className="px-4 py-2 bg-[#5865F2] hover:bg-[#4752C4] text-white rounded"
          onClick={() => navigate('../')}
        >
          Back to chat
        </button>
      </div>
    )
  }

  return (
    <div className="flex-1 flex flex-col bg-[#313338] text-[#DBDEE1] min-w-0">
      <div className="h-15 border-b border-[#1E1F22]/60 flex items-center px-4 bg-[#313338]">
        <button
          className="mr-3 w-8 h-8 rounded hover:bg-[#3F4147] flex items-center justify-center text-[#B5BAC1] transition-colors"
          onClick={() => navigate('../')}
          title="Back"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M19 12H5M5 12L12 19M5 12L12 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h2 className="text-[#F2F3F5] font-semibold text-[16px]">Group Info</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-6 py-8">
        {error && (
          <div className="mb-4 text-sm text-[#F2A3A5] bg-[#3A1F22] border border-[#4A2327] rounded px-3 py-2">
            {error}
          </div>
        )}

        <div className="flex flex-col items-center text-center mb-8">
          <div className="w-24 h-24 rounded-full bg-[#5865F2] flex items-center justify-center text-white text-4xl font-bold mb-3 overflow-hidden">
            {room.avatarUrl ? (
              <img src={room.avatarUrl} alt={room.name || 'Group'} className="w-full h-full object-cover" />
            ) : (
              <span>#</span>
            )}
          </div>
          <h3 className="text-[#F2F3F5] text-[22px] font-semibold">{room.name || 'Group'}</h3>
          <p className="text-[#949BA4] text-[13px] mt-1">{room.members?.length || 0} members</p>
        </div>

        <div className="bg-[#2B2D31] border border-[#1E1F22] rounded-lg">
          <div className="px-4 py-3 border-b border-[#1E1F22] text-[13px] text-[#949BA4] uppercase tracking-wide">
            Group members
          </div>
          <ul className="divide-y divide-[#1E1F22]">
            {room.members?.map((member) => {
              const memberUser = member.user || member.userId
              const memberName = memberUser?.username || 'Member'
              const isAdmin = member.isAdmin || member.role === 'admin'
              const isSelf = normalizeId(memberUser) === currentUserId
              return (
                <li
                  key={member.userId || memberUser?._id}
                  className="flex items-center justify-between px-4 py-3 hover:bg-[#2F3136] cursor-pointer"
                  onClick={() => handleOpenDm(member)}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#3F4147] flex items-center justify-center text-white font-semibold overflow-hidden shrink-0">
                      {memberUser?.avatarUrl ? (
                        <img src={memberUser.avatarUrl} alt={memberName} className="w-full h-full object-cover" />
                      ) : (
                        getInitials(memberName)
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-[15px] text-[#E3E5E8] truncate">
                          {memberName}{isSelf ? ' (You)' : ''}
                        </span>
                        {isAdmin && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#5865F2]/20 text-[#AAB2FF]">
                            Admin
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  {isCurrentAdmin && (
                    <button
                      className="w-8 h-8 rounded hover:bg-[#3F4147] flex items-center justify-center text-[#B5BAC1] transition-colors"
                      onClick={(e) => {
                        e.stopPropagation()
                        setActionMember(member)
                      }}
                      title="Member actions"
                    >
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <circle cx="4" cy="10" r="1.6" />
                        <circle cx="10" cy="10" r="1.6" />
                        <circle cx="16" cy="10" r="1.6" />
                      </svg>
                    </button>
                  )}
                </li>
              )
            })}
          </ul>
          {isCurrentAdmin && (
            <div className="px-4 py-3 border-t border-[#1E1F22]">
              <button
                className="w-full px-3 py-2 rounded-md bg-[#1E1F22] hover:bg-[#2B2D31] text-[#DBDEE1] text-sm"
                onClick={() => setShowAddMembers(true)}
              >
                Add members
              </button>
            </div>
          )}
        </div>
        <div className="mt-6">
          <button
            className="w-full md:w-auto px-4 py-2 rounded-md bg-[#3A1F22] hover:bg-[#4A2327] text-[#F2A3A5]"
            onClick={handleLeaveGroup}
          >
            Exit group
          </button>
        </div>
      </div>

      {isCurrentAdmin && actionMember && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
          <div className="w-full max-w-sm bg-[#2B2D31] border border-[#1E1F22] rounded-lg shadow-xl p-5">
            <h3 className="text-[#F2F3F5] text-[16px] font-semibold mb-2">Member actions</h3>
            <p className="text-[#949BA4] text-[13px] mb-4">
              Choose an action for {actionMember.user?.username || 'this member'}.
            </p>
            {!(actionMember.isAdmin || actionMember.role === 'admin') && (
              <button
                className="w-full px-4 py-2 rounded-md text-left bg-[#1E1F22] hover:bg-[#2B2D31] text-[#DBDEE1] disabled:opacity-50"
                onClick={() => handleMakeAdmin(actionMember)}
                disabled={saving || !isCurrentAdmin}
              >
                Make admin
              </button>
            )}
            {(actionMember.isAdmin || actionMember.role === 'admin') &&
              normalizeId(actionMember.userId ?? actionMember.user ?? actionMember) !== currentUserId && (
              <button
                className="w-full px-4 py-2 rounded-md text-left bg-[#3A1F22] hover:bg-[#4A2327] text-[#F2A3A5] disabled:opacity-50"
                onClick={() => handleRemoveAdmin(actionMember)}
                disabled={
                  saving ||
                  !isCurrentAdmin ||
                  (room?.createdBy && normalizeId(room.createdBy) === normalizeId(actionMember.userId ?? actionMember.user ?? actionMember))
                }
              >
                Remove admin
              </button>
            )}
            <div className="flex justify-end mt-4">
              <button
                className="px-4 py-2 rounded-md text-[#DBDEE1] hover:bg-[#3F4147]"
                onClick={() => setActionMember(null)}
                disabled={saving}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddMembers && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 px-4">
          <div className="bg-[#313338] rounded-md w-full max-w-[440px] shadow-2xl overflow-hidden">
            <div className="p-6 pb-4">
              <h3 className="text-[#F2F3F5] text-xl font-bold mb-2 text-center">Add members</h3>
              <p className="text-[#949BA4] text-[14px] text-center mb-4">Search and add people to this group.</p>

              {selectedToAdd.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {selectedToAdd.map((user) => (
                    <div key={user._id} className="bg-[#2B2D31] text-[#DBDEE1] px-2 py-1 rounded-[4px] text-[13px] flex items-center gap-2 border border-[#1E1F22]">
                      {user.username}
                      <button className="text-[#949BA4] hover:text-[#DBDEE1]" onClick={() => toggleSelect(user)}>×</button>
                    </div>
                  ))}
                </div>
              )}

              <div className="bg-[#1E1F22] rounded-[3px] flex items-center px-3 h-10 focus-within:ring-1 focus-within:ring-indigo-500 transition-shadow">
                <input
                  type="text"
                  placeholder="Search users..."
                  className="bg-transparent border-none outline-none text-[#DBDEE1] text-[15px] w-full"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                />
                {searchLoading && <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin shrink-0"></div>}
              </div>

              <div className="mt-2 max-h-[180px] overflow-y-auto scrollbar-thin scrollbar-thumb-[#1A1B1E] scrollbar-track-transparent pr-1">
                {searchResults.map((user) => {
                  const isSelected = selectedToAdd.some((u) => u._id === user._id)
                  const alreadyMember = room.members?.some((m) => normalizeId(m.userId ?? m.user ?? m) === user._id)
                  if (alreadyMember) return null
                  return (
                    <div
                      key={user._id}
                      className={`flex items-center gap-3 px-2 py-2 rounded-[4px] cursor-pointer mb-1 group transition-colors ${isSelected ? 'bg-[#404249]/60' : 'hover:bg-[#35373C]'}`}
                      onClick={() => toggleSelect(user)}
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

            <div className="bg-[#2B2D31] p-4 flex items-center justify-between">
              <button className="text-[#F2F3F5] hover:underline text-[14px] font-medium" onClick={() => setShowAddMembers(false)}>
                Cancel
              </button>
              <button
                className={`px-6 py-2.5 rounded-[3px] text-white text-[14px] font-medium transition-colors ${
                  addingMembers || selectedToAdd.length === 0
                    ? 'bg-[#5865F2]/50 cursor-not-allowed text-white/50'
                    : 'bg-[#5865F2] hover:bg-[#4752C4]'
                }`}
                onClick={handleAddMembers}
                disabled={addingMembers || selectedToAdd.length === 0}
              >
                {addingMembers ? 'Adding...' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default GroupInfoPage
