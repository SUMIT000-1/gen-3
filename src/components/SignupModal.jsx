import { useState } from "react"
import { supabase } from "../supabaseClient"
import { useNavigate } from "react-router-dom"

function SignupModal({ isOpen, onClose }) {

  const navigate = useNavigate()

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [role, setRole] = useState("employee")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  if (!isOpen) return null

  const handleSignup = async () => {

    setError("")
    setSuccess("")

    if (!name || !email || !password) {
      setError("Please fill in all required fields.")
      return
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.")
      return
    }

    setLoading(true)

    // Step 1: Create the auth user
    const { data, error: signupError } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        // This ensures email confirmation is skipped if disabled in Supabase dashboard
        emailRedirectTo: undefined
      }
    })

    if (signupError) {
      setLoading(false)
      setError(signupError.message)
      return
    }

    const user = data.user

    if (!user) {
      setLoading(false)
      // This happens when email confirmation is required
      setSuccess("✅ Account created! Please check your email to confirm your account, then log in.")
      return
    }

    // Step 2: Create the profile row
    const { error: profileError } = await supabase
      .from("profiles")
      .insert([
        {
          id: user.id,
          name: name,
          role: role,
          bio: "",
          skills: ""
        }
      ])

    setLoading(false)

    if (profileError) {
      console.error("Profile error:", profileError)
      // Auth worked but profile failed — still let them in
    }

    // Step 3: Redirect based on role
    onClose()

    if (role === "employee") navigate("/employee")
    else if (role === "business") navigate("/business")
    else if (role === "collab") navigate("/collab")

  }

  return (

    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">

      <div className="bg-white p-8 rounded-2xl w-[420px] shadow-2xl">

        <h2 className="text-2xl font-semibold mb-2">
          Create Account
        </h2>

        <p className="text-gray-500 text-sm mb-6">
          Join StartupNest to connect with startups
        </p>

        <div className="flex flex-col gap-4">

          <input
            placeholder="Full Name *"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />

          <input
            type="email"
            placeholder="Email address *"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />

          <input
            type="password"
            placeholder="Password (min 6 characters) *"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black"
          />

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            className="border border-gray-300 p-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-black bg-white"
          >
            <option value="employee">Employee / Job Seeker</option>
            <option value="business">Startup / Business Owner</option>
            <option value="collab">Collaborator / Investor</option>
          </select>

          {/* Error message */}
          {error && (
            <p className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg px-3 py-2">
              {error}
            </p>
          )}

          {/* Success message */}
          {success && (
            <p className="text-green-600 text-sm bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              {success}
            </p>
          )}

          <button
            onClick={handleSignup}
            disabled={loading}
            className="bg-black text-white py-3 rounded-lg mt-1 hover:bg-gray-800 transition disabled:opacity-50 font-medium"
          >
            {loading ? "Creating Account..." : "Create Account"}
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

export default SignupModal