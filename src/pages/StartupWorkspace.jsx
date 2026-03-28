import { useState, useEffect } from "react"
import { useParams, useNavigate } from "react-router-dom"
import DashboardLayout from "../components/DashboardLayout"
import Spinner from "../components/Spinner"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

function StartupWorkspace() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()

  const [startup, setStartup] = useState(null)
  const [team, setTeam] = useState([])
  const [tasks, setTasks] = useState([])
  const [taskInput, setTaskInput] = useState("")

  const [messages, setMessages] = useState([])
  const [messageInput, setMessageInput] = useState("")
  
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchWorkspaceData = async () => {
      // 1. Fetch startup
      const { data: sData, error } = await supabase.from("startups").select("*").eq("id", id).single()
      if (error || !sData) {
        setLoading(false)
        return
      }

      setStartup(sData)

      // 2. Fetch team members
      const { data: teamData } = await supabase.from("team_members").select("*").eq("startup_id", id)
      
      // Auto-include founder in team list
      const founderInfo = { user_email: sData.founder_id === user?.id ? user.email : "Founder", role: "Founder" }
      setTeam([founderInfo, ...(teamData || [])])

      // 3. Fetch Tasks
      const { data: tData } = await supabase.from("workspace_tasks").select("*").eq("startup_id", id).order("created_at", { ascending: true })
      setTasks(tData || [])

      // 4. Fetch Messages
      const { data: mData } = await supabase.from("workspace_messages").select("*").eq("startup_id", id).order("created_at", { ascending: true })
      setMessages(mData || [])

      setLoading(false)
    }

    fetchWorkspaceData()

    // 5. Setup Realtime Subscriptions
    const messageSubscription = supabase
      .channel('public:workspace_messages')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'workspace_messages', filter: `startup_id=eq.${id}` },
        (payload) => {
          setMessages(prev => {
            // Avoid duplicates from optimistic UI
            const exists = prev.some(m => m.id === payload.new.id || (m.text === payload.new.text && m.user_email === payload.new.user_email && !m.id))
            if (!exists) return [...prev, payload.new]
            // Update optimistic message with real database row
            return prev.map(m => (!m.id && m.text === payload.new.text && m.user_email === payload.new.user_email) ? payload.new : m)
          })
        }
      )
      .subscribe()

    const taskSubscription = supabase
      .channel('public:workspace_tasks')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'workspace_tasks', filter: `startup_id=eq.${id}` },
        (payload) => {
          setTasks(prev => {
            const exists = prev.some(t => t.id === payload.new.id || (t.text === payload.new.text && !t.id))
            if (!exists) return [...prev, payload.new]
            return prev.map(t => (!t.id && t.text === payload.new.text) ? payload.new : t)
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(messageSubscription)
      supabase.removeChannel(taskSubscription)
    }
  }, [id, user])

  const addTask = async () => {
    if(!taskInput.trim()) return
    
    // Optimistic UI
    const newTask = { text: taskInput, startup_id: id, created_at: new Date().toISOString() }
    setTasks(prev => [...prev, newTask])
    setTaskInput("")

    await supabase.from("workspace_tasks").insert([{ startup_id: id, text: newTask.text }])
  }

  const sendMessage = async () => {
    if(!messageInput.trim()) return
    
    const newMsg = {
      text: messageInput,
      user_email: user.email,
      startup_id: id,
      created_at: new Date().toISOString()
    }
    
    setMessages(prev => [...prev, newMsg])
    setMessageInput("")

    await supabase.from("workspace_messages").insert([{
      startup_id: id,
      user_email: user.email,
      text: newMsg.text
    }])
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex justify-center items-center h-[50vh]">
          <Spinner size="lg" />
        </div>
      </DashboardLayout>
    )
  }

  if (!startup) {
    return (
      <DashboardLayout>
        <p className="text-center text-red-500 font-bold mt-20">Access Denied or Workspace not found.</p>
      </DashboardLayout>
    )
  }

  return(
    <DashboardLayout>
      
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={() => navigate('/workspace')} 
          className="bg-white border border-gray-200 text-gray-600 hover:bg-gray-50 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm transition"
        >
          ← Hub
        </button>
        <h1 className="text-3xl font-bold text-gray-900">
          {startup.name} <span className="text-gray-400 font-medium text-xl">Workspace</span>
        </h1>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">

        {/* LEFT PANEL */}
        <div className="flex flex-col gap-6">

          {/* TEAM */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200">
            <h2 className="text-xl font-bold mb-4">
              Team Roster
            </h2>

            <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
              {team.map((member,i)=>(
                <div key={i} className="flex flex-col items-center justify-center min-w-[80px] bg-gray-50 p-3 rounded-2xl border border-gray-100 shrink-0 shadow-sm">
                  <img
                    src={`https://ui-avatars.com/api/?name=${member.user_email}&background=random`}
                    className="w-12 h-12 rounded-full mb-2 shadow-sm"
                    alt="avatar"
                  />
                  <div className="w-full text-center overflow-hidden">
                    <p className="font-bold text-gray-900 text-xs truncate" title={member.user_email}>
                      {member.user_email.split('@')[0]}
                    </p>
                    <p className="text-[10px] uppercase font-bold text-blue-600 mt-0.5 truncate uppercase">
                      {member.role === "Founder" ? "👑 Founder" : member.role}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* TASKS */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex-1 flex flex-col min-h-[300px]">
            <h2 className="text-xl font-bold mb-4">
              Action Board
            </h2>
            
            <div className="flex flex-col gap-2 flex-1 overflow-y-auto mb-4 pr-2 custom-scrollbar">
              {tasks.length === 0 ? (
                <div className="text-gray-400 text-sm font-medium h-full flex items-center justify-center italic bg-gray-50 rounded-xl border border-dashed border-gray-200">
                  No tasks assigned yet.
                </div>
              ) : (
                tasks.map((task,i)=>(
                  <div key={i} className="bg-gray-50 p-3 rounded-xl border border-gray-100 text-gray-800 text-sm font-medium flex items-start gap-3 shadow-sm">
                    <div className="w-5 h-5 rounded border-2 border-gray-300 shrink-0 mt-0.5" />
                    <span className="leading-snug">{task.text}</span>
                  </div>
                ))
              )}
            </div>

            <div className="flex gap-2 mt-auto">
              <input
                value={taskInput}
                onChange={(e)=>setTaskInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTask()}
                placeholder="What needs to be done?"
                className="border border-gray-300 p-2.5 rounded-xl text-sm w-full focus:ring-2 focus:ring-black outline-none"
              />
              <button
                onClick={addTask}
                className="bg-black text-white px-5 rounded-xl font-bold shadow hover:bg-gray-800 transition"
              >
                +
              </button>
            </div>
          </div>
        </div>

        {/* CHAT */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col h-[650px] overflow-hidden">
          <h2 className="text-xl font-bold mb-4">
            Team Chat
          </h2>
          <div className="flex-1 overflow-y-auto mb-4 space-y-4 pr-2 custom-scrollbar flex flex-col justify-end">
            
            {messages.length === 0 ? (
              <div className="text-gray-400 text-sm text-center italic mb-10 bg-gray-50 py-10 rounded-2xl border border-dashed border-gray-200 font-medium">
                 Be the first to say hello to the team!
              </div>
            ) : (
              <div className="space-y-4 mt-auto">
                {messages.map((msg,i)=>(
                  <div key={i} className={`p-4 rounded-2xl w-fit max-w-[85%] shadow-sm ${msg.user_email === user?.email ? 'bg-blue-600 text-white self-end ml-auto rounded-br-sm' : 'bg-gray-100 text-gray-900 border border-gray-200 rounded-bl-sm'}`}>
                    {msg.user_email !== user?.email && (
                      <p className="text-[10px] font-bold opacity-60 uppercase mb-1">{msg.user_email}</p>
                    )}
                    <p className="text-sm font-medium leading-relaxed">{msg.text}</p>
                    <span className="text-[10px] font-bold opacity-50 block mt-2 text-right">
                      {new Date(msg.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex gap-2 pt-4 border-t border-gray-100">
            <input
              value={messageInput}
              onChange={(e)=>setMessageInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendMessage()}
              placeholder="Type your message..."
              className="border border-gray-300 p-3 rounded-xl text-sm w-full focus:ring-2 focus:ring-black outline-none"
            />
            <button
              onClick={sendMessage}
              className="bg-black hover:bg-gray-800 text-white px-6 rounded-xl font-bold shadow transition"
            >
              Send
            </button>
          </div>
        </div>

      </div>
    </DashboardLayout>
  )
}

export default StartupWorkspace
