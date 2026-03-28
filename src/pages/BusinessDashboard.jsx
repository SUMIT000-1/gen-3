import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import DashboardLayout from "../components/DashboardLayout"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

function BusinessDashboard() {

  const navigate = useNavigate()
  const { user } = useAuth()

  const [startups, setStartups] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchMyStartups = async () => {
      if (!user) return

      // Supabase RLS will naturally filter this, but we explicitly filter by founder_id anyway
      const { data, error } = await supabase
        .from("startups")
        .select("*")
        .eq("founder_id", user.id)
        .order("created_at", { ascending: false })

      if (!error && data) {
        setStartups(data)
      }
      setLoading(false)
    }

    fetchMyStartups()
  }, [user])

  return (
    <DashboardLayout>
      <div className="max-w-5xl mx-auto">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
          <h1 className="text-3xl font-semibold">
            Business Dashboard
          </h1>

          <div className="flex gap-4">
            <button
              onClick={() => navigate("/create-startup")}
              className="bg-black text-white px-6 py-2.5 rounded-lg font-medium hover:bg-gray-800 transition"
            >
              + Create Startup
            </button>
            <button
              onClick={() => navigate("/collab")}
              className="border border-gray-300 px-6 py-2.5 rounded-lg font-medium hover:bg-gray-50 transition"
            >
              Discover Hub
            </button>
          </div>
        </div>

        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4">My Startups</h2>
          
          {loading ? (
            <p className="text-gray-500">Loading your startups...</p>
          ) : startups.length === 0 ? (
            <div className="bg-white p-10 rounded-2xl shadow-sm border text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <span className="text-2xl">🚀</span>
              </div>
              <h3 className="text-lg font-medium mb-2">No startups yet</h3>
              <p className="text-gray-500 mb-6 max-w-sm">
                You haven't created any startups. Create one to start accepting applications and finding collaborators!
              </p>
              <button
                onClick={() => navigate("/create-startup")}
                className="bg-black text-white px-6 py-2 rounded-lg font-medium hover:bg-gray-800 transition"
              >
                Create Your First Startup
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {startups.map((s) => (
                <div key={s.id} className="bg-white p-6 rounded-xl shadow-sm border flex flex-col justify-between hover:shadow-md transition">
                  <div>
                    <h3 className="text-xl font-semibold mb-1 text-gray-900">{s.name}</h3>
                    <p className="text-gray-500 text-sm mb-4 line-clamp-2">{s.vision}</p>
                    
                    <div className="flex gap-2 mb-4">
                      <span className="text-xs font-medium px-2.5 py-1 bg-blue-50 text-blue-700 rounded-full">
                        {s.stage}
                      </span>
                      <span className="text-xs font-medium px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full">
                        Team: {s.team_size}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t">
                    <button
                      onClick={() => navigate(`/applications-received`)}
                      className="text-center text-sm font-medium text-gray-700 hover:text-black hover:bg-gray-50 py-2 rounded transition"
                    >
                      View Apps
                    </button>
                    <button
                      onClick={() => navigate(`/startup/${s.id}`)}
                      className="text-center text-sm font-medium text-gray-700 hover:text-black hover:bg-gray-50 py-2 rounded transition"
                    >
                      View Page
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  )
}

export default BusinessDashboard