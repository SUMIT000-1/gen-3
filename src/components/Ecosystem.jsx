import { motion } from "framer-motion";


function Ecosystem() {
  return (

    <section className="py-32 px-10 bg-gray-50 text-center">

      <h2 className="text-4xl font-semibold mb-20">
        The StartupNest Ecosystem
      </h2>

      <div className="relative flex items-center justify-center h-[400px]">

        {/* Center Node */}

        <motion.div
          animate={{ scale: [1, 1.08, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="absolute w-36 h-36 bg-black text-white rounded-full flex items-center justify-center text-lg font-semibold shadow-lg"
        >
          Startup
        </motion.div>

        {/* Founder */}

        <motion.div
          initial={{ opacity:0, x:-120 }}
          whileInView={{ opacity:1, x:-220 }}
          transition={{ duration:0.8 }}
          className="absolute bg-white border border-gray-300 rounded-full px-6 py-3 shadow"
        >
          Founder
        </motion.div>

        {/* Investor */}

        <motion.div
          initial={{ opacity:0, x:120 }}
          whileInView={{ opacity:1, x:220 }}
          transition={{ duration:0.8 }}
          className="absolute bg-white border border-gray-300 rounded-full px-6 py-3 shadow"
        >
          Investor
        </motion.div>

        {/* Developer */}

        <motion.div
          initial={{ opacity:0, y:-120 }}
          whileInView={{ opacity:1, y:-160 }}
          transition={{ duration:0.8 }}
          className="absolute bg-white border border-gray-300 rounded-full px-6 py-3 shadow"
        >
          Developer
        </motion.div>

        {/* Designer */}

        <motion.div
          initial={{ opacity:0, y:120 }}
          whileInView={{ opacity:1, y:160 }}
          transition={{ duration:0.8 }}
          className="absolute bg-white border border-gray-300 rounded-full px-6 py-3 shadow"
        >
          Designer
        </motion.div>

      </div>

    </section>
  )
}

export default Ecosystem