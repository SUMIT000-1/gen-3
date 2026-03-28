import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

function Hero({ openSignup }) {
  const { user, profile } = useAuth();
  const navigate = useNavigate();

  const handlePrimaryAction = () => {
    if (user) {
      if (profile?.role === "business") navigate("/business");
      else navigate("/employee");
    } else {
      openSignup();
    }
  };

  const handleSecondaryAction = () => {
    if (user) {
      if (profile?.role === "business") navigate("/create-startup");
      else navigate("/collab");
    } else {
      openSignup();
    }
  };

  return (
    <section className="relative flex flex-col items-center justify-center text-center min-h-[85vh] px-6 overflow-hidden bg-gradient-to-b from-white via-gray-50 to-white">
      {/* Soft radial glow */}
      <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_top,rgba(99,102,241,0.15),transparent_60%)]"></div>

      {/* Floating background shapes */}
      <motion.div
        animate={{ y: [0, -40, 0] }}
        transition={{ duration: 6, repeat: Infinity }}
        className="absolute top-20 left-20 w-40 h-40 bg-blue-200 rounded-full blur-3xl opacity-40"
      />
      <motion.div
        animate={{ y: [0, 50, 0] }}
        transition={{ duration: 7, repeat: Infinity }}
        className="absolute bottom-20 right-20 w-56 h-56 bg-purple-200 rounded-full blur-3xl opacity-40"
      />
      <motion.div
        animate={{ x: [0, 40, 0] }}
        transition={{ duration: 8, repeat: Infinity }}
        className="absolute top-40 right-40 w-32 h-32 bg-pink-200 rounded-full blur-2xl opacity-40"
      />

      {/* Hero content */}
      <motion.h1
        initial={{ opacity:0, y:40 }}
        animate={{ opacity:1, y:0 }}
        transition={{ duration:0.8 }}
        className="text-6xl font-bold mb-6 leading-tight relative"
      >
        Build the Future of Startups
      </motion.h1>

      <motion.p
        initial={{ opacity:0 }}
        animate={{ opacity:1 }}
        transition={{ delay:0.3 }}
        className="max-w-xl text-gray-600 text-lg relative"
      >
        StartupNest connects founders, collaborators, and talented individuals
        to build innovative companies together.
      </motion.p>

      <motion.div
        initial={{ opacity:0 }}
        animate={{ opacity:1 }}
        transition={{ delay:0.6 }}
        className="mt-8 flex gap-4 relative"
      >
        <button
          onClick={handlePrimaryAction}
          className="px-6 py-3 bg-black text-white rounded-lg hover:bg-gray-800 transition font-bold shadow-md"
        >
          {user ? "Go to Dashboard" : "Explore Platform"}
        </button>

        <button
          onClick={handleSecondaryAction}
          className="px-6 py-3 border-2 border-gray-900 rounded-lg hover:bg-gray-100 transition font-bold bg-white"
        >
          {user ? (profile?.role === "business" ? "Create a Startup" : "Find Startups") : "Start a Startup"}
        </button>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 12, 0] }}
        transition={{ duration: 1.5, repeat: Infinity }}
        className="absolute bottom-10 text-gray-500 text-2xl"
      >
        ↓
      </motion.div>
    </section>
  )
}

export default Hero