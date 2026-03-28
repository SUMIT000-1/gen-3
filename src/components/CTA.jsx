import { motion } from "framer-motion";


function CTA() {
  return (
    <section className="py-32 px-10 bg-gradient-to-r from-gray-100 to-gray-200 text-center">

      <motion.h2
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-4xl font-semibold mb-6"
      >
        Start Your Startup Journey Today
      </motion.h2>

      <motion.p
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-gray-600 text-lg max-w-xl mx-auto mb-10"
      >
        Join StartupNest to discover opportunities, collaborate with innovators,
        and turn great ideas into successful startups.
      </motion.p>

      <motion.button
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="px-8 py-4 bg-black text-white rounded-lg hover:bg-gray-800 transition"
      >
        Join StartupNest
      </motion.button>

    </section>
  )
}

export default CTA