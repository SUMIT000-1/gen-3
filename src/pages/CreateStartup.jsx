import { useState } from "react"
import { supabase } from "../supabaseClient"
import { useNavigate } from "react-router-dom"
import { useAuth } from "../context/AuthContext"

function CreateStartup() {

  const navigate = useNavigate()
  const { user } = useAuth()

  const [name, setName] = useState("")
  const [vision, setVision] = useState("")
  const [description, setDescription] = useState("")
  const [problem, setProblem] = useState("")
  const [solution, setSolution] = useState("")
  const [industry, setIndustry] = useState("")
  const [stage, setStage] = useState("Idea")
  const [duration, setDuration] = useState("")
  const [stipend, setStipend] = useState("")
  const [teamSize, setTeamSize] = useState(1)
  const [resumeRequired, setResumeRequired] = useState(false)
  const [requiredSkills, setRequiredSkills] = useState([])
  const [skillInput, setSkillInput] = useState("")
  const [openRoles, setOpenRoles] = useState([])
  const [roleInput, setRoleInput] = useState("")
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState("")
  const [error, setError] = useState("")

  const addSkill = () => {
    if (!skillInput.trim()) return
    if (!requiredSkills.includes(skillInput.trim())) {
      setRequiredSkills([...requiredSkills, skillInput.trim()])
    }
    setSkillInput("")
  }

  const removeSkill = (indexToRemove) => {
    setRequiredSkills(requiredSkills.filter((_, index) => index !== indexToRemove))
  }

  const addRole = () => {
    if (!roleInput.trim()) return
    if (!openRoles.includes(roleInput.trim())) {
      setOpenRoles([...openRoles, roleInput.trim()])
    }
    setRoleInput("")
  }

  const removeRole = (indexToRemove) => {
    setOpenRoles(openRoles.filter((_, index) => index !== indexToRemove))
  }

  const createStartup = async () => {
    setError("")
    setSuccess("")

    if (!name || !vision || !stipend) {
      setError("Please fill required fields (Name, Vision, Stipend)")
      return
    }

    setLoading(true)

    const { error: dbError } = await supabase
      .from("startups")
      .insert([
        {
          name: name,
          vision: vision,
          description: description,
          problem: problem,
          solution: solution,
          industry: industry,
          stage: stage,
          duration: duration,
          stipend: stipend,
          team_size: teamSize,
          resume_required: resumeRequired,
          required_skills: requiredSkills, 
          open_roles: openRoles,
          founder_id: user?.id
        }
      ])

    setLoading(false)

    if (dbError) {
      setError(dbError.message)
      return
    }

    setSuccess("Startup created successfully!")
    setTimeout(() => {
      navigate("/business")
    }, 1500)

  }

  return (

    <div className="p-10 max-w-xl mx-auto">

      <h1 className="text-3xl font-semibold mb-6">
        Create Startup
      </h1>

      {error && (
        <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg text-sm border border-red-100">
          {error}
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-lg text-sm border border-green-100">
          {success}
        </div>
      )}

      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 flex flex-col gap-5">
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Startup Name <span className="text-red-500">*</span></label>
          <input
            placeholder="e.g. NextGen AI"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">One-line Vision <span className="text-red-500">*</span></label>
          <input
            placeholder="What is you main goal?"
            value={vision}
            onChange={(e) => setVision(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Description</label>
          <textarea
            placeholder="Detailed overview of your startup"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Problem</label>
            <textarea
              placeholder="What problem are you solving?"
              rows={3}
              value={problem}
              onChange={(e) => setProblem(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Solution</label>
            <textarea
              placeholder="How does your startup solve it?"
              rows={3}
              value={solution}
              onChange={(e) => setSolution(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black resize-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Industry</label>
            <input
              placeholder="e.g. EdTech, HealthTech"
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Stage</label>
            <select
              value={stage}
              onChange={(e) => setStage(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white"
            >
              <option>Idea</option>
              <option>Prototype</option>
              <option>MVP</option>
              <option>Launched</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Duration</label>
            <input
              placeholder="e.g. 3 months, Ongoing"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Team Size</label>
            <input
              type="number"
              value={teamSize}
              min={1}
              onChange={(e) => setTeamSize(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Stipend <span className="text-red-500">*</span></label>
            <input
              placeholder="e.g. ₹10,000/month or Unpaid"
              value={stipend}
              onChange={(e) => setStipend(e.target.value)}
              className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2 cursor-pointer mt-2">
            <input
              type="checkbox"
              checked={resumeRequired}
              onChange={(e) => setResumeRequired(e.target.checked)}
              className="w-4 h-4 rounded text-black bg-gray-100 border-gray-300 focus:ring-black"
            />
            Resume Required for Applications
          </label>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Open Roles to Hire For <span className="text-red-500">*</span></label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              placeholder="e.g. Frontend Developer, Content Writer"
              value={roleInput}
              onChange={(e) => setRoleInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addRole()}
              className="flex-1 border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
            <button
              onClick={addRole}
              className="bg-gray-100 border border-gray-300 px-5 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
            >
              Add
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-2">
            {openRoles.map((role, index) => (
              <div key={index} className="flex items-center gap-1.5 bg-blue-50 border border-blue-200 text-blue-800 px-3 py-1.5 rounded-full text-sm font-bold">
                <span>{role}</span>
                <button
                  type="button"
                  onClick={() => removeRole(index)}
                  className="text-blue-400 hover:text-red-500 font-bold ml-1"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1.5">Required Skills (Overall)</label>
          <div className="flex gap-2 mb-3">
            <input
              type="text"
              placeholder="e.g. React, UI Design"
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && addSkill()}
              className="flex-1 border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black"
            />
            <button
              onClick={addSkill}
              className="bg-gray-100 border border-gray-300 px-5 rounded-lg text-sm font-medium hover:bg-gray-200 transition"
            >
              Add
            </button>
          </div>
          
          <div className="flex flex-wrap gap-2 mt-2">
            {requiredSkills.map((skill, index) => (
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

        <button
          onClick={createStartup}
          disabled={loading}
          className="w-full bg-black text-white py-3 mt-4 rounded-lg font-medium hover:bg-gray-800 transition disabled:opacity-50"
        >
          {loading ? "Creating..." : "Create Startup"}
        </button>

      </div>

    </div>

  )

}

export default CreateStartup