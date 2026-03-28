import { useState } from "react"
import { supabase } from "../supabaseClient"
import { useNavigate } from "react-router-dom"

function LoginModal({ isOpen, onClose }) {

  const navigate = useNavigate()

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  if (!isOpen) return null

  const handleLogin = async () => {

    if (!email || !password) {
      setError("Please enter your email and password.")
      return
    }

    setLoading(true)
    setError("")

    const { data, error: loginError } = await supabase.auth.signInWithPassword({
      email: email,
      password: password
    })

    setLoading(false)

    if (loginError) {
      if (loginError.message === "Email not confirmed") {
        setError("Please check your email and confirm your account before logging in.")
      } else {
        setError(loginError.message)
      }
      return
    }

    const userId = data.user.id

    // Fetch this user's profile to know their role
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", userId)
      .single()

    onClose()

    // Redirect based on role
    if (profile?.role === "employee") navigate("/employee")
    else if (profile?.role === "business") navigate("/business")
    else if (profile?.role === "collab") navigate("/collab")
    else navigate("/employee") // fallback

  }

  const handleKeyDown = (e) => {
    if (e.key === "Enter") handleLogin()
  }

  return (

    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">

      <div className="bg-white p-8 rounded-2xl w-[420px] shadow-2xl">

        <h2 className="text-2xl font-semibold mb-2">
          Welcome back
        </h2>

        <p className="text-gray-500 text-sm mb-6">
          Log in to your StartupNest account
        </p>

        <div className="flex flex-col gap-4">

          <input
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onKeyDown={handleKeyDown}
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={handleKeyDown}
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />

          {/* Error message */}
          {error && (
            <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          <button
            onClick={handleLogin}
            disabled={loading}
            className="bg-black text-white py-3 rounded-lg mt-1 hover:bg-gray-800 transition disabled:opacity-50 font-medium"
          >
            {loading ? "Logging in..." : "Log In"}
          </button>

          <button
            onClick={onClose}
            className="text-gray-500 text-sm hover:text-gray-800 transition"
          >
            Cancel
          </button>

        </div>

      </div>

    </div>

  )

}

export default LoginModal
