import { BrowserRouter, Route, Routes } from 'react-router-dom'
import JobForm from './components/JobForm.jsx'
import Navbar from './components/Navbar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Toast from './components/Toast.jsx'
import { useMe } from './hooks/useMe.js'
import About from './pages/About.jsx'
import Apply from './pages/Apply.jsx'
import Blog from './pages/Blog.jsx'
import BlogPost from './pages/BlogPost.jsx'
import CareerAdvice from './pages/CareerAdvice.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Employers from './pages/Employers.jsx'
import HelpCenter from './pages/HelpCenter.jsx'
import Home from './pages/Home.jsx'
import JobAlerts from './pages/JobAlerts.jsx'
import JobApplicants from './pages/JobApplicants.jsx'
import JobDetails from './pages/JobDetails.jsx'
import Jobs from './pages/Jobs.jsx'
import Login from './pages/Login.jsx'
import MyApplications from './pages/MyApplications.jsx'
import NotFound from './pages/NotFound.jsx'
import SavedJobs from './pages/SavedJobs.jsx'
import Signup from './pages/Signup.jsx'

function App() {
  // Restores the signed-in user from the httpOnly cookie on first load.
  useMe()

  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route path="/about" element={<About />} />
        <Route path="/help-center" element={<HelpCenter />} />
        <Route path="/blog" element={<Blog />} />
        <Route path="/blog/:slug" element={<BlogPost />} />
        <Route path="/employers" element={<Employers />} />
        <Route path="/career-advice" element={<CareerAdvice />} />
        <Route
          path="/saved-jobs"
          element={
            <ProtectedRoute role="seeker">
              <SavedJobs />
            </ProtectedRoute>
          }
        />
        <Route
          path="/job-alerts"
          element={
            <ProtectedRoute role="seeker">
              <JobAlerts />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute role="employer">
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/jobs/new"
          element={
            <ProtectedRoute role="employer">
              <JobForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/jobs/:id/edit"
          element={
            <ProtectedRoute role="employer">
              <JobForm />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/jobs/:id/applicants"
          element={
            <ProtectedRoute role="employer">
              <JobApplicants />
            </ProtectedRoute>
          }
        />
        <Route
          path="/apply/:jobId"
          element={
            <ProtectedRoute role="seeker">
              <Apply />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-applications"
          element={
            <ProtectedRoute role="seeker">
              <MyApplications />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Toast />
    </BrowserRouter>
  )
}

export default App
