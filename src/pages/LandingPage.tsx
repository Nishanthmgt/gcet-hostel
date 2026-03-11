import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { Home, Users, Phone, Mail, Award, Info, ArrowRight } from 'lucide-react'

export default function LandingPage() {
  const navigate = useNavigate()

  const staff = [
    { role: 'Principal & Warden', name: 'Dr. S. Jayabal' },
    { role: 'Associate Warden', name: 'Dr. P. Selvam' },
    { role: 'Deputy Warden (Accounts)', name: 'Prof. K. Monoj Kumar' },
    { role: 'Deputy Warden (Boys 1st & 2nd Year)', name: 'Prof. S. Poosaimani' },
    { role: 'Deputy Warden (Boys 3rd & 4th Year)', name: 'Dr. V. Subravel' },
    { role: 'Deputy Warden (Girls 1st & 2nd Year)', name: 'Dr. S. Parvathavarthini' },
    { role: 'Deputy Warden (Girls 3rd & 4th Year)', name: 'Dr. G. Indirani' },
  ]

  return (
    <div className="landing-page">
      {/* Navbar */}
      <nav className="glass" style={{ position: 'fixed', width: '100%', zIndex: 100, padding: '1rem 0' }}>
        <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ fontWeight: 'bold', fontSize: '1.2rem', color: 'var(--primary)' }}>
            GCET Thanjavur Hostels
          </div>
          <div>
            <button className="btn btn-primary" onClick={() => navigate('/login')}>Login</button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section style={{ 
        paddingTop: '120px', 
        paddingBottom: '80px', 
        background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)',
        color: 'white',
        textAlign: 'center'
      }}>
        <div className="container">
          <h1 style={{ fontSize: '3.5rem', marginBottom: '1rem', fontWeight: 800 }}>Welcome to GCET Hostels</h1>
          <p style={{ fontSize: '1.25rem', marginBottom: '2rem', opacity: 0.9 }}>Government College of Engineering, Thanjavur - Providing a home away from home.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn" style={{ background: 'white', color: 'var(--primary)' }} onClick={() => navigate('/login')}>Student Portal <ArrowRight style={{ verticalAlign: 'middle', marginLeft: '5px' }} size={18} /></button>
            <button className="btn" style={{ background: 'rgba(255,255,255,0.2)', color: 'white' }}>Learn More</button>
          </div>
        </div>
      </section>

      {/* Hostels info */}
      <section className="container" style={{ padding: '80px 0' }}>
        <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Our Hostels</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem' }}>
          <div className="card">
            <h3 style={{ color: 'var(--primary)', marginBottom: '1rem' }}>Lhozha Boys Hostel</h3>
            <p style={{ color: 'var(--text-muted)' }}>Providing safe and comfortable accommodation for male students with modern amenities, mess facilities, and a supportive environment for academic excellence.</p>
          </div>
          <div className="card">
            <h3 style={{ color: '#ec4899', marginBottom: '1rem' }}>Ponni Girls Hostel</h3>
            <p style={{ color: 'var(--text-muted)' }}>A secure and nurturing home for female students, ensuring peace of mind and all necessary facilities for a focused and comfortable stay.</p>
          </div>
        </div>
      </section>

      {/* Staff Directory */}
      <section style={{ backgroundColor: 'var(--bg-light)', padding: '80px 0' }}>
        <div className="container">
          <h2 style={{ textAlign: 'center', marginBottom: '3rem' }}>Management Staff</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
            {staff.map((s, i) => (
              <div key={i} className="card" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ background: 'var(--primary)', color: 'white', borderRadius: '50%', width: '40px', height: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Users size={20} />
                </div>
                <div>
                  <div style={{ fontWeight: '600' }}>{s.name}</div>
                  <div style={{ fontSize: '0.875rem', color: 'var(--text-muted)' }}>{s.role}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="container" style={{ padding: '80px 0' }}>
        <div className="card" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '2rem', padding: '3rem' }}>
          <div>
            <h2>Get in Touch</h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '1rem' }}>Have questions about hostel admissions or facilities? Reach out to us through any of these channels.</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Phone style={{ color: 'var(--primary)' }} />
              <div>
                <div style={{ fontWeight: '600' }}>Phone</div>
                <div style={{ fontSize: '0.9rem' }}>04362 221112 / 04362 221113</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Mail style={{ color: 'var(--primary)' }} />
              <div>
                <div style={{ fontWeight: '600' }}>Email</div>
                <div style={{ fontSize: '0.9rem' }}>gcesengipatti@gmail.com</div>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Home style={{ color: 'var(--primary)' }} />
              <div>
                <div style={{ fontWeight: '600' }}>Address</div>
                <div style={{ fontSize: '0.9rem' }}>GCET, Thanjavur, Tamil Nadu</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '40px 0', borderTop: '1px solid var(--border)', textAlign: 'center' }}>
        <div className="container">
          <p style={{ color: 'var(--text-muted)' }}>&copy; 2026 Government College of Engineering, Thanjavur. All rights reserved.</p>
        </div>
      </footer>
    </div>
  )
}
