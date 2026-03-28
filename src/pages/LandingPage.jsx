import Navbar from "../components/Navbar"
import Hero from "../components/Hero"
import ProblemSolution from "../components/ProblemSolution"
import Ideas from "../components/Ideas"
import Ecosystem from "../components/Ecosystem"
import Features from "../components/Features"
import HowItWorks from "../components/HowItWorks"
import CTA from "../components/CTA"

function LandingPage({ openSignup, openLogin }) {

  return (

    <div className="bg-white text-gray-900">

      <Navbar openSignup={openSignup} openLogin={openLogin} />

      <Hero openSignup={openSignup} />

      <ProblemSolution />

      <Ideas />

      <Ecosystem />

      <Features />

      <HowItWorks />

      <CTA openSignup={openSignup} />

    </div>

  )

}

export default LandingPage