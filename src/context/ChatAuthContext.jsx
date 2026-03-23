import { createContext, useContext, useEffect, useMemo, useState, useCallback } from 'react'
import { chatApiGet, chatApiPost } from '../services/chatApiClient.js'

const ChatAuthContext = createContext(null)

export const ChatAuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Check session on mount
  useEffect(() => {
    chatApiGet('/api/chat/auth/me')
      .then((data) => setUser(data))
      .catch(() => setUser(null))
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (email, password) => {
    const data = await chatApiPost('/api/chat/auth/login', { email, password })
    setUser(data.user)
    return data
  }, [])

  const logout = useCallback(async () => {
    await chatApiPost('/api/chat/auth/logout')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      logout,
      setUser,
    }),
    [user, loading, login, logout]
  )

  return <ChatAuthContext.Provider value={value}>{children}</ChatAuthContext.Provider>
}

export const useChatAuth = () => {
  const context = useContext(ChatAuthContext)
  if (!context) {
    throw new Error('useChatAuth must be used within a ChatAuthProvider')
  }
  return context
}
