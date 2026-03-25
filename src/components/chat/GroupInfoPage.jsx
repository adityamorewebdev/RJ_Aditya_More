import { useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { chatApiGet, chatApiPost } from '../../services/chatApiClient.js'
import { useSocket } from '../../context/SocketContext.jsx'

const GroupInfoPage = ({ userId }) => {
  const { roomId } = useParams()
  const navigate = useNavigate()
  const { on } = useSocket()
  const [room, setRoom] = useState(null)
  const [loading, setLoading] = useState(true)
  const [actionMember, setActionMember] = useState(null)
  const [saving, setSaving] = useState(false)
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
                <li key={member.userId || memberUser?._id} className="flex items-center justify-between px-4 py-3">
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
                      onClick={() => setActionMember(member)}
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
    </div>
  )
}

export default GroupInfoPage
