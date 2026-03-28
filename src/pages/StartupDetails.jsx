import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { supabase } from "../supabaseClient"
import { useParams, useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import DashboardLayout from "../components/DashboardLayout"
import Spinner from "../components/Spinner"

function StartupDetails() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [startup, setStartup] = useState(null)
  const [loading, setLoading] = useState(true)

  // Apply state
  const [appliedRole, setAppliedRole] = useState("")
  const [coverNote, setCoverNote] = useState("")
  const [resumeFile, setResumeFile] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [applyError, setApplyError] = useState("")
  const [applySuccess, setApplySuccess] = useState("")
  const [isApplying, setIsApplying] = useState(false)

  // Determine if viewing own startup
  const isOwner = user?.id === startup?.founder_id

  useEffect(() => {
    const fetchStartup = async () => {
      // 1. Fetch startup
      const { data: startupData, error: startupError } = await supabase
        .from("startups")
        .select("*")
        .eq("id", id)
        .single()

      if (startupError || !startupData) {
        console.error("Fetch startup error:", startupError)
        setLoading(false)
        return
      }

      // 2. Safely fetch founder profile separately
      const { data: founderData } = await supabase
        .from("profiles")
        .select("name, role, experience, bio")
        .eq("id", startupData.founder_id)
        .single()

      // 3. Attach founder
      setStartup({
        ...startupData,
        founder: founderData || null
      })
      
      setLoading(false)
    }

    fetchStartup()
  }, [id])

  const handleApply = async () => {
    if (!user) {
      setApplyError("Please login to apply.")
      return
    }
    
    setApplyError("")
    setApplySuccess("")

    if (!appliedRole) {
      setApplyError("Please specify a role you are applying for.")
      return
    }

    if (startup?.resume_required && !resumeFile) {
      setApplyError("A resume is required for this startup.")
      return
    }

    setUploading(true)

    let resumeUrl = ""

    // 1. Upload Resume if provided
    if (resumeFile) {
      if (resumeFile.type !== "application/pdf") {
        setApplyError("Only PDF resumes are allowed.")
        setUploading(false)
        return
      }

      // Create a unique filename
      const fileExt = resumeFile.name.split('.').pop()
      const fileName = `${user.id}_${Date.now()}.${fileExt}`
      const filePath = `resumes/${fileName}`

      const { error: uploadError } = await supabase.storage
        .from('resumes')
        .upload(filePath, resumeFile)

      if (uploadError) {
        setApplyError("Error uploading resume: " + uploadError.message)
        setUploading(false)
        return
      }

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('resumes')
        .getPublicUrl(filePath)
      
      resumeUrl = urlData.publicUrl
    }

    // 2. Insert Application
    const { error: insertError } = await supabase.from("applications").insert([
      {
        startup_id: id,
        user_id: user.id,
        user_email: user.email,
        role: appliedRole,
        cover_note: coverNote,
        resume_url: resumeUrl,
        status: "pending"
      }
    ])

    setUploading(false)

    if (insertError) {
      setApplyError("Failed to apply: " + insertError.message)
    } else {
      setApplySuccess(`Successfully applied for ${appliedRole}! 🚀`)
      setIsApplying(false)
      setAppliedRole("")
      setCoverNote("")
      setResumeFile(null)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-full min-h-[50vh]">
          <Spinner />
        </div>
      </DashboardLayout>
    )
  }

  if (!startup) {
    return (
      <DashboardLayout>
        <div className="text-center mt-20 text-gray-500">Startup not found.</div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-8 pb-12">
        
        {/* HEADER SECTION */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="bg-white p-8 md:p-10 rounded-3xl shadow-sm border border-gray-200"
        >
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6 mb-6">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-3">
                {startup.name}
              </h1>
              <p className="text-xl text-gray-600 mb-6 font-medium">
                "{startup.vision}"
              </p>
              
              <div className="flex flex-wrap gap-2">
                <span className="px-4 py-1.5 bg-gray-100 rounded-full text-sm font-medium text-gray-700">
                  {startup.stage}
                </span>
                {startup.industry && (
                  <span className="px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                    {startup.industry}
                  </span>
                )}
                <span className="px-4 py-1.5 bg-gray-100 rounded-full text-sm font-medium text-gray-700">
                  Team: {startup.team_size}
                </span>
                {startup.duration && (
                  <span className="px-4 py-1.5 bg-gray-100 rounded-full text-sm font-medium text-gray-700">
                    Duration: {startup.duration}
                  </span>
                )}
              </div>
            </div>

            {startup.stipend && (
              <div className="bg-green-50 border border-green-200 text-green-800 px-6 py-4 rounded-2xl text-center min-w-[160px]">
                <p className="text-xs font-bold uppercase tracking-wider text-green-600 mb-1">Stipend</p>
                <p className="text-lg font-bold">{startup.stipend}</p>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-gray-100">
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-3">Required Skills</h3>
            {startup.required_skills && startup.required_skills.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {startup.required_skills.map((skill, index) => (
                  <span key={index} className="px-3 py-1 bg-gray-50 border border-gray-200 rounded-full text-sm font-medium text-gray-600">
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-gray-500 italic">No specific skills listed.</p>
            )}
          </div>
        </motion.div>

        {/* DETAILS GRID */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="md:col-span-2 space-y-8">
            {/* ABOUT */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.1 }}
              className="bg-white p-8 rounded-3xl shadow-sm border border-gray-200"
            >
              <h2 className="text-xl font-bold text-gray-900 mb-4">About the Project</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
                {startup.description}
              </p>
            </motion.div>

            {/* PROBLEM & SOLUTION */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.2 }}
                className="bg-red-50 p-6 rounded-3xl shadow-sm border border-red-100"
              >
                <h3 className="text-lg font-bold text-red-800 mb-3 flex items-center gap-2">
                  <span>🔴</span> The Problem
                </h3>
                <p className="text-red-900 leading-relaxed">
                  {startup.problem || "Not specified."}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 }}
                className="bg-emerald-50 p-6 rounded-3xl shadow-sm border border-emerald-100"
              >
                <h3 className="text-lg font-bold text-emerald-800 mb-3 flex items-center gap-2">
                  <span>🟢</span> The Solution
                </h3>
                <p className="text-emerald-900 leading-relaxed">
                  {startup.solution || "Not specified."}
                </p>
              </motion.div>
            </div>
          </div>

          <div className="space-y-8">
            {/* FOUNDER INFO */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="bg-white p-6 rounded-3xl shadow-sm border border-gray-200 text-center"
            >
              <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4 text-left">Founder</h3>
              <div className="w-20 h-20 mx-auto bg-gray-100 rounded-full mb-4 overflow-hidden shadow-sm">
                <img src={`https://ui-avatars.com/api/?name=${startup.founder?.name || "Founder"}&background=random`} alt="Founder" />
              </div>
              <h3 className="font-bold text-lg text-gray-900">{startup.founder?.name || "Anonymous Founder"}</h3>
              {startup.founder?.experience && (
                <p className="text-sm text-gray-500 mt-1">{startup.founder.experience}</p>
              )}
              {startup.founder?.bio && (
                <p className="text-sm text-gray-600 mt-4 italic line-clamp-3">"{startup.founder.bio}"</p>
              )}
            </motion.div>

            {/* APPLY ACTION */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="bg-gray-900 p-8 rounded-3xl shadow-md text-white overflow-hidden relative"
            >
              {isOwner ? (
                <div className="text-center">
                  <span className="text-3xl mb-3 block">👑</span>
                  <h3 className="font-bold text-lg mb-2">Your Startup</h3>
                  <p className="text-gray-400 text-sm">You are the founder of this project.</p>
                  <button 
                    onClick={() => navigate('/applications-received')}
                    className="w-full mt-6 bg-white text-black py-3 rounded-xl font-bold hover:bg-gray-100 transition"
                  >
                    View Applications
                  </button>
                </div>
              ) : (
                <>
                  <h3 className="text-2xl font-bold mb-2">Interested?</h3>
                  <p className="text-gray-400 text-sm mb-6">Join the team and help build the future.</p>
                  
                  {applySuccess ? (
                    <div className="bg-green-500/20 border border-green-500 text-green-300 p-4 rounded-xl text-center">
                      {applySuccess}
                    </div>
                  ) : !isApplying ? (
                    <button
                      onClick={() => setIsApplying(true)}
                      className="w-full bg-white text-black font-bold py-3 px-6 rounded-xl hover:bg-gray-100 transition shadow-lg"
                    >
                      Apply Now
                    </button>
                  ) : (
                    <div className="space-y-4 animate-fade-in text-left">
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Role *</label>
                        {startup.open_roles && startup.open_roles.length > 0 ? (
                          <select 
                            value={appliedRole}
                            onChange={(e) => setAppliedRole(e.target.value)}
                            className="w-full bg-gray-800 border-gray-700 rounded-lg p-2.5 text-sm text-white focus:ring-2 focus:ring-white outline-none" 
                          >
                            <option value="">-- Select a specific role --</option>
                            {startup.open_roles.map((r, i) => (
                              <option key={i} value={r}>{r}</option>
                            ))}
                          </select>
                        ) : (
                          <input 
                            type="text" 
                            placeholder="What role?" 
                            value={appliedRole}
                            onChange={(e) => setAppliedRole(e.target.value)}
                            className="w-full bg-gray-800 border-gray-700 rounded-lg p-2.5 text-sm text-white focus:ring-2 focus:ring-white outline-none" 
                          />
                        )}
                      </div>
                      
                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">Cover Note</label>
                        <textarea 
                          placeholder="Why are you a good fit?" 
                          rows={2}
                          value={coverNote}
                          onChange={(e) => setCoverNote(e.target.value)}
                          className="w-full bg-gray-800 border-gray-700 rounded-lg p-2.5 text-sm text-white focus:ring-2 focus:ring-white outline-none resize-none" 
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-gray-400 uppercase mb-1">
                          Resume {startup.resume_required ? <span className="text-red-400">*</span> : "(Optional)"}
                        </label>
                        <input 
                          type="file" 
                          accept=".pdf"
                          onChange={(e) => setResumeFile(e.target.files[0])}
                          className="w-full text-sm text-gray-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-gray-800 file:text-white hover:file:bg-gray-700"
                        />
                      </div>

                      {applyError && (
                        <p className="text-sm text-red-400 bg-red-400/10 p-2 rounded-lg border border-red-400/20">
                          {applyError}
                        </p>
                      )}

                      <div className="flex gap-2 pt-2">
                        <button
                          onClick={() => { setIsApplying(false); setApplyError(""); }}
                          className="flex-1 bg-gray-800 hover:bg-gray-700 text-white font-medium py-2 rounded-xl transition text-sm"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={handleApply}
                          disabled={uploading}
                          className="flex-1 bg-white hover:bg-gray-100 text-black font-bold py-2 rounded-xl transition text-sm disabled:opacity-50"
                        >
                          {uploading ? "Sending..." : "Submit"}
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </motion.div>
            
          </div>

        </div>

      </div>
    </DashboardLayout>
  )
}

export default StartupDetails