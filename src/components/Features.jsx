import { motion } from "framer-motion";


function Features() {

  const features = [
    {
      title: "Find Startup Opportunities",
      text: "Explore startups looking for talented individuals and apply for roles that match your skills."
    },
    {
      title: "Discover Collaborators",
      text: "Connect with founders, investors, and builders to turn ideas into real businesses."
    },
    {
      title: "Launch Your Own Startup",
      text: "Share your idea, build your team, and grow your startup through StartupNest."
    }
  ]

  return (
    <section className="py-28 px-10 bg-gray-50">

      <motion.h2
        initial={{ opacity:0, y:30 }}
        whileInView={{ opacity:1, y:0 }}
        transition={{ duration:0.6 }}
        className="text-4xl font-semibold text-center mb-16"
      >
        What You Can Do With StartupNest
      </motion.h2>

      <div className="flex flex-wrap justify-center gap-10">

        {features.map((feature, index) => (

          <motion.div
            key={index}
            initial={{ opacity:0, y:40 }}
            whileInView={{ opacity:1, y:0 }}
            transition={{ duration:0.6, delay:index * 0.2 }}
            whileHover={{ y:-8 }}
            className="bg-white p-8 rounded-xl shadow-md w-80 border border-gray-200"
          >

            <h3 className="text-xl font-semibold mb-3">
              {feature.title}
            </h3>

            <p className="text-gray-600">
              {feature.text}
            </p>

          </motion.div>

        ))}

      </div>

    </section>
  )
}

export default Features