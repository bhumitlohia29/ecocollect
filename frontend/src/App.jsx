import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar.jsx'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Dashboard from './pages/Dashboard.jsx'
import CollectorDashboard from './pages/CollectorDashboard.jsx'
import CreatePickup from './pages/CreatePickup.jsx'
import Rewards from './pages/Rewards.jsx'
import Admin from './pages/Admin.jsx'

export default function App() {
  return (
    <div className="min-h-screen bg-[#04120c] text-white">
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/collector" element={<CollectorDashboard />} />
        <Route path="/create-pickup" element={<CreatePickup />} />
        <Route path="/rewards/*" element={<Rewards />} />
        <Route path="/admin/*" element={<Admin />} />
        <Route path="*" element={<Home />} />
      </Routes>
    </div>
  )
}
