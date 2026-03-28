import { motion } from "framer-motion";


function HowItWorks() {

  const steps = [
    {
      title: "Create Your Profile",
      text: "Sign up as a job seeker, founder, or collaborator and showcase your skills and interests.",
      image: "https://images.unsplash.com/photo-1522202176988-66273c2fd55f"
    },
    {
      title: "Connect With Startups",
      text: "Discover startups, projects, and opportunities that match your passion and expertise.",
      image: "https://images.unsplash.com/photo-1552664730-d307ca884978"
    },
    {
      title: "Build and Grow Together",
      text: "Collaborate with talented people, launch ideas, and grow innovative startups.",
      image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d"
    }
  ]

  return (
    <section className="py-32 px-10">

      <h2 className="text-4xl font-semibold text-center mb-24">
        How StartupNest Works
      </h2>

      <div className="flex flex-col gap-32">

        {steps.map((step, index) => (

          <div
            key={index}
            className={`flex flex-col md:flex-row items-center gap-12 ${
              index % 2 === 1 ? "md:flex-row-reverse" : ""
            }`}
          >

            <motion.img
              src={step.image}
              alt=""
              initial={{ opacity:0, x: index % 2 === 0 ? -80 : 80 }}
              whileInView={{ opacity:1, x:0 }}
              transition={{ duration:0.8 }}
              className="w-full md:w-1/2 rounded-xl shadow-lg"
            />

            <motion.div
              initial={{ opacity:0, x: index % 2 === 0 ? 80 : -80 }}
              whileInView={{ opacity:1, x:0 }}
              transition={{ duration:0.8 }}
              className="md:w-1/2"
            >

              <h3 className="text-2xl font-semibold mb-4">
                {step.title}
              </h3>

              <p className="text-gray-600 text-lg">
                {step.text}
              </p>

            </motion.div>

          </div>

        ))}

      </div>

    </section>
  )
}

export default HowItWorks