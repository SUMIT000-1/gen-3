import { useState } from "react"
import { useNavigate } from "react-router-dom"
import DashboardLayout from "../components/DashboardLayout"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

// ─── Reusable primitives ──────────────────────────────────────────────────────

function FormLabel({ children }) {
  return (
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {children}
    </label>
  )
}

function FormInput({ placeholder, value, onChange }) {
  return (
    <input
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black placeholder-gray-400"
    />
  )
}

function FormTextarea({ placeholder, value, onChange, rows = 4 }) {
  return (
    <textarea
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      rows={rows}
      className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black placeholder-gray-400 resize-none"
    />
  )
}

function FormSelect({ value, onChange, options }) {
  return (
    <select
      value={value}
      onChange={onChange}
      className="w-full border border-gray-300 p-3 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-black bg-white text-gray-800"
    >
      {options.map((opt) => (
        <option key={opt} value={opt}>{opt}</option>
      ))}
    </select>
  )
}

function ChipGroup({ options, selected, onToggle }) {
  return (
    <div className="flex flex-wrap gap-2 mt-1">
      {options.map((opt) => {
        const isSelected = selected.includes(opt)
        return (
          <button
            key={opt}
            type="button"
            onClick={() => onToggle(opt)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
              isSelected
                ? "bg-black text-white border-black"
                : "bg-white text-gray-600 border-gray-300 hover:border-gray-500 hover:text-gray-900"
            }`}
          >
            {opt}
          </button>
        )
      })}
    </div>
  )
}

function SectionCard({ children, className = "" }) {
  return (
    <div className={`bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-5 ${className}`}>
      {children}
    </div>
  )
}

function SectionTitle({ step, label }) {
  return (
    <div className="flex items-center gap-3 mb-1">
      <span className="flex-shrink-0 w-7 h-7 rounded-full bg-black text-white text-xs font-bold flex items-center justify-center">
        {step}
      </span>
      <h2 className="text-base font-semibold text-gray-900">{label}</h2>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────

function CollaborationCreate() {
  const { user } = useAuth()
  const navigate = useNavigate()

  // ── Section 1
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [stage, setStage] = useState("Idea")

  // ── Section 2
  const [problem, setProblem] = useState("")
  const [solution, setSolution] = useState("")

  // ── Section 3
  const [lookingFor, setLookingFor] = useState([])
  const [iHave, setIHave] = useState([])
  const [iNeed, setINeed] = useState([])
  const [collabType, setCollabType] = useState("Open Discussion")
  const [requirementDesc, setRequirementDesc] = useState("")

  // ── Submit state
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")
  const [success, setSuccess] = useState("")

  const toggle = (setter, current, value) => {
    setter(
      current.includes(value)
        ? current.filter((v) => v !== value)
        : [...current, value]
    )
  }

  const handleSubmit = async () => {
    setError("")
    setSuccess("")

    if (!title.trim() || !description.trim()) {
      setError("Please fill in the Title and Short Description.")
      return
    }

    if (lookingFor.length === 0) {
      setError("Please select at least one option in 'Looking For'.")
      return
    }

    setLoading(true)

    const { error: dbErr } = await supabase.from("collaborations").insert([
      {
        user_id: user?.id,
        user_email: user?.email,
        title,
        description,
        stage,
        problem,
        solution,
        looking_for: lookingFor.join(","),
        i_have: iHave.join(","),
        i_need: iNeed.join(","),
        collab_type: collabType,
        requirement_desc: requirementDesc,
      },
    ])

    setLoading(false)

    if (dbErr) {
      setError("Failed to post: " + dbErr.message)
    } else {
      setSuccess("Collaboration posted successfully!")
      setTimeout(() => navigate("/collab"), 1500)
    }
  }

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">

        {/* ── Page header */}
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900">Post a Collaboration</h1>
          <p className="text-gray-500 mt-1 text-sm">
            Describe your idea and what kind of partner or collaborator you are looking for.
          </p>
        </div>

        <div className="space-y-5">

          {/* ── Section 1: Basics */}
          <SectionCard>
            <SectionTitle step="1" label="Collaboration Basics" />

            <div className="space-y-4">
              <div>
                <FormLabel>Title <span className="text-red-500">*</span></FormLabel>
                <FormInput
                  placeholder="e.g. Looking for a Tech Co-founder for EdTech Startup"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>

              <div>
                <FormLabel>Short Description <span className="text-red-500">*</span></FormLabel>
                <FormTextarea
                  placeholder="Briefly describe what this collaboration is about…"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>

              <div>
                <FormLabel>Stage</FormLabel>
                <FormSelect
                  value={stage}
                  onChange={(e) => setStage(e.target.value)}
                  options={["Idea", "Planning", "MVP"]}
                />
              </div>
            </div>
          </SectionCard>

          {/* ── Section 2: Idea */}
          <SectionCard>
            <SectionTitle step="2" label="The Idea" />

            <div className="space-y-4">
              <div>
                <FormLabel>Problem</FormLabel>
                <FormTextarea
                  placeholder="What problem does your startup or idea solve?"
                  value={problem}
                  onChange={(e) => setProblem(e.target.value)}
                />
              </div>

              <div>
                <FormLabel>Solution</FormLabel>
                <FormTextarea
                  placeholder="How are you solving it?"
                  value={solution}
                  onChange={(e) => setSolution(e.target.value)}
                />
              </div>
            </div>
          </SectionCard>

          {/* ── Section 3: Requirements — visually highlighted */}
          <SectionCard className="!bg-gray-50 !border-gray-300">
            <SectionTitle step="3" label="Collaborator Requirements" />

            <p className="text-xs text-gray-500 -mt-3">
              Select all that apply in each category.
            </p>

            {/* Looking For */}
            <div>
              <FormLabel>Looking For</FormLabel>
              <ChipGroup
                options={[
                  "Idea Partner",
                  "Technical Partner",
                  "Financial Partner",
                  "Business/Marketing Partner",
                  "Open to All",
                ]}
                selected={lookingFor}
                onToggle={(v) => toggle(setLookingFor, lookingFor, v)}
              />
            </div>

            <div className="border-t border-gray-200" />

            {/* What I Have */}
            <div>
              <FormLabel>What I Have</FormLabel>
              <ChipGroup
                options={["Idea", "Technical Skills", "Funding", "Team", "Just Interest"]}
                selected={iHave}
                onToggle={(v) => toggle(setIHave, iHave, v)}
              />
            </div>

            <div className="border-t border-gray-200" />

            {/* What I Need */}
            <div>
              <FormLabel>What I Need</FormLabel>
              <ChipGroup
                options={["Funding", "Technical Support", "Business Strategy", "Co-founder", "Team"]}
                selected={iNeed}
                onToggle={(v) => toggle(setINeed, iNeed, v)}
              />
            </div>

            <div className="border-t border-gray-200" />

            {/* Collab Type */}
            <div>
              <FormLabel>Collaboration Type</FormLabel>
              <FormSelect
                value={collabType}
                onChange={(e) => setCollabType(e.target.value)}
                options={["Equity-based", "Investment-based", "Partnership", "Open Discussion"]}
              />
            </div>

            {/* Requirement Description */}
            <div>
              <FormLabel>Requirement Description</FormLabel>
              <FormTextarea
                placeholder="Describe in detail what you expect from your collaborator — skills, time commitment, background, etc."
                value={requirementDesc}
                onChange={(e) => setRequirementDesc(e.target.value)}
                rows={4}
              />
            </div>
          </SectionCard>

          {/* ── Feedback messages */}
          {error && (
            <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              {error}
            </p>
          )}
          {success && (
            <p className="text-sm text-green-700 bg-green-50 border border-green-200 rounded-lg px-4 py-3">
              ✓ {success}
            </p>
          )}

          {/* ── Submit */}
          <div className="flex justify-end pb-10">
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="w-full sm:w-auto bg-black text-white px-10 py-3 rounded-lg font-medium hover:bg-gray-800 transition disabled:opacity-50"
            >
              {loading ? "Posting…" : "Post Collaboration"}
            </button>
          </div>

        </div>
      </div>
    </DashboardLayout>
  )
}

export default CollaborationCreate
