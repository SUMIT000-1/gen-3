import { useState, useEffect } from "react"
import DashboardLayout from "../components/DashboardLayout"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

function StartupTeam(){

  const { user, profile } = useAuth()
  const [team, setTeam] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchTeam = async () => {
      if (!user) return

      let startupIds = []

      if (profile?.role === "business") {
        // Founder's startups
        const { data: myStartups } = await supabase.from("startups").select("id").eq("founder_id", user.id)
        startupIds = myStartups?.map(s => s.id) || []
      } else {
        // Employee/Collab's joined startups
        const { data: myTeams } = await supabase.from("team_members").select("startup_id").eq("user_id", user.id)
        startupIds = myTeams?.map(t => t.startup_id) || []
      }

      if (startupIds.length > 0) {
        const { data: members } = await supabase
          .from("team_members")
          .select("*, startups(name)")
          .in("startup_id", startupIds)

        setTeam(members || [])
      }
      setLoading(false)
    }

    fetchTeam()
  }, [user, profile])

  return(
    <DashboardLayout>
      <h1 className="text-3xl font-semibold mb-8">
        Startup Team
      </h1>

      {loading ? (
        <p className="text-gray-500">Loading team...</p>
      ) : team.length === 0 ? (
        <p className="text-gray-500">
          No team members yet.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {team.map((member,i)=>(
            <div
              key={member.id || i}
              className="bg-white p-6 rounded-xl shadow border flex items-center gap-4"
            >
              <img
                src={`https://ui-avatars.com/api/?name=${member.user_email}&background=random`}
                className="w-12 h-12 rounded-full"
                alt="avatar"
              />
              <div className="overflow-hidden">
                <p className="font-semibold text-gray-900 truncate">
                  {member.user_email}
                </p>
                <p className="text-sm text-gray-500">
                  {member.role} @ {member.startups?.name}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  )
}

export default StartupTeam