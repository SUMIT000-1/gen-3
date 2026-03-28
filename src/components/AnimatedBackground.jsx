import { motion } from "framer-motion";


function AnimatedBackground() {

  return (
    <div className="fixed inset-0 overflow-hidden -z-10">

      <motion.div
        animate={{
          x: [0, 150, -150, 0],
          y: [0, -100, 100, 0],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute w-[500px] h-[500px] bg-blue-400 opacity-30 rounded-full blur-[180px]"
        style={{ top: "10%", left: "20%" }}
      />

      <motion.div
        animate={{
          x: [0, -150, 150, 0],
          y: [0, 100, -100, 0],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute w-[500px] h-[500px] bg-purple-700 opacity-30 rounded-full blur-[180px]"
        style={{ bottom: "10%", right: "20%" }}
      />

    </div>
  )

}

export default AnimatedBackground