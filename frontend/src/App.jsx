import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './routes/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import DashboardLayout from './layouts/DashboardLayout';
import Dashboard from './pages/Dashboard';
import InterviewSetup from './pages/InterviewSetup';
import InterviewSession from './pages/InterviewSession';
import ResumeAnalyzer from './pages/ResumeAnalyzer';
import ChallengeList from './pages/ChallengeList';
import Analytics from './pages/Analytics';
import VideoInterview from './pages/VideoInterview';
import InterviewResults from './pages/InterviewResults';

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          
          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="interviews" element={<InterviewSetup />} />
            <Route path="interview/:id" element={<InterviewSession />} />
            <Route path="resume" element={<ResumeAnalyzer />} />
            <Route path="challenges" element={<ChallengeList />} />
            <Route path="analytics" element={<Analytics />} />
            <Route path="video-interview/:id" element={<VideoInterview />} />
            <Route path="interview-results/:id" element={<InterviewResults />} />
          </Route>
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
