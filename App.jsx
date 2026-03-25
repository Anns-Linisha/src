import './App.css'
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom'

import { Layout } from './components/Layout'
import { Home } from './pages/Home'
import { Login } from './pages/Login'
import { Register } from './pages/Register'
import { Admin } from './pages/Admin'
import AdminGallery from './pages/AdminGallery'
import AdminUsers from './pages/AdminUsers'
import AdminNews from './pages/AdminNews'
import News from './pages/News'
import Profile from './pages/Profile'
import Jobs from './pages/Jobs';
import Services from './pages/Services'
import Internship from './pages/Internship' // <--- ADD THIS LINE
import KnowledgeCenter from './pages/KnowledgeCenter' // <--- ADD THIS LINE
import ResumeBuilding from './pages/ResumeBuilding'
import AIResumeBuilder from './pages/AIResumeBuilder'
import AIJobRecommender from './pages/AIJobRecommender'
import { Spaces } from './pages/Spaces'

export function ProtectedRoute({ children, adminOnly = false }) {
    const isAuthenticated = sessionStorage.getItem('isLoggedIn') === 'true';
    const isAdmin = sessionStorage.getItem('isAdmin') === 'true';

    if (!isAuthenticated) {
        return <Navigate to="/Login" replace />;
    }

    if (adminOnly && !isAdmin) {
        return <Navigate to="/" replace />;
    }

    return children;
}

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/Login" element={<Login />} />
                <Route path="/Register" element={<Register />} />
                <Route element={<Layout />}>
                    <Route path="/Admin" element={
                        <ProtectedRoute adminOnly={true}>
                            <Admin />
                        </ProtectedRoute>
                    } />
                    <Route path="/Admin/Gallery" element={
                        <ProtectedRoute adminOnly={true}>
                            <AdminGallery />
                        </ProtectedRoute>
                    } />
                    <Route path="/Admin/Users" element={
                        <ProtectedRoute adminOnly={true}>
                            <AdminUsers />
                        </ProtectedRoute>
                    } />
                    <Route path="/Admin/News" element={
                        <ProtectedRoute adminOnly={true}>
                            <AdminNews />
                        </ProtectedRoute>
                    } />

                    <Route path="/Profile" element={
                        <ProtectedRoute>
                            <Profile />
                        </ProtectedRoute>
                    } />

                    <Route path="/Jobs" element={<Jobs />} />
                    <Route path="/Services" element={<Services />} />
                    <Route path="/News" element={
                        <ProtectedRoute>
                            <News />
                        </ProtectedRoute>
                    } />

                    {/* ADD THE INTERNSHIP ROUTE HERE */}
                    <Route path="/services/internships" element={
                        <ProtectedRoute>
                            <Internship />
                        </ProtectedRoute>
                    } />
                    {/* ADD THE KNOWLEDGE CENTER ROUTE HERE */}
                    <Route path="/services/knowledge-center" element={
                        <ProtectedRoute>
                            <KnowledgeCenter />
                        </ProtectedRoute>
                    } />

                    <Route path="/services/resume-building" element={
                        <ProtectedRoute>
                            <ResumeBuilding />
                        </ProtectedRoute>
                    } />

                    <Route path="/Spaces" element={<Spaces />} />

                    <Route path="/AI-Resume-Builder" element={
                        <ProtectedRoute>
                            <AIResumeBuilder />
                        </ProtectedRoute>
                    } />

                    <Route path="/AI-Job-Recommender" element={
                        <ProtectedRoute>
                            <AIJobRecommender />
                        </ProtectedRoute>
                    } />

                </Route>
            </Routes>
        </Router>
    )
}

export default App;