
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ClassesProvider } from './contexts/ClassesContext';
import { AttendanceProvider } from './contexts/AttendanceContext';
import { Layout } from './components/Layout';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { ClassView } from './pages/ClassView';
import { StudentScan } from './pages/StudentScan';
import { Toaster } from 'react-hot-toast';

function App() {
  return (
    <AuthProvider>
      <ClassesProvider>
        <AttendanceProvider>
          <Toaster position="top-right" />
          <BrowserRouter>
            <Routes>
              {/* Public routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/scan" element={<StudentScan />} />
              
              {/* Protected routes */}
              <Route element={<Layout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/class/:id" element={<ClassView />} />
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </AttendanceProvider>
      </ClassesProvider>
    </AuthProvider>
  );
}

export default App;
