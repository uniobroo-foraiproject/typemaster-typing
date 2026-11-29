import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import LessonSelect from './pages/LessonSelect';
import Practice from './pages/Practice';
import Test from './pages/Test';
import SmartDrill from './pages/SmartDrill';
import TestResultPage from './pages/TestResult';
import ProgressPage from './pages/Progress';
import LeaderboardPage from './pages/Leaderboard';

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/lessons/:lang" element={<LessonSelect />} />
          <Route path="/practice/:lang/:lessonId" element={<Practice />} />
          <Route path="/test/:lang" element={<Test />} />
          <Route path="/smart-drill/:lang" element={<SmartDrill />} />
          <Route path="/results" element={<TestResultPage />} />
          <Route path="/progress" element={<ProgressPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
