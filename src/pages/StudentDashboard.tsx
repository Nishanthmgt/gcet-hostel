import * as React from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { LayoutDashboard, User, Utensils, DollarSign, Send, MessageSquare, Bell, LogOut, Moon, Sun } from 'lucide-react'
import { supabase } from '../lib/supabase'
import StudentComplaints from './StudentComplaints'
import StudentOuting from './StudentOuting'
import StudentProfile from './StudentProfile'
import StudentReduction from './StudentReduction'
import StudentMessFees from './StudentMessFees'

export default function StudentDashboard() {
  const navigate = useNavigate()
  const [theme, setTheme] = React.useState(localStorage.getItem('theme') || 'light')
  const [profile, setProfile] = React.useState<any>(null)
  const [feeStatus, setFeeStatus] = React.useState('Loading...')
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    localStorage.setItem('theme', theme)
  }, [theme])

  React.useEffect(() => {
    fetchStudentData()
  }, [])

  const fetchStudentData = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const [profileRes, feeRes] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('mess_payments').select('status').eq('student_id', user.id).order('created_at', { ascending: false }).limit(1)
    ])

    if (profileRes.data) setProfile(profileRes.data)
    if (feeRes.data?.[0]) setFeeStatus(feeRes.data[0].status)
    else setFeeStatus('Not Generated')
    setLoading(false)
  }

  const toggleTheme = () => {
    setTheme(prev => prev === 'light' ? 'dark' : 'light')
  }

  const menuItems = [
    { icon: LayoutDashboard, label: 'Overview', path: '/student' },
    { icon: User, label: 'Profile', path: '/student/profile' },
    { icon: DollarSign, label: 'Mess Fees', path: '/student/fees' },
    { icon: Send, label: 'Outing Request', path: '/student/outing' },
    { icon: MessageSquare, label: 'Mess Reduction', path: '/student/reduction' },
    { icon: Bell, label: 'Announcements', path: '/student/announcements' },
    { icon: MessageSquare, label: 'Register Complaint', path: '/student/complaints' },
  ]

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Sidebar */}
      <aside className="sidebar">
        <div style={{ padding: '2rem', borderBottom: '1px solid var(--border)' }}>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--primary)' }}>Student Portal</h2>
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
                marginBottom: '0.5rem' 
              }}
              className="nav-link"
            >
              <item.icon size={20} />
              <span>{item.label}</span>
            </Link>
          ))}
          <button 
            onClick={() => {
              supabase.auth.signOut()
              navigate('/')
            }} 
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              padding: '0.75rem 1rem', 
              borderRadius: '8px', 
              width: '100%', 
              border: 'none', 
              background: 'transparent', 
              cursor: 'pointer', 
              color: '#ef4444', 
              marginTop: '2rem',
              textAlign: 'left'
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
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700 }}>Hello, {profile?.name || 'Student'}</h1>
            <p style={{ color: 'var(--text-muted)' }}>{profile?.hostel_name || 'Hostel'} | Room {profile?.room_number || 'TBA'}</p>
          </div>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <button 
              onClick={toggleTheme}
              style={{ background: 'var(--card)', border: '1px solid var(--border)', padding: '0.5rem', borderRadius: '8px', cursor: 'pointer', color: 'var(--text)' }}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <div className="card" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '8px', height: '8px', background: feeStatus === 'paid' ? '#10b981' : '#f59e0b', borderRadius: '50%' }}></div>
              Mess Fee: <span style={{ textTransform: 'capitalize', fontWeight: 600 }}>{feeStatus}</span>
            </div>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<StudentOverview profile={profile} />} />
          <Route path="/profile" element={<StudentProfile />} />
          <Route path="/fees" element={<StudentMessFees />} />
          <Route path="/reduction" element={<StudentReduction />} />
          <Route path="/outing" element={<StudentOuting />} />
          <Route path="/complaints" element={<StudentComplaints />} />
          <Route path="/announcements" element={<div className="card"><h3>Announcements</h3><p>View latest hostel updates.</p></div>} />
        </Routes>
      </main>
    </div>
  )
}

function StudentOverview({ profile }: { profile: any }) {
  const [todayMenu, setTodayMenu] = React.useState<any>(null)
  const [announcements, setAnnouncements] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchDashboardContent()
  }, [profile])

  const fetchDashboardContent = async () => {
const today = new Date().toLocaleDateString('en-US', { weekday: 'long' })
    
    const [menuRes, annRes] = await Promise.all([
      supabase.from('mess_menu').select('*').eq('day', today).single(),
      supabase.from('announcements')
        .select('*')
        .or(`target_audience.eq.all,target_audience.eq.${profile?.hostel_name?.split(' ')[0]}`)
        .order('created_at', { ascending: false })
        .limit(3)
    ])

    if (menuRes.data) setTodayMenu(menuRes.data)
    if (annRes.data) setAnnouncements(annRes.data)
    setLoading(false)
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Quick Profile</h3>
          {profile ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ fontSize: '0.9rem' }}><span style={{ color: 'var(--text-muted)' }}>Reg No:</span> {profile.register_number}</div>
              <div style={{ fontSize: '0.9rem' }}><span style={{ color: 'var(--text-muted)' }}>Floor:</span> {profile.floor || 'TBA'}</div>
              <div style={{ fontSize: '0.9rem' }}><span style={{ color: 'var(--text-muted)' }}>Room:</span> {profile.room_number || 'TBA'}</div>
            </div>
          ) : <p>Loading profile...</p>}
        </div>
        <div className="card">
          <h3 style={{ marginBottom: '1rem' }}>Today's Menu</h3>
          {loading ? <p>Loading menu...</p> : todayMenu ? (
            <>
              <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}><strong>Breakfast:</strong> {todayMenu.breakfast || 'Not set'}</p>
              <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}><strong>Lunch:</strong> {todayMenu.lunch || 'Not set'}</p>
              <p style={{ fontSize: '0.9rem' }}><strong>Dinner:</strong> {todayMenu.dinner || 'Not set'}</p>
            </>
          ) : <p>Menu not set for today.</p>}
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem' }}>Announcements</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {loading ? <p>Loading notices...</p> : announcements.map((a, i) => (
            <div key={i} style={{ padding: '1rem', background: 'var(--bg-light)', borderRadius: '8px', borderLeft: '4px solid var(--primary)' }}>
              <div style={{ fontWeight: 600, marginBottom: '0.25rem' }}>{a.title}</div>
              <div style={{ fontSize: '0.85rem' }}>{a.content}</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>{new Date(a.created_at).toLocaleDateString()}</div>
            </div>
          ))}
          {!loading && announcements.length === 0 && <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>No recent notices.</p>}
        </div>
      </div>
    </div>
  )
}
