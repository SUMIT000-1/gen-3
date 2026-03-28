import { useState, useEffect } from "react"
import { motion } from "framer-motion"
import { useNavigate } from "react-router-dom"
import DashboardLayout from "../components/DashboardLayout"
import EmptyState from "../components/EmptyState"
import Spinner from "../components/Spinner"
import { calculateMatch } from "../ai/matchSkills"
import { suggestSkills } from "../ai/suggestSkills"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

function DashboardStartupCard({ startup, index }) {
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [selectedRoles, setSelectedRoles] = useState([])
  const [applying, setApplying] = useState(false)
  const [feedback, setFeedback] = useState("")

  const toggleRole = (role) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(prev => prev.filter(r => r !== role))
    } else {
      setSelectedRoles(prev => [...prev, role])
    }
  }

  const handleQuickApply = async () => {
    if (selectedRoles.length === 0) {
      setFeedback("Please select a role first!")
      setTimeout(() => setFeedback(""), 2000)
      return
    }
    
    // Quick apply to selected roles without resume (can only do this if resume is NOT required)
    if (startup.resume_required) {
      setFeedback("Resume required! Use 'View Details' to apply.")
      setTimeout(() => setFeedback(""), 3000)
      return
    }

    setApplying(true)

    // Insert application for each role selected
    for (const role of selectedRoles) {
      await supabase.from("applications").insert([{
        startup_id: startup.id,
        user_id: user.id,
        user_email: user.email,
        role: role,
        cover_note: "Quick Apply via Dashboard",
        status: "pending"
      }])
    }

    setApplying(false)
    setFeedback("Applied Successfully! ✅")
    setSelectedRoles([])
    setTimeout(() => setFeedback(""), 3000)
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="bg-white rounded-2xl border border-gray-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden"
    >
      <div className="relative h-40 shrink-0">
        <img
          src={startup.image}
          alt={startup.name}
          className="w-full h-full object-cover"
        />
        {/* MATCH BADGE */}
        <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold shadow-sm backdrop-blur-md border ${
          startup.match >= 75 ? "bg-green-100/90 text-green-800 border-green-200" 
          : startup.match >= 40 ? "bg-yellow-100/90 text-yellow-800 border-yellow-200"
          : "bg-red-100/90 text-red-800 border-red-200"
        }`}>
            {startup.match}% MATCH
        </div>
      </div>

      <div className="p-6 flex-1 flex flex-col">
        
        <div className="mb-4">
          <h2 className="text-xl font-bold text-gray-900 mb-1">{startup.name}</h2>
          <p className="text-gray-500 text-sm line-clamp-2">{startup.vision}</p>
        </div>

        <div className="mb-4 flex flex-wrap gap-2">
          <span className="bg-gray-100 text-gray-600 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
            {startup.stage}
          </span>
          <span className="bg-gray-100 text-gray-600 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
            Team: {startup.team_size}
          </span>
          {startup.stipend && (
            <span className="bg-green-50 text-green-700 border border-green-100 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
              Stipend: {startup.stipend}
            </span>
          )}
        </div>

        <div className="mb-5 flex-1">
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Required Skills</p>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {startup.required_skills && startup.required_skills.length > 0 ? (
              <>
                {startup.required_skills.slice(0, 4).map((skill, idx) => (
                  <span key={idx} className="bg-gray-50 border border-gray-200 text-gray-600 text-[10px] font-bold px-2 py-1 rounded">
                    {skill}
                  </span>
                ))}
                {startup.required_skills.length > 4 && (
                  <span className="text-gray-400 text-[10px] font-bold px-1 py-1">+{startup.required_skills.length - 4}</span>
                )}
              </>
            ) : (
              <span className="text-gray-400 text-xs italic">Open to all skills</span>
            )}
          </div>

          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Open Roles</p>
          {startup.open_roles && startup.open_roles.length > 0 ? (
            <div className="flex flex-col gap-2">
              {startup.open_roles.map((role, idx) => (
                <label key={idx} className="flex items-center gap-2 text-sm text-gray-700 cursor-pointer bg-blue-50/50 hover:bg-blue-50 border border-blue-100 p-2 rounded-lg transition">
                  <input 
                    type="checkbox" 
                    checked={selectedRoles.includes(role)}
                    onChange={() => toggleRole(role)}
                    className="w-4 h-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                  />
                  <span className="font-semibold">{role}</span>
                </label>
              ))}
            </div>
          ) : (
            <span className="text-gray-400 text-xs italic">No specific roles listed</span>
          )}
        </div>

        {feedback && (
          <div className={`mb-3 text-center text-sm font-bold p-2 rounded-lg ${feedback.includes('Successfully') ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
            {feedback}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 mt-auto">
          <button
            onClick={() => navigate(`/startup/${startup.id}`)}
            className="col-span-1 bg-white border border-gray-300 hover:bg-gray-50 text-gray-900 font-bold py-2.5 rounded-xl transition text-sm text-center shadow-sm"
          >
            View Details
          </button>
          <button
            onClick={handleQuickApply}
            disabled={applying}
            className="col-span-1 bg-black hover:bg-gray-800 text-white font-bold py-2.5 rounded-xl transition text-sm text-center shadow-sm disabled:opacity-50"
          >
            {applying ? "..." : "Quick Apply"}
          </button>
        </div>

      </div>
    </motion.div>
  )
}

function EmployeeDashboard() {

  const { user, profile } = useAuth()
  
  // Parse user skills nicely
  const userSkills = profile?.skills ? profile.skills.split(",").filter(Boolean).map(s => s.trim()) : []

  const [startups, setStartups] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchStartups = async () => {
      let query = supabase.from("startups").select("*")
      if (user) {
        query = query.neq("founder_id", user.id)
      }
      const { data, error } = await query
      
      if (data && !error) {
        // Map placeholder images for MVP
        const mapped = data.map((s, i) => ({
          ...s,
          image: `https://picsum.photos/400/200?random=${s.id || i}`
        }))
        setStartups(mapped)
      }
      setLoading(false)
    }

    fetchStartups()
  }, [user])

  const suggestedSkills = suggestSkills(userSkills, startups)

  const rankedStartups = startups.map(startup => {
    const matchScore = calculateMatch(userSkills, startup.required_skills)
    return { ...startup, match: matchScore }
  }).sort((a, b) => b.match - a.match)

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-[60vh]">
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8 pb-12">
        
        <div className="flex flex-col mb-4">
          <h1 className="text-3xl font-bold text-gray-900">Recommended for You</h1>
          <p className="text-gray-500 mt-1">Discover startups matching your skillset.</p>
        </div>

        {/* SKILLS SUGGESTIONS */}
        <div className="bg-blue-50/50 border border-blue-100 p-6 rounded-2xl shadow-sm">
          <h2 className="text-base font-bold text-blue-900 mb-3 uppercase tracking-wider">
            High-Demand Skills to Learn
          </h2>
          {suggestedSkills.length > 0 ? (
            <div className="flex flex-wrap gap-2 text-sm font-medium">
              {suggestedSkills.map((skill, i) => (
                <div key={i} className="bg-white border text-blue-800 border-blue-200 px-4 py-1.5 rounded-full shadow-sm">
                  {skill}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-blue-700 italic text-sm">You have all the top required skills right now! Awesome!</p>
          )}
        </div>

        {/* STARTUP GRID */}
        {rankedStartups.length === 0 ? (
          <EmptyState 
            icon="🏢" 
            title="No Startups Looking Right Now" 
            subtitle="Check back soon for new opportunities."
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rankedStartups.map((startup, index) => (
              <DashboardStartupCard key={startup.id} startup={startup} index={index} />
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default EmployeeDashboard