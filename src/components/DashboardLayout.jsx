import { useNavigate, useLocation } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import AnimatedBackground from "./AnimatedBackground"
import NotificationBell from "./NotificationBell"

function DashboardLayout({ children }) {

  const navigate = useNavigate()
  const location = useLocation()
  const { logout, profile } = useAuth()

  const handleLogout = async () => {
    await logout()
    navigate("/")
  }

  // Determine the Home path based on user role
  const getHomePath = () => {
    if (profile?.role === "business") return "/business"
    if (profile?.role === "collab") return "/collab"
    return "/employee"
  }

  // Helper to add active styles easily
  const isActive = (path) => location.pathname === path

  const navItemClass = (path) => `
    text-left px-4 py-2 rounded-lg font-medium transition-colors
    ${isActive(path) ? "bg-black text-white" : "text-gray-600 hover:bg-gray-100 hover:text-black"}
  `

  return (

    <div className="flex min-h-screen relative overflow-hidden bg-gray-50">

      {/* Animated Background */}
      <AnimatedBackground />

      {/* Sidebar */}

      <div className="w-64 bg-white/90 backdrop-blur-md border-r p-6 relative z-10 flex flex-col h-screen sticky top-0 shadow-sm">

        <h2 className="text-2xl font-bold tracking-tight mb-8 cursor-pointer" onClick={() => navigate(getHomePath())}>
          StartupNest
        </h2>

        <div className="flex flex-col gap-2 flex-grow">

          <button
            onClick={() => navigate(getHomePath())}
            className={navItemClass(getHomePath())}
          >
            Home / Dashboard
          </button>

          <button
            onClick={()=>navigate("/profile")}
            className={navItemClass("/profile")}
          >
            Your Profile
          </button>

          {profile?.role !== "employee" && (
            <>
              <div className="my-2 border-t border-gray-100"></div>
              <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Discover</p>

              <button
                onClick={()=>navigate("/collab")}
                className={navItemClass("/collab")}
              >
                Startup Hub
              </button>
            </>
          )}

          <div className="my-2 border-t border-gray-100"></div>
          
          {/* Conditional Navigation based on Role */}
          {profile?.role === "employee" || profile?.role === "collab" ? (
            <>
              <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Job Seeker</p>
              <button
                onClick={()=>navigate("/applications")}
                className={navItemClass("/applications")}
              >
                My Applications
              </button>
            </>
          ) : null}

          {profile?.role === "business" ? (
            <>
              <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Manage Startup</p>
              <button
                onClick={()=>navigate("/applications-received")}
                className={navItemClass("/applications-received")}
              >
                Applications
              </button>
            </>
          ) : null}

          <div className="my-2 border-t border-gray-100"></div>
          <p className="px-4 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-1">Collaboration</p>

          <button
            onClick={()=>navigate("/team")}
            className={navItemClass("/team")}
          >
            My Team
          </button>

          <button
            onClick={()=>navigate("/workspace")}
            className={navItemClass("/workspace")}
          >
            Workspace
          </button>

        </div>

        <div className="mt-8 border-t border-gray-100 pt-4">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-500 overflow-hidden">
              <img src={`https://ui-avatars.com/api/?name=${profile?.name || "User"}&background=random`} alt="Avatar" />
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-semibold text-gray-900 truncate">{profile?.name || "User"}</p>
              <p className="text-xs text-gray-500 capitalize">{profile?.role}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-left text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2 rounded-lg font-medium transition-colors"
          >
            Logout
          </button>
        </div>

      </div>


      {/* MAIN AREA */}

      <div className="flex-1 relative z-10 flex flex-col h-screen overflow-y-auto">

        {/* Top bar with notification bell */}

        <div className="sticky top-0 right-0 p-4 bg-transparent z-20 flex justify-end">
          <NotificationBell />
        </div>

        {/* Page Content */}

        <div className="p-10 flex-grow">
          {children}
        </div>

      </div>

    </div>

  )

}

export default DashboardLayout