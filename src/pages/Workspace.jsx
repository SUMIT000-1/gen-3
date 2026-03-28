import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import DashboardLayout from "../components/DashboardLayout"
import EmptyState from "../components/EmptyState"
import Spinner from "../components/Spinner"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

function Workspace() {
  const { user, profile } = useAuth()
  const navigate = useNavigate()

  const [startups, setStartups] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWorkspaces = async () => {
      if (!user) return

      let startupIds = []

      // Find my own startups if business
      if (profile?.role === "business") {
        const { data: myStartups } = await supabase.from("startups").select("id").eq("founder_id", user.id)
        if (myStartups) {
          startupIds = [...startupIds, ...myStartups.map(s => s.id)]
        }
      }

      // Find startups I am accepted into (employee/collab)
      const { data: myTeams } = await supabase.from("team_members").select("startup_id").eq("user_id", user.id)
      if (myTeams) {
        startupIds = [...startupIds, ...myTeams.map(t => t.startup_id)]
      }

      // Unique IDs
      startupIds = [...new Set(startupIds)]

      if (startupIds.length > 0) {
        const { data: myWorkspaces } = await supabase
          .from("startups")
          .select("*")
          .in("id", startupIds)
        
        setStartups(myWorkspaces || [])
      }

      setLoading(false)
    }

    fetchWorkspaces()
  }, [user, profile])

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-[50vh]">
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Workspaces</h1>
          <p className="text-gray-500">Select a startup to access its isolated team chat and task board.</p>
        </div>

        {startups.length === 0 ? (
          <EmptyState 
            icon="🔒"
            title="No Active Workspaces"
            subtitle="You need to create a startup or be accepted into a team first."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {startups.map((startup, index) => (
              <motion.div
                key={startup.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                onClick={() => navigate(`/workspace/${startup.id}`)}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 cursor-pointer hover:shadow-md hover:border-black transition group relative overflow-hidden"
              >
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-blue-50 rounded-full blur-2xl group-hover:bg-blue-100 transition"></div>
                
                <h2 className="text-xl font-bold text-gray-900 mb-2 relative z-10">{startup.name}</h2>
                <div className="flex gap-2 mb-4 relative z-10">
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                    {startup.stage}
                  </span>
                  <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                    Team: {startup.team_size}
                  </span>
                </div>
                
                <p className="text-sm text-gray-600 line-clamp-2 relative z-10 mb-6">
                  {startup.vision || startup.description}
                </p>

                <div className="flex items-center text-sm font-bold text-black border-t border-gray-100 pt-4 relative z-10 group-hover:text-blue-600 transition">
                  Enter Workspace →
                </div>
              </motion.div>
            ))}
          </div>
        )}

      </div>
    </DashboardLayout>
  )
}

export default Workspace