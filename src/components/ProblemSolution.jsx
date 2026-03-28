import { Users, Search, Lightbulb, Link, Compass, Rocket } from "lucide-react"
import { motion } from "framer-motion";

function ProblemSolution() {

  const problems = [
    {
      icon: <Users size={28} />,
      title: "Founders lack teams",
      text: "Many founders have strong ideas but struggle to find the right people."
    },
    {
      icon: <Search size={28} />,
      title: "Talent lacks startups",
      text: "Talented individuals cannot easily discover early-stage startups."
    },
    {
      icon: <Lightbulb size={28} />,
      title: "Ideas lack execution",
      text: "Great ideas fail because the right collaborators never meet."
    }
  ]

  const solutions = [
    {
      icon: <Link size={28} />,
      title: "Connect builders",
      text: "StartupNest connects founders with talented collaborators."
    },
    {
      icon: <Compass size={28} />,
      title: "Discover startups",
      text: "Job seekers explore real startup opportunities."
    },
    {
      icon: <Rocket size={28} />,
      title: "Launch together",
      text: "Ideas turn into real startups through collaboration."
    }
  ]

  return (

    <section className="py-32 px-10 bg-gray-50">

      <h2 className="text-4xl font-semibold text-center mb-20">
        Why StartupNest Exists
      </h2>

      <div className="grid md:grid-cols-2 gap-16">

        {/* Problems */}

        <motion.div
          initial={{ opacity:0, x:-60 }}
          whileInView={{ opacity:1, x:0 }}
          transition={{ duration:0.7 }}
        >

          <h3 className="text-2xl font-semibold mb-8 text-red-500">
            The Problem
          </h3>

          <div className="flex flex-col gap-6">

            {problems.map((item, index) => (

              <motion.div
                key={index}
                whileHover={{ y:-6 }}
                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition flex gap-4 items-start"
              >

                <div className="text-red-500">
                  {item.icon}
                </div>

                <div>
                  <h4 className="font-semibold mb-1">
                    {item.title}
                  </h4>

                  <p className="text-gray-600 text-sm">
                    {item.text}
                  </p>
                </div>

              </motion.div>

            ))}

          </div>

        </motion.div>

        {/* Solutions */}

        <motion.div
          initial={{ opacity:0, x:60 }}
          whileInView={{ opacity:1, x:0 }}
          transition={{ duration:0.7 }}
        >

          <h3 className="text-2xl font-semibold mb-8 text-green-600">
            The Solution
          </h3>

          <div className="flex flex-col gap-6">

            {solutions.map((item, index) => (

              <motion.div
                key={index}
                whileHover={{ y:-6 }}
                className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition flex gap-4 items-start"
              >

                <div className="text-green-600">
                  {item.icon}
                </div>

                <div>
                  <h4 className="font-semibold mb-1">
                    {item.title}
                  </h4>

                  <p className="text-gray-600 text-sm">
                    {item.text}
                  </p>
                </div>

              </motion.div>

            ))}

          </div>

        </motion.div>

      </div>

    </section>

  )
}

export default ProblemSolution