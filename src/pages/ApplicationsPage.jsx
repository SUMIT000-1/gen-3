import { useEffect, useState } from "react"
import DashboardLayout from "../components/DashboardLayout"
import { supabase } from "../supabaseClient"

function ApplicationsPage() {

  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchApps = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) return

      const { data } = await supabase
        .from("applications")
        .select("*, startups(name)")
        .eq("user_id", user.id)

      if (data) setApplications(data)
      setLoading(false)
    }

    fetchApps()
  }, [])

  return (
    <DashboardLayout>

      <h1 className="text-3xl font-semibold mb-8">
        My Applications
      </h1>

      {loading ? (
        <p className="text-gray-500">Loading your applications...</p>
      ) : applications.length === 0 ? (
        <p className="text-gray-500">
          You have not applied to any startups yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {applications.map((app) => (
            <div
              key={app.id}
              className="bg-white p-6 rounded-xl shadow border"
            >
              <h2 className="text-xl font-semibold mb-2">
                {app.startups?.name || "Unknown Startup"}
              </h2>

              <p className="text-gray-600 mb-2">
                Role Applied
              </p>

              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-gray-200 px-3 py-1 rounded-full text-sm">
                  {app.role}
                </span>
              </div>

              <p className={`text-sm font-medium ${app.status === 'accepted' ? 'text-green-600' : app.status === 'rejected' ? 'text-red-600' : 'text-yellow-600'}`}>
                Status: {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
              </p>
            </div>
          ))}
        </div>
      )}

    </DashboardLayout>
  )
}

export default ApplicationsPage