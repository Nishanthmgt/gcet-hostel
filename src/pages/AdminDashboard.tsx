import * as React from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Users, Utensils, ClipboardCheck, MessageSquare, Bell, LogOut, ChevronRight, Moon, Sun, DollarSign } from 'lucide-react'
import { supabase } from '../lib/supabase'
import AdminStudentManagement from './AdminStudentManagement'
import AdminMessMenu from './AdminMessMenu'
import AdminApplications from './AdminApplications'
import AdminComplaints from './AdminComplaints'
import AdminAnnouncements from './AdminAnnouncements'
import AdminMessFees from './AdminMessFees'

export default function AdminDashboard() {
  const navigate = useNavigate()
  const [theme, setTheme] = React.useState(localStorage.getItem('theme') || 'light')

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/admin' },
    { icon: Users, label: 'Students', path: '/admin/students' },
    { icon: DollarSign, label: 'Mess Fees', path: '/admin/fees' },
    { icon: Utensils, label: 'Mess Menu', path: '/admin/menu' },
    { icon: ClipboardCheck, label: 'Applications', path: '/admin/applications' },
    { icon: MessageSquare, label: 'Complaints', path: '/admin/complaints' },
    { icon: Bell, label: 'Announcements', path: '/admin/announcements' },
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ padding: '2rem', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>Admin Panel</h2>
        </div>
        <nav style={{ padding: '1rem' }}>
          {menuItems.map((item) => (
            <Link 
              key={item.label} 
              to={item.path} 
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '0.75rem', 
                padding: '0.75rem 1rem', 
                borderRadius: '8px',
                textDecoration: 'none',
                color: 'var(--text)',
                marginBottom: '0.5rem',
                transition: 'all 0.2s'
              }}
              className="nav-link"
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          ))}
          <button 
            onClick={() => navigate('/')} 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              padding: '0.75rem 1rem', 
              borderRadius: '8px', 
              width: '100%',
              border: 'none',
              background: 'transparent',
              textAlign: 'left',
              cursor: 'pointer',
              color: '#ef4444',
              marginTop: '2rem'
            }}
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content" style={{ flex: 1, backgroundColor: 'var(--bg-light)' }}>
        <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
          <div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Welcome, Admin</h1>
            <p style={{ color: 'var(--text-muted)' }}>Here's what's happening today.</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              onClick={toggleTheme}
              style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', color: 'var(--text)' }}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <div className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Bell size={18} /> Announcements
            </div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<AdminOverview />} />
          <Route path="/students" element={<AdminStudentManagement />} />
          <Route path="/fees" element={<AdminMessFees />} />
          <Route path="/menu" element={<AdminMessMenu />} />
          <Route path="/applications" element={<AdminApplications />} />
          <Route path="/complaints" element={<AdminComplaints />} />
          <Route path="/announcements" element={<AdminAnnouncements />} />
        </Routes>
      </main>
    </div>
  )
}

function AdminOverview() {
  const [stats, setStats] = React.useState([
    { label: 'Total Students', value: '0', color: '#2563eb', table: 'profiles' },
    { label: 'Pending Complaints', value: '0', color: '#f59e0b', table: 'complaints' },
    { label: 'Unpaid Mess Fees', value: '0', color: '#ef4444', table: 'mess_payments' },
    { label: 'Applications', value: '0', color: '#10b981', table: 'applications' },
  ])
  const [activities, setActivities] = React.useState<any[]>([])
  const [todayMenu, setTodayMenu] = React.useState<any>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
    
    const [
      { count: studentCount },
      { count: complaintCount },
      { count: feeCount },
      { count: reductionCount },
      { count: outingCount },
      { data: recentComplaints },
      { data: menuData }
    ] = await Promise.all([
      supabase.from('profiles').select('*', { count: 'exact', head: true }).eq('role', 'student'),
      supabase.from('complaints').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('mess_payments').select('*', { count: 'exact', head: true }).eq('status', 'unpaid'),
      supabase.from('mess_reduction_forms').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('outing_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('complaints').select('*, profiles(name)').order('created_at', { ascending: false }).limit(3),
      supabase.from('mess_menu').select('*').eq('day', today).single()
    ])

    setStats([
      { label: 'Total Students', value: (studentCount || 0).toString(), color: '#2563eb', table: 'profiles' },
      { label: 'Pending Complaints', value: (complaintCount || 0).toString(), color: '#f59e0b', table: 'complaints' },
      { label: 'Unpaid Mess Fees', value: (feeCount || 0).toString(), color: '#ef4444', table: 'mess_payments' },
      { label: 'New Applications', value: ((reductionCount || 0) + (outingCount || 0)).toString(), color: '#10b981', table: 'applications' },
    ])
    if (recentComplaints) setActivities(recentComplaints)
    if (menuData) setTodayMenu(menuData)
    setLoading(false)
  }

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem', marginBottom: '2rem' }}>
        {stats.map((stat) => (
          <div key={stat.label} className="card" style={{ borderLeft: `4px solid ${stat.color}` }}>
            <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{stat.label}</div>
            <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{loading ? '...' : stat.value}</div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Recent Activity</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {loading ? <p>Loading activity...</p> : activities.map((act, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.75rem' }}>
                <div style={{ background: 'var(--bg-light)', padding: '0.5rem', borderRadius: '8px' }}>
                  <ChevronRight size={16} />
                </div>
                <div>
                  <div style={{ fontWeight: 500, fontSize: '0.9rem' }}>New {act.type} complaint from {act.profiles.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(act.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                </div>
              </div>
            ))}
            {!loading && activities.length === 0 && <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>No recent activity.</p>}
          </div>
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Today's Mess Summary</h3>
          <div style={{ textAlign: 'center', padding: '1rem' }}>
            <Utensils size={40} style={{ color: 'var(--primary)', marginBottom: '1rem' }} />
            {todayMenu ? (
              <>
                <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}><strong>Lunch:</strong> {todayMenu.lunch || 'Not set'}</p>
                <p style={{ fontSize: '0.9rem' }}><strong>Dinner:</strong> {todayMenu.dinner || 'Not set'}</p>
              </>
            ) : (
              <p>Menu not set for today.</p>
            )}
            <Link to="/admin/menu" className="btn btn-primary" style={{ marginTop: '1.5rem', display: 'inline-block', textDecoration: 'none' }}>Edit Weekly Menu</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
