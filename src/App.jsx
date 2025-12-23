import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import Login from './pages/Login'
import Register from './pages/Register'
import Chatbot from './components/Chatbot'

// Student pages
import Dashboard from './pages/Dashboard'
import Profile from './pages/Profile'
import CreateApplication from './pages/CreateApplication'
import UploadDocuments from './pages/UploadDocuments'
import MyApplications from './pages/MyApplications'
import Notifications from './pages/Notifications'
import Layout from './components/Layout'

// Admin pages
import AdminDashboard from './pages/admin/AdminDashboard'
import UserManagement from './pages/admin/UserManagement'
import RoleManagement from './pages/admin/RoleManagement'
import AdminStatistics from './pages/admin/AdminStatistics'
import SystemSettings from './pages/admin/SystemSettings'
import AdminLayout from './components/admin/AdminLayout'

// Advisor pages
import AdvisorDashboard from './pages/advisor/AdvisorDashboard'
import ApplicationApprovals from './pages/advisor/ApplicationApprovals'
import ReportReview from './pages/advisor/ReportReview'
import InternshipLogbook from './pages/advisor/InternshipLogbook'
import AdvisorStatistics from './pages/advisor/AdvisorStatistics'
import AdvisorLayout from './components/advisor/AdvisorLayout'

// Company pages
import CompanyDashboard from './pages/company/CompanyDashboard'
import CompanyApplications from './pages/company/CompanyApplications'
import CompanyApproved from './pages/company/CompanyApproved'
import CompanyLayout from './components/company/CompanyLayout'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [userRole, setUserRole] = useState(null)

  useEffect(() => {
    // Check if user is logged in
    const token = localStorage.getItem('token')
    const role = localStorage.getItem('role')
    if (token && role) {
      setIsAuthenticated(true)
      setUserRole(role)
    }
  }, [])

  const handleLogin = (role) => {
    setIsAuthenticated(true)
    setUserRole(role)
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    localStorage.removeItem('role')
    setIsAuthenticated(false)
    setUserRole(null)
  }

  const getDefaultRoute = (role) => {
    switch(role) {
      case 'admin':
        return '/admin/dashboard'
      case 'advisor':
        return '/advisor/dashboard'
      case 'company':
        return '/company/dashboard'
      default:
        return '/dashboard'
    }
  }

  return (
    <Router>
      <Routes>
        <Route 
          path="/" 
          element={
            isAuthenticated ? (
              <Navigate to={getDefaultRoute(userRole)} replace />
            ) : (
              <Navigate to="/login" replace />
            )
          } 
        />
        <Route 
          path="/login" 
          element={
            isAuthenticated ? (
              <Navigate to={getDefaultRoute(userRole)} replace />
            ) : (
              <Login onLogin={handleLogin} />
            )
          } 
        />
        <Route 
          path="/register" 
          element={
            isAuthenticated ? (
              <Navigate to={getDefaultRoute(userRole)} replace />
            ) : (
              <Register />
            )
          } 
        />
        
        {/* Student Routes */}
        <Route
          path="/*"
          element={
            isAuthenticated && userRole === 'student' ? (
              <Layout onLogout={handleLogout} />
            ) : !isAuthenticated ? (
              <Navigate to="/login" replace />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        >
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="profile" element={<Profile />} />
          <Route path="create-application" element={<CreateApplication />} />
          <Route path="upload-documents" element={<UploadDocuments />} />
          <Route path="my-applications" element={<MyApplications />} />
          <Route path="notifications" element={<Notifications />} />
          <Route index element={<Navigate to="dashboard" replace />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin/*"
          element={
            isAuthenticated && userRole === 'admin' ? (
              <AdminLayout onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" />
            )
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManagement />} />
          <Route path="roles" element={<RoleManagement />} />
          <Route path="statistics" element={<AdminStatistics />} />
          <Route path="settings" element={<SystemSettings />} />
        </Route>

        {/* Advisor Routes */}
        <Route
          path="/advisor/*"
          element={
            isAuthenticated && userRole === 'advisor' ? (
              <AdvisorLayout onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" />
            )
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdvisorDashboard />} />
          <Route path="approvals" element={<ApplicationApprovals />} />
          <Route path="reports" element={<ReportReview />} />
          <Route path="logbooks" element={<InternshipLogbook />} />
          <Route path="statistics" element={<AdvisorStatistics />} />
        </Route>

        {/* Company Routes */}
        <Route
          path="/company/*"
          element={
            isAuthenticated && userRole === 'company' ? (
              <CompanyLayout onLogout={handleLogout} />
            ) : (
              <Navigate to="/login" />
            )
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<CompanyDashboard />} />
          <Route path="applications" element={<CompanyApplications />} />
          <Route path="approved" element={<CompanyApproved />} />
        </Route>

        {/* Default redirect */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      
      {/* Chatbot - Only show when authenticated */}
      {isAuthenticated && <Chatbot />}
    </Router>
  )
}

export default App
