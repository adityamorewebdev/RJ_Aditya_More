import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { chatApiGet } from '../../services/chatApiClient.js'

const VerifyEmailPage = () => {
  const { token } = useParams()
  const [status, setStatus] = useState({ type: '', message: 'Verifying your email...' })

  useEffect(() => {
    document.body.classList.add('auth-page')
    return () => document.body.classList.remove('auth-page')
  }, [])

  useEffect(() => {
    chatApiGet(`/api/chat/auth/verify/${token}`)
      .then((data) => setStatus({ type: 'success', message: data.message }))
      .catch((err) => setStatus({ type: 'error', message: err.message || 'Verification failed.' }))
  }, [token])

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-950 to-indigo-950 text-white font-[Inter]">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-6 py-12">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl text-center">
          <h1 className="text-3xl font-semibold text-white mb-4">Email Verification</h1>
          <div
            className={`rounded-2xl border px-4 py-3 text-sm ${
              status.type === 'success'
                ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-200'
                : status.type === 'error'
                ? 'border-rose-400/40 bg-rose-500/15 text-rose-200'
                : 'border-sky-400/40 bg-sky-500/15 text-sky-200'
            }`}
          >
            {status.message}
          </div>
          {status.type === 'success' && (
            <Link
              to="../../login"
              className="mt-6 inline-block rounded-xl bg-gradient-to-r from-indigo-500 via-sky-500 to-cyan-400 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:brightness-110"
            >
              Go to Login
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}

export default VerifyEmailPage
