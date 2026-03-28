import { motion } from "framer-motion";


function Ideas() {

  const ideas = [
    "AI Health Tracker",
    "Eco-Friendly Candle Brand",
    "Urban Vertical Farming",
    "Smart Study Planner",
    "Local Farmer Marketplace",
    "AI Fitness Coach"
  ]

  return (
    <><div className="w-full overflow-hidden leading-none">
          <svg
              viewBox="0 0 1440 100"
              className="w-full h-24 fill-gray-50"
              preserveAspectRatio="none"
          >
              <path d="M0,0 C400,100 1040,0 1440,80 L1440,0 L0,0 Z"></path>
          </svg>
      </div><section className="py-32 px-10 text-center">

              <h2 className="text-4xl font-semibold mb-16">
                  Startup Ideas Are Everywhere
              </h2>

              <div className="flex flex-wrap justify-center gap-8">

                  {ideas.map((idea, index) => (

                      <motion.div
                          key={index}
                          animate={{ y: [0, -10, 0] }}
                          transition={{
                              duration: 4,
                              repeat: Infinity,
                              delay: index * 0.5
                          }}
                          whileHover={{ y: -12 }}
                          className="bg-white border border-gray-200 shadow-md rounded-xl px-8 py-6 w-64 hover:shadow-lg transition"
                      >

                          <p className="font-medium">
                              {idea}
                          </p>

                      </motion.div>

                  ))}

              </div>

          </section></>

  )
}

export default Ideas