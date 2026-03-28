import { useNavigate } from "react-router-dom"
import { motion } from "framer-motion";

function StartupCard({ startup, children }) {

  const navigate = useNavigate()

  const goToDetails = () => {
    navigate(`/startup/${startup.id}`) // FIXED BUG: navigates by ID
  }

  return (

    <motion.div
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{
        scale: 1.03,
        boxShadow: "0px 10px 30px rgba(0,0,0,0.15)"
      }}
      transition={{ duration: 0.4 }}
      className="bg-white rounded-xl overflow-hidden border flex flex-col justify-between"
    >

      <div>
        <img
          src={startup.image || `https://ui-avatars.com/api/?name=${startup.name}&background=random`}
          className="w-full h-40 object-cover"
        />

        <div className="p-6">
          <h2 className="text-xl font-semibold mb-2">
            {startup.name}
          </h2>

          <p className="text-gray-600 mb-4 text-sm line-clamp-2">
            {startup.description || startup.vision}
          </p>

          {startup.stipend && (
            <div className="mb-3">
              <span className="bg-green-100 text-green-800 text-xs font-bold px-2.5 py-1 rounded">
                {startup.stipend}
              </span>
            </div>
          )}

          {startup.required_skills && startup.required_skills.length > 0 && (
            <div className="flex gap-1 flex-wrap mb-4">
              {startup.required_skills.slice(0, 3).map((skill, index) => (
                <span key={index} className="bg-gray-100 border border-gray-200 text-gray-700 text-[10px] uppercase font-bold px-2 py-0.5 rounded">
                  {skill}
                </span>
              ))}
              {startup.required_skills.length > 3 && (
                <span className="text-gray-400 text-[10px] uppercase font-bold px-1 py-0.5 border border-transparent">
                  +{startup.required_skills.length - 3} more
                </span>
              )}
            </div>
          )}

          {children}

        </div>
      </div>

      <div className="p-6 pt-0 mt-auto border-t border-gray-50 flex justify-between items-center">
        <button
          onClick={goToDetails}
          className="mt-4 text-black font-semibold text-sm hover:text-gray-600 transition"
        >
          View Details →
        </button>
      </div>

    </motion.div>

  )

}

export default StartupCard