import { Navigate } from 'react-router-dom'
import { useChatAuth } from '../../context/ChatAuthContext.jsx'

const ChatProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useChatAuth()

  if (loading) {
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #0f172a 0%, #0c1222 50%, #1e1b4b 100%)',
        color: '#475569',
      }}>
        <span className="spinner" style={{
          width: 32,
          height: 32,
          border: '3px solid rgba(255,255,255,0.1)',
          borderTopColor: '#38bdf8',
          borderRadius: '50%',
          display: 'inline-block',
          animation: 'spin 0.6s linear infinite',
        }} />
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="../login" replace />
  }

  return children
}

export default ChatProtectedRoute
