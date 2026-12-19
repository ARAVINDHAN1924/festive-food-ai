
import { useState, type FormEvent } from 'react'
import { ChefHat, X, LoaderCircle, Mail, Lock, User } from 'lucide-react'

const API_URL = 'https://festive-food-ai.onrender.com'

type AuthUser = {
  id: string
  name: string
  email: string
}

type Props = {
  onClose: () => void
  onSuccess: (token: string, user: AuthUser) => void
}

export default function AuthModal({ onClose, onSuccess }: Props) {
  const [mode, setMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setLoading(true)
    setError('')

    try {
      const response = await fetch(
        `${API_URL}/auth/${mode === 'login' ? 'login' : 'register'}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(
            mode === 'login'
              ? { email: email.trim(), password }
              : { name: name.trim(), email: email.trim(), password },
          ),
        },
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          typeof data.detail === 'string'
            ? data.detail
            : 'Authentication failed. Please check your details.',
        )
      }

      if (!data.access_token || !data.user) {
        throw new Error('The server returned an invalid login response.')
      }

      onSuccess(data.access_token, data.user)
    } catch (error) {
      setError(
        error instanceof Error ? error.message : 'Something went wrong.',
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative bg-[#fff9ef] rounded-3xl shadow-2xl w-full max-w-md p-7 max-h-[95vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close authentication"
          className="absolute top-4 right-4 p-2 rounded-full hover:bg-[#f1e5d5]"
        >
          <X size={21} />
        </button>

        <div className="text-center mb-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-[#174b35] text-white flex items-center justify-center">
            <ChefHat size={34} />
          </div>

          <h2 className="font-serif text-3xl font-bold mt-4 text-[#26382b]">
            {mode === 'login' ? 'Welcome Back!' : 'Join Festive Food AI'}
          </h2>

          <p className="text-sm text-[#776c60] mt-2">
            {mode === 'login'
              ? 'Sign in to access your personal recipe collection.'
              : 'Create an account and save your favourite recipes.'}
          </p>
        </div>

        <form onSubmit={submit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-semibold mb-2">Name</label>
              <div className="flex items-center bg-white border border-[#d8c6ac] rounded-xl px-3">
                <User size={18} className="text-[#776c60]" />
                <input
                  required
                  value={name}
                  onChange={event => setName(event.target.value)}
                  placeholder="Your name"
                  autoComplete="name"
                  className="w-full p-3 outline-none bg-transparent"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold mb-2">Email</label>
            <div className="flex items-center bg-white border border-[#d8c6ac] rounded-xl px-3">
              <Mail size={18} className="text-[#776c60]" />
              <input
                required
                type="email"
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="Enter your email"
                autoComplete="email"
                className="w-full p-3 outline-none bg-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Password</label>
            <div className="flex items-center bg-white border border-[#d8c6ac] rounded-xl px-3">
              <Lock size={18} className="text-[#776c60]" />
              <input
                required
                type="password"
                minLength={8}
                value={password}
                onChange={event => setPassword(event.target.value)}
                placeholder="Minimum 8 characters"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className="w-full p-3 outline-none bg-transparent"
              />
            </div>
          </div>

          {error && (
            <p className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#b51f2b] text-white rounded-full py-3 font-bold hover:bg-[#921923] disabled:opacity-60 transition"
          >
            {loading ? (
              <>
                <LoaderCircle className="inline animate-spin mr-2" size={18} />
                Please wait...
              </>
            ) : mode === 'login' ? (
              'Sign In'
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="text-center text-sm mt-6 text-[#776c60]">
          {mode === 'login'
            ? "Don't have an account?"
            : 'Already have an account?'}
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'login' ? 'register' : 'login')
              setError('')
            }}
            className="ml-2 text-[#b51f2b] font-bold"
          >
            {mode === 'login' ? 'Sign Up' : 'Sign In'}
          </button>
        </p>
      </div>
    </div>
  )
}
