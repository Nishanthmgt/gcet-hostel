import * as React from 'react'
import { User, Shield, Calendar, MapPin, Hash, Phone, Mail } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function StudentProfile() {
  const [profile, setProfile] = React.useState<any>(null)
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchProfile()
  }, [])

  const fetchProfile = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
    
    if (data) setProfile(data)
    setLoading(false)
  }

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading profile...</div>
  if (!profile) return <div style={{ padding: '2rem', textAlign: 'center' }}>Profile not found. Please log in again.</div>

  const initials = profile.name ? profile.name.split(' ').map((n: string) => n[0]).join('').toUpperCase() : '??'

  return (
    <div style={{ maxWidth: '900px' }}>
      <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '2rem' }}>
        <div style={{ background: 'linear-gradient(135deg, var(--primary) 0%, #3b82f6 100%)', height: '120px' }}></div>
        <div style={{ padding: '0 2rem 2rem', marginTop: '-40px' }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '1.5rem', marginBottom: '1.5rem' }}>
            <div style={{ 
              width: '100px', 
              height: '100px', 
              borderRadius: '20px', 
              background: 'white', 
              border: '4px solid white', 
              boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '2.5rem',
              fontWeight: 700,
              color: 'var(--primary)'
            }}>
              {initials}
            </div>
            <div style={{ paddingBottom: '0.5rem' }}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 700 }}>{profile.name}</h2>
              <p style={{ color: 'var(--text-muted)' }}>{profile.department} | {profile.year}</p>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ color: 'var(--primary)', background: 'var(--bg-light)', padding: '0.5rem', borderRadius: '8px' }}><Hash size={18} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Register Number</div>
                  <div style={{ fontWeight: 500 }}>{profile.register_number}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ color: 'var(--primary)', background: 'var(--bg-light)', padding: '0.5rem', borderRadius: '8px' }}><Shield size={18} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Hostel Name</div>
                  <div style={{ fontWeight: 500 }}>{profile.hostel_name}</div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ color: 'var(--primary)', background: 'var(--bg-light)', padding: '0.5rem', borderRadius: '8px' }}><MapPin size={18} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Room / Floor</div>
                  <div style={{ fontWeight: 500 }}>Room {profile.room_number || 'TBA'}, {profile.floor || 'TBA'}</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                <div style={{ color: 'var(--primary)', background: 'var(--bg-light)', padding: '0.5rem', borderRadius: '8px' }}><Mail size={18} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Email Address</div>
                  <div style={{ fontWeight: 500 }}>{profile.email}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <button className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Edit Personal Details</button>
    </div>
  )
}
