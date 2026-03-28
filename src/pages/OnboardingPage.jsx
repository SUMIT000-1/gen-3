import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

function OnboardingPage() {
  const { user, profile, refreshProfile } = useAuth()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  // Common or shared fields
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState("")
  const [bio, setBio] = useState("")

  // Employee fields
  const [experience, setExperience] = useState("")
  const [preferredRole, setPreferredRole] = useState("")
  const [resumeLink, setResumeLink] = useState("")

  // Business fields
  const [startupName, setStartupName] = useState("")
  const [founderName, setFounderName] = useState("")
  const [industry, setIndustry] = useState("")
  const [startupStage, setStartupStage] = useState("Idea")
  const [teamSizePref, setTeamSizePref] = useState("1")
  const [startupDesc, setStartupDesc] = useState("")

  // Collab fields
  const [expertise, setExpertise] = useState("")
  const [collabType, setCollabType] = useState("Equity-based")
  const [interests, setInterests] = useState("")

  useEffect(() => {
    // If somehow they don't have a profile yet, they shouldn't be here, but let's wait
    if (profile?.is_onboarded) {
      const homePath = profile.role === "business" ? "/business" : profile.role === "collab" ? "/collab" : "/employee"
      navigate(homePath, { replace: true })
    }
  }, [profile, navigate])

  const addSkill = () => {
    if (!skillInput.trim()) return
    if (!skills.includes(skillInput.trim())) {
      setSkills([...skills, skillInput.trim()])
    }
    setSkillInput("")
  }

  const removeSkill = (indexToRemove) => {
    setSkills(skills.filter((_, index) => index !== indexToRemove))
  }

  const handleSubmit = async () => {
    if (!user || !profile) return

    setLoading(true)
    setError("")

    let updateData = {
      is_onboarded: true,
      bio: bio,
      skills: skills.join(","),
    }

    if (profile.role === "employee") {
      updateData = {
        ...updateData,
        experience,
        preferred_role: preferredRole,
        resume_link: resumeLink,
      }
    } else if (profile.role === "business") {
      if (!startupName || !founderName) {
        setError("Startup Name and Founder Name are required.")
        setLoading(false)
        return
      }
      updateData = {
        ...updateData,
        name: founderName,
        founder_name: founderName, // reusing name for consistency if needed
        industry,
        startup_stage: startupStage,
        team_size_pref: String(teamSizePref),
        startup_description: startupDesc,
      }
    } else if (profile.role === "collab") {
      updateData = {
        ...updateData,
        expertise,
        collab_type: collabType,
        interests,
      }
    }

    const { error: dbError } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", user.id)

    setLoading(false)

    if (dbError) {
      setError(dbError.message)
    } else {
      await refreshProfile()
      const homePath = profile.role === "business" ? "/business" : profile.role === "collab" ? "/collab" : "/employee"
      navigate(homePath, { replace: true })
    }
  }

  if (!profile) return null

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6 py-12">
      <div className="w-full max-w-2xl bg-white p-8 md:p-10 rounded-2xl shadow-sm border border-gray-200">
        
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
          <p className="text-gray-500">
            {profile.role === "employee" && "Tell us about your experience to find the best startups."}
            {profile.role === "business" && "Tell us about your startup to start hiring and collaborating."}
            {profile.role === "collab" && "Tell us about your expertise to find the right partners."}
          </p>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
            {error}
          </div>
        )}

        <div className="space-y-6">
          
          {/* ── EMPLOYEE FORM ── */}
          {profile.role === "employee" && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Preferred Role</label>
                <input
                  type="text"
                  placeholder="e.g. Frontend Developer, Product Manager"
                  value={preferredRole}
                  onChange={(e) => setPreferredRole(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Years of Experience</label>
                <input
                  type="text"
                  placeholder="e.g. 3 years, Entry Level"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Resume Link (Optional)</label>
                <input
                  type="text"
                  placeholder="Link to your LinkedIn, Portfolio, or Drive"
                  value={resumeLink}
                  onChange={(e) => setResumeLink(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </>
          )}

          {/* ── BUSINESS FORM ── */}
          {profile.role === "business" && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Founder Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={founderName}
                    onChange={(e) => setFounderName(e.target.value)}
                    className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Startup Name <span className="text-red-500">*</span></label>
                  <input
                    type="text"
                    value={startupName}
                    onChange={(e) => setStartupName(e.target.value)}
                    className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Industry</label>
                  <input
                    type="text"
                    placeholder="e.g. EdTech, FinTech"
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Stage</label>
                  <select
                    value={startupStage}
                    onChange={(e) => setStartupStage(e.target.value)}
                    className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
                  >
                    <option>Idea</option>
                    <option>Prototype</option>
                    <option>MVP</option>
                    <option>Launched</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Initial Team Size</label>
                <input
                  type="number"
                  min="1"
                  value={teamSizePref}
                  onChange={(e) => setTeamSizePref(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Brief Description of the Startup</label>
                <textarea
                  rows={3}
                  value={startupDesc}
                  onChange={(e) => setStartupDesc(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
                />
              </div>
            </>
          )}

          {/* ── COLLAB FORM ── */}
          {profile.role === "collab" && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Your Primary Expertise</label>
                <input
                  type="text"
                  placeholder="e.g. Technical, Marketing, Sales, Strategy"
                  value={expertise}
                  onChange={(e) => setExpertise(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Preferred Collaboration Type</label>
                <select
                  value={collabType}
                  onChange={(e) => setCollabType(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
                >
                  <option>Equity-based</option>
                  <option>Investment-based</option>
                  <option>Partnership</option>
                  <option>Mentorship</option>
                  <option>Open Discussion</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Fields/Industries of Interest</label>
                <input
                  type="text"
                  placeholder="e.g. AI, SaaS, E-commerce, Healthcare"
                  value={interests}
                  onChange={(e) => setInterests(e.target.value)}
                  className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
                />
              </div>
            </>
          )}

          {/* ── COMMON FIELDS ── */}
          
          {(profile.role === "employee" || profile.role === "collab") && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Bio / About Me</label>
              <textarea
                rows={3}
                placeholder="A short introduction..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Add Skills (Press 'Add')</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                placeholder="e.g. React, Marketing, Design"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addSkill()}
                className="flex-1 border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="button"
                onClick={addSkill}
                className="bg-gray-100 border border-gray-300 px-5 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
              >
                Add
              </button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {skills.map((skill, index) => (
                <div key={index} className="flex items-center gap-1.5 bg-gray-100 border border-gray-200 px-3 py-1.5 rounded-full text-sm">
                  <span>{skill}</span>
                  <button
                    type="button"
                    onClick={() => removeSkill(index)}
                    className="text-gray-400 hover:text-red-500 font-bold ml-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          </div>
          
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 flex justify-end">
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full sm:w-auto bg-black text-white px-8 py-3 rounded-lg text-sm font-medium hover:bg-gray-800 transition disabled:opacity-50"
          >
            {loading ? "Saving..." : "Complete Setup"}
          </button>
        </div>

      </div>
    </div>
  )
}

export default OnboardingPage
