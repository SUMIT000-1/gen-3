import { useState, useEffect } from "react"
import DashboardLayout from "../components/DashboardLayout"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

function ProfilePage() {
  const { user, profile: authProfile } = useAuth()

  const [name, setName] = useState("")
  const [role, setRole] = useState("")
  const [bio, setBio] = useState("")
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")

  // Load profile data from Supabase
  useEffect(() => {
    if (authProfile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(authProfile.name || "")
      setRole(authProfile.role || "")
      setBio(authProfile.bio || "")
      setSkills(authProfile.skills ? authProfile.skills.split(",").filter(Boolean) : [])
    }
  }, [authProfile])

  const saveProfile = async () => {
    if (!user) return

    setLoading(true)
    setSuccess("")

    const { error } = await supabase
      .from("profiles")
      .update({
        name,
        role,
        bio,
        skills: skills.join(",")
      })
      .eq("id", user.id)

    setLoading(false)

    if (error) {
      alert("Error saving profile: " + error.message)
    } else {
      setSuccess("Profile saved successfully!")
      setTimeout(() => setSuccess(""), 3000)
    }
  }

  const addSkill = () => {
    if (!skillInput.trim()) return
    setSkills([...skills, skillInput.trim()])
    setSkillInput("")
  }

  const removeSkill = (indexToRemove) => {
    setSkills(skills.filter((_, index) => index !== indexToRemove))
  }

  return (
    <DashboardLayout>
      <div className="max-w-3xl mx-auto space-y-6">

        {/* PROFILE HEADER */}
        <div className="bg-white p-6 rounded-xl shadow border flex items-center gap-6">
          <img
            src={`https://ui-avatars.com/api/?name=${name || user?.email}&background=random`}
            alt="Profile Avatar"
            className="w-24 h-24 rounded-full"
          />
          <div>
            <h2 className="text-2xl font-semibold">
              {name || "Your Name"}
            </h2>
            <p className="text-gray-500">
              {role || "Your Role"}
            </p>
          </div>
        </div>

        {/* EDIT PROFILE */}
        <div className="bg-white p-6 rounded-xl shadow border space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">
              Edit Profile
            </h3>
            {success && (
              <span className="text-green-600 text-sm font-medium">{success}</span>
            )}
          </div>

          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name"
            className="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-black"
          />

          <input
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Your role (e.g. Developer, Designer, Business Owner)"
            className="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-black"
          />

          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Write a short bio about yourself and your professional background"
            className="border p-2 rounded w-full h-24 focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        {/* SKILLS */}
        <div className="bg-white p-6 rounded-xl shadow border">
          <h3 className="text-lg font-semibold mb-4">
            Skills
          </h3>
          <div className="flex gap-2 mb-4">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSkill()}
              placeholder="Add skill (e.g. React, Marketing)"
              className="border p-2 rounded w-full focus:outline-none focus:ring-2 focus:ring-black"
            />
            <button
              onClick={addSkill}
              className="bg-black text-white px-6 rounded hover:bg-gray-800 transition"
            >
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {skills.map((skill, i) => (
              <span
                key={i}
                className="bg-gray-100 border px-3 py-1 rounded-full text-sm flex items-center gap-2"
              >
                {skill}
                <button
                  onClick={() => removeSkill(i)}
                  className="text-gray-500 hover:text-red-500 font-bold"
                >
                  &times;
                </button>
              </span>
            ))}
            {skills.length === 0 && (
              <p className="text-gray-500 text-sm italic">No skills added yet.</p>
            )}
          </div>
        </div>

        <button
          onClick={saveProfile}
          disabled={loading}
          className="bg-black text-white w-full py-3 rounded-lg font-medium hover:bg-gray-800 transition disabled:opacity-50"
        >
          {loading ? "Saving..." : "Save Profile"}
        </button>

      </div>
    </DashboardLayout>
  )
}

export default ProfilePage