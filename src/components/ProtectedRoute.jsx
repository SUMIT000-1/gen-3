import { useAuth } from "../context/AuthContext"
import { Navigate } from "react-router-dom"
import Spinner from "./Spinner"

function ProtectedRoute({ children, allowUnonboarded = false }) {

  const { user, profile, loading } = useAuth()

  // While checking session, show nothing (or a spinner)
  if (loading || (user && profile === null)) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-gray-400">
        <Spinner />
        <p className="mt-4 text-sm">Loading...</p>
      </div>
    )
  }

  // If not logged in, redirect to landing page
  if (!user) {
    return <Navigate to="/" replace />
  }

  // If logged in but not onboarded, redirect to /onboarding
  if (!allowUnonboarded && profile && !profile.is_onboarded) {
    return <Navigate to="/onboarding" replace />
  }

  // If onboarded but trying to access /onboarding, redirect to home
  if (allowUnonboarded && profile && profile.is_onboarded) {
    const homePath = profile.role === "business" ? "/business" : profile.role === "collab" ? "/collab" : "/employee"
    return <Navigate to={homePath} replace />
  }

  return children

}

export default ProtectedRoute
