import { useState, useEffect } from "react"
import { useAuth } from "../context/AuthContext"
import { useNavigate } from "react-router-dom"

function Navbar({ openSignup, openLogin }) {

  const { user, profile, logout } = useAuth()
  const navigate = useNavigate()
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {

    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)

  }, [])

  const handleLogout = async () => {
    await logout()
    navigate("/")
  }

  return (

    <nav
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-300
      ${scrolled
        ? "bg-white/70 backdrop-blur-md shadow-sm"
        : "bg-white"
      }`}
    >

      <div className="flex justify-between items-center px-12 py-5 border-b border-gray-200">

        <h1
          onClick={() => navigate("/")}
          className="text-2xl font-semibold tracking-tight cursor-pointer"
        >
          StartupNest
        </h1>

        <div className="flex items-center gap-4">

          {user ? (
            // Logged-in state
            <>
              <span className="text-sm text-gray-600 font-medium hidden sm:inline-block">
                Hi, {profile?.name || user.email.split('@')[0]}
              </span>

              <button
                onClick={() => navigate(profile?.role === "business" ? "/business" : "/employee")}
                className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition text-sm font-bold shadow-sm"
              >
                Dashboard
              </button>

              <button
                onClick={handleLogout}
                className="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-100 transition text-sm font-medium"
              >
                Logout
              </button>
            </>
          ) : (
            // Logged-out state
            <>
              <button
                onClick={openLogin}
                className="px-4 py-2 border border-gray-900 rounded-md hover:bg-gray-100 transition"
              >
                Login
              </button>

              <button
                onClick={openSignup}
                className="px-4 py-2 bg-black text-white rounded-md hover:bg-gray-800 transition"
              >
                Sign Up
              </button>
            </>
          )}

        </div>

      </div>

    </nav>

  )

}

export default Navbar