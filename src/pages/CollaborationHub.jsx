import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import DashboardLayout from "../components/DashboardLayout"
import EmptyState from "../components/EmptyState"
import Spinner from "../components/Spinner"
import { supabase } from "../supabaseClient"
import { useAuth } from "../context/AuthContext"

function CollaborationHub() {
  const navigate = useNavigate()
  const { user } = useAuth()
  
  const [activeTab, setActiveTab] = useState("startups") // 'startups' | 'posts'
  
  const [startups, setStartups] = useState([])
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      
      // Fetch startups
      let sQuery = supabase.from("startups").select("*")
      if (user) sQuery = sQuery.neq("founder_id", user.id)
      const { data: sData } = await sQuery

      // Fetch collaborations
      const { data: pData } = await supabase
        .from("collaborations")
        .select("*")
        .order("created_at", { ascending: false })

      if (sData) setStartups(sData)
      if (pData) setPosts(pData)
      
      setLoading(false)
    }
    
    fetchData()
  }, [user])

  const handleApplyStartup = (startupId) => {
    navigate(`/startup/${startupId}`)
  }

  const handleConnectPost = (email) => {
    // For MVP, just pop open user's mail client
    window.location.href = `mailto:${email}?subject=Collaboration%20Inquiry%20via%20StartupNest`
  }

  return (
    <DashboardLayout>
      <div className="max-w-7xl mx-auto space-y-8">
        
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Collaboration Hub</h1>
            <p className="text-gray-500">Discover startups or find partners for your idea.</p>
          </div>
          
          <button
            onClick={() => navigate("/collab/create")}
            className="shrink-0 bg-black text-white px-6 py-3 rounded-lg text-sm font-bold shadow-md hover:bg-gray-800 transition"
          >
            + Post Collaboration
          </button>
        </div>

        {/* CUSTOM TABS */}
        <div className="flex gap-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("startups")}
            className={`pb-3 text-sm font-bold uppercase tracking-wider transition-colors relative ${
              activeTab === "startups" ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            Startups Looking for Team
            {activeTab === "startups" && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />
            )}
          </button>
          
          <button
            onClick={() => setActiveTab("posts")}
            className={`pb-3 text-sm font-bold uppercase tracking-wider transition-colors relative ${
              activeTab === "posts" ? "text-gray-900" : "text-gray-400 hover:text-gray-600"
            }`}
          >
            Collaborator Posts
            {activeTab === "posts" && (
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-black" />
            )}
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center items-center h-[40vh]">
            <Spinner />
          </div>
        ) : (
          <div>
            {/* STARTUPS TAB */}
            {activeTab === "startups" && (
              <>
                {startups.length === 0 ? (
                  <EmptyState icon="🏢" title="No startups available right now." />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {startups.map((startup) => (
                      <div key={startup.id} className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition">
                        
                        <div className="flex-1 mb-6">
                          <h2 className="text-xl font-bold text-gray-900 mb-2">{startup.name}</h2>
                          <div className="flex gap-2 flex-wrap mb-4">
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                              {startup.stage}
                            </span>
                            <span className="text-[10px] font-bold uppercase tracking-wider bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                              Team: {startup.team_size}
                            </span>
                            {startup.stipend && (
                              <span className="text-[10px] font-bold uppercase tracking-wider bg-green-50 text-green-700 px-2 py-0.5 rounded">
                                {startup.stipend}
                              </span>
                            )}
                          </div>
                          <p className="text-gray-600 text-sm line-clamp-3">
                            {startup.description || startup.vision}
                          </p>
                        </div>
          
                        <div className="grid grid-cols-2 gap-3 mt-auto">
                          <button
                            onClick={() => handleApplyStartup(startup.id)}
                            className="col-span-2 bg-gray-900 hover:bg-black text-white px-4 py-2.5 rounded-xl transition text-sm font-bold shadow-sm"
                          >
                            View & Apply
                          </button>
                        </div>

                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {/* COLLAB POSTS TAB */}
            {activeTab === "posts" && (
              <>
                {posts.length === 0 ? (
                  <EmptyState icon="🤝" title="No collaboration posts yet." subtitle="Be the first to post an idea!" />
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {posts.map((post) => (
                      <div key={post.id} className="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition relative overflow-hidden">
                        
                        {/* Decorative background shape */}
                        <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-50 rounded-full blur-2xl pointer-events-none" />

                        <div className="flex-1 mb-6 relative z-10">
                          <h2 className="text-xl font-bold text-gray-900 mb-1">{post.title}</h2>
                          <p className="text-xs font-bold text-blue-600 uppercase tracking-wider mb-4">
                            {post.collab_type} • {post.stage}
                          </p>
                          <p className="text-gray-600 text-sm mb-6 leading-relaxed">
                            {post.description}
                          </p>

                          {post.looking_for && (
                            <div className="mb-4 space-y-2">
                              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Looking For</p>
                              <div className="flex flex-wrap gap-2">
                                {post.looking_for.split(",").map((item, i) => (
                                  <span key={i} className="text-xs font-bold bg-blue-50 text-blue-700 border border-blue-100 px-3 py-1 rounded-full">
                                    {item}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>

                        <div className="pt-5 border-t border-gray-100 mt-auto flex items-center justify-between relative z-10">
                          <div className="text-xs text-gray-500 font-medium">
                            Posted by: <span className="text-gray-900 font-bold">{post.user_email}</span>
                          </div>
                          
                          {user?.email !== post.user_email ? (
                            <button
                              onClick={() => handleConnectPost(post.user_email)}
                              className="bg-black text-white px-5 py-2 rounded-lg text-sm font-bold shadow hover:bg-gray-800 transition"
                            >
                              Connect
                            </button>
                          ) : (
                            <span className="text-xs font-bold text-gray-400 uppercase">Your Post</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
        )}

      </div>
    </DashboardLayout>
  )
}

export default CollaborationHub