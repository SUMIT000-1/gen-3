import { useEffect, useState } from "react"
import { supabase } from "../supabaseClient"
import DashboardLayout from "../components/DashboardLayout"
import EmptyState from "../components/EmptyState"
import Spinner from "../components/Spinner"
import { useAuth } from "../context/AuthContext"

function FounderApplications() {

  const { user } = useAuth()
  const [applications, setApplications] = useState([])
  const [loading, setLoading] = useState(true)
  const [feedback, setFeedback] = useState({ id: "", msg: "", isError: false })

  useEffect(() => {
    const fetchApplications = async () => {
      if (!user) return

      // Supabase RLS policies will automatically filter this
      // to only return applications for startups this user owns.
      const { data: appsData, error: appsError } = await supabase
        .from("applications")
        .select("*, startups(name)")
        .order("created_at", { ascending: false })

      if (!appsError && appsData && appsData.length > 0) {
        
        // Fetch profiles of applicants separately to be safe about foreign keys
        // Get unique user IDs
        const userIds = [...new Set(appsData.map(a => a.user_id))]
        
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("id, name, skills, experience, resume_link")
          .in("id", userIds)

        // Merge profile info into applications
        const mergedApps = appsData.map(app => {
          const profileInfo = profilesData?.find(p => p.id === app.user_id)
          return {
            ...app,
            applicantName: profileInfo?.name || "Unknown Applicant",
            applicantSkills: profileInfo?.skills ? profileInfo.skills.split(",").filter(Boolean) : [],
            applicantExp: profileInfo?.experience || "",
            applicantResumeLink: profileInfo?.resume_link || ""
          }
        })

        setApplications(mergedApps)
      }
      setLoading(false)
    }

    fetchApplications()
  }, [user])

  const updateStatus = async (app, status) => {
    setFeedback({ id: app.id, msg: "Updating...", isError: false })

    // Update application status
    const { error } = await supabase
      .from("applications")
      .update({ status: status })
      .eq("id", app.id)

    if (error) {
      setFeedback({ id: app.id, msg: "Failed: " + error.message, isError: true })
      return
    }

    // If accepted -> add to team_members table
    if (status === "accepted") {
      await supabase
        .from("team_members")
        .insert([
          {
            startup_id: app.startup_id,
            user_id: app.user_id,
            user_email: app.user_email,
            role: app.role
          }
        ])
    }

    // Update UI instantly
    setApplications(prev =>
      prev.map(item =>
        item.id === app.id ? { ...item, status } : item
      )
    )
    
    setFeedback({ id: app.id, msg: `Application ${status}!`, isError: false })
    setTimeout(() => setFeedback({ id: "", msg: "", isError: false }), 3000)
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Applications Received</h1>
          <p className="text-gray-500">Manage candidates who want to join your startups.</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner size="lg" />
          </div>
        ) : applications.length === 0 ? (
          <EmptyState 
            icon="📭" 
            title="No Applications Yet" 
            subtitle="Check back when your startup gets traction!" 
          />
        ) : (
          <div className="flex flex-col gap-6">
            {applications.map((app) => (
              <div
                key={app.id}
                className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col sm:flex-row justify-between sm:items-start gap-6 hover:shadow transition"
              >
                <div className="flex-1">
                  
                  <div className="flex items-start justify-between">
                    <div>
                      <h2 className="text-lg font-bold text-gray-900">
                        {app.startups?.name || "Unknown Startup"}
                      </h2>
                      <p className="font-bold text-blue-600 text-sm mt-1">
                        Role Applied: <span className="uppercase tracking-wider">{app.role}</span>
                      </p>
                    </div>
                    <div>
                      <span className={`text-[10px] px-3 py-1 rounded-full font-bold uppercase tracking-wider ${
                        app.status === 'pending' ? 'bg-yellow-100/80 text-yellow-800' :
                        app.status === 'accepted' ? 'bg-green-100 text-green-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {app.status}
                      </span>
                    </div>
                  </div>

                  <div className="mt-5 p-4 bg-gray-50 border border-gray-100 rounded-xl relative">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center font-bold text-gray-500 overflow-hidden shadow-sm">
                        <img src={`https://ui-avatars.com/api/?name=${app.applicantName}&background=random`} alt="Avatar" />
                      </div>
                      <div>
                        <p className="text-sm font-bold text-gray-900">{app.applicantName}</p>
                        <p className="text-xs text-gray-500 font-medium">{app.user_email}</p>
                      </div>
                    </div>

                    {app.applicantExp && (
                      <p className="text-xs font-semibold text-gray-600 mt-3 pt-3 border-t border-gray-200">
                        <span className="text-gray-400">Exp:</span> {app.applicantExp}
                      </p>
                    )}

                    {app.applicantSkills && app.applicantSkills.length > 0 && (
                      <div className="flex gap-1.5 flex-wrap mt-3 pt-3 border-t border-gray-200">
                        <span className="text-[10px] uppercase font-bold text-gray-400 mt-1 mr-1">Skills:</span>
                        {app.applicantSkills.map((s, i) => (
                          <span key={i} className="text-xs bg-white border border-gray-200 text-gray-700 px-2 py-0.5 rounded shadow-sm font-medium">
                            {s}
                          </span>
                        ))}
                      </div>
                    )}

                    {app.cover_note && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Cover Note:</span>
                        <p className="text-sm text-gray-700 italic bg-white p-3 rounded-lg border border-gray-100 shadow-sm">
                          "{app.cover_note}"
                        </p>
                      </div>
                    )}
                  </div>

                  {app.resume_url && (
                    <div className="mt-4">
                      <a 
                        href={app.resume_url} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
                      >
                        📄 View PDF Resume
                      </a>
                    </div>
                  )}

                  {!app.resume_url && app.applicantResumeLink && (
                    <div className="mt-4">
                      <a 
                        href={app.applicantResumeLink.startsWith('http') ? app.applicantResumeLink : `https://${app.applicantResumeLink}`}
                        target="_blank" 
                        rel="noreferrer"
                        className="text-sm font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 transition"
                      >
                        🔗 External Resume/Portfolio Link
                      </a>
                    </div>
                  )}

                </div>

                <div className="sm:w-48 flex flex-col gap-2">
                  {feedback.id === app.id && (
                    <div className={`text-xs p-2 rounded text-center font-bold ${feedback.isError ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}>
                      {feedback.msg}
                    </div>
                  )}

                  {app.status === "pending" && (
                    <>
                      <button
                        onClick={() => updateStatus(app, "accepted")}
                        className="bg-green-600 text-white w-full py-2.5 rounded-xl hover:bg-green-700 transition font-bold shadow-sm"
                      >
                        Accept
                      </button>
                      <button
                        onClick={() => updateStatus(app, "rejected")}
                        className="bg-red-50 text-red-600 w-full py-2.5 rounded-xl hover:bg-red-100 transition font-bold border border-red-200 shadow-sm"
                      >
                        Reject
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default FounderApplications