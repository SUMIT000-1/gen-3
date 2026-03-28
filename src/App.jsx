import { BrowserRouter, Routes, Route } from "react-router-dom"
import { useState } from "react"

import { AuthProvider } from "./context/AuthContext"
import ProtectedRoute from "./components/ProtectedRoute"

import LandingPage from "./pages/LandingPage"
import EmployeeDashboard from "./pages/EmployeeDashboard"
import BusinessDashboard from "./pages/BusinessDashboard"
import CollaborationHub from "./pages/CollaborationHub"
import StartupDetails from "./pages/StartupDetails"
import ApplicationsPage from "./pages/ApplicationsPage"
import StartupTeam from "./pages/StartupTeam"
import Workspace from "./pages/Workspace"
import StartupWorkspace from "./pages/StartupWorkspace"
import ProfilePage from "./pages/ProfilePage"
import CreateStartup from "./pages/CreateStartup"
import OnboardingPage from "./pages/OnboardingPage"
import FounderApplications from "./pages/FounderApplications"
import CollaborationCreate from "./pages/CollaborationCreate"

import SignupModal from "./components/SignupModal"
import LoginModal from "./components/LoginModal"

function App() {

  const [isSignupOpen, setIsSignupOpen] = useState(false)
  const [isLoginOpen, setIsLoginOpen] = useState(false)

  return (

    <BrowserRouter>
      <AuthProvider>

        {/* Modals */}
        <SignupModal
          isOpen={isSignupOpen}
          onClose={() => setIsSignupOpen(false)}
        />
        <LoginModal
          isOpen={isLoginOpen}
          onClose={() => setIsLoginOpen(false)}
        />

        <Routes>

          {/* Public — Landing page */}
          <Route
            path="/"
            element={
              <LandingPage
                openSignup={() => setIsSignupOpen(true)}
                openLogin={() => setIsLoginOpen(true)}
              />
            }
          />

          {/* Protected — Dashboards */}
          <Route path="/employee" element={
            <ProtectedRoute><EmployeeDashboard /></ProtectedRoute>
          } />
          <Route path="/business" element={
            <ProtectedRoute><BusinessDashboard /></ProtectedRoute>
          } />

          {/* Protected — Onboarding */}
          <Route path="/onboarding" element={
            <ProtectedRoute allowUnonboarded={true}><OnboardingPage /></ProtectedRoute>
          } />

          {/* Protected — Core Features */}
          <Route path="/collab" element={
            <ProtectedRoute><CollaborationHub /></ProtectedRoute>
          } />
          <Route path="/collab/create" element={
            <ProtectedRoute><CollaborationCreate /></ProtectedRoute>
          } />
          <Route path="/startup/:id" element={
            <ProtectedRoute><StartupDetails /></ProtectedRoute>
          } />
          <Route path="/create-startup" element={
            <ProtectedRoute><CreateStartup /></ProtectedRoute>
          } />

          {/* Protected — Applications */}
          <Route path="/applications" element={
            <ProtectedRoute><ApplicationsPage /></ProtectedRoute>
          } />
          <Route path="/applications-received" element={
            <ProtectedRoute><FounderApplications /></ProtectedRoute>
          } />

          {/* Protected — Team & Workspace */}
          <Route path="/team" element={
            <ProtectedRoute><StartupTeam /></ProtectedRoute>
          } />
          <Route path="/workspace" element={
            <ProtectedRoute><Workspace /></ProtectedRoute>
          } />
          <Route path="/workspace/:id" element={
            <ProtectedRoute><StartupWorkspace /></ProtectedRoute>
          } />

          {/* Protected — Profile */}
          <Route path="/profile" element={
            <ProtectedRoute><ProfilePage /></ProtectedRoute>
          } />

        </Routes>

      </AuthProvider>
    </BrowserRouter>

  )

}

export default App