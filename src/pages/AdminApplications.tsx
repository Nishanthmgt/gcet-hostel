import * as React from 'react'
import { CheckCircle, XCircle, Clock, Calendar, User, MapPin, FileText } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function AdminApplications() {
  const [filter, setFilter] = React.useState('pending')
  const [applications, setApplications] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchApplications()
  }, [])

  const fetchApplications = async () => {
    const { data: reductions } = await supabase
      .from('mess_reduction_forms')
      .select('*, profiles(name, register_number)')
    
    const { data: outings } = await supabase
      .from('outing_requests')
      .select('*, profiles(name, register_number)')

    const merged = [
      ...(reductions?.map(r => ({ ...r, appType: 'Mess Reduction' })) || []),
      ...(outings?.map(o => ({ ...o, appType: o.type === 'outing' ? 'Outing' : 'Home Pass' })) || [])
    ].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    setApplications(merged)
    setLoading(false)
  }

  const updateStatus = async (id: string, type: string, status: string) => {
    const table = type === 'Mess Reduction' ? 'mess_reduction_forms' : 'outing_requests'
    const { error } = await supabase.from(table).update({ status }).eq('id', id)
    if (!error) fetchApplications()
  }

  const filteredApps = applications.filter(app => filter === 'all' ? true : app.status === filter)

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Application Requests</h2>
        <div style={{ display: 'flex', gap: '0.5rem', background: 'var(--bg-light)', padding: '0.25rem', borderRadius: '8px' }}>
          {['pending', 'approved', 'rejected', 'all'].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '6px',
                border: 'none',
                background: filter === f ? 'var(--card)' : 'transparent',
                color: filter === f ? 'var(--primary)' : 'var(--text-muted)',
                cursor: 'pointer',
                fontSize: '0.85rem',
                fontWeight: 500,
                boxShadow: filter === f ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                textTransform: 'capitalize'
              }}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {loading ? (
          <p style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)' }}>Loading applications...</p>
        ) : filteredApps.map((app) => (
          <div key={app.id} className="card" style={{ borderLeft: `4px solid ${app.status === 'pending' ? '#f59e0b' : app.status === 'approved' ? '#10b981' : '#ef4444'}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ display: 'flex', gap: '1.5rem' }}>
                <div style={{ background: 'var(--bg-light)', padding: '1rem', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {app.appType === 'Mess Reduction' ? <FileText color="var(--primary)" /> : <MapPin color="var(--primary)" />}
                </div>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600 }}>{app.profiles.name}</span>
                    <span style={{ fontSize: '0.75rem', background: 'var(--bg-light)', padding: '0.1rem 0.5rem', borderRadius: '4px', color: 'var(--text-muted)' }}>{app.profiles.register_number}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '0.5rem' }}>
                    <strong style={{ color: 'var(--primary)' }}>{app.appType}</strong>: {app.reason}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Calendar size={14} /> {app.from_date || app.from_date} to {app.to_date}</span>
                  </div>
                </div>
              </div>

              {app.status === 'pending' && (
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button onClick={() => updateStatus(app.id, app.appType, 'rejected')} className="btn" style={{ borderColor: '#ef4444', color: '#ef4444', background: 'transparent' }}>Reject</button>
                  <button onClick={() => updateStatus(app.id, app.appType, 'approved')} className="btn btn-primary">Approve</button>
                </div>
              )}
              {app.status !== 'pending' && (
                <div style={{ 
                  fontSize: '0.8rem', 
                  fontWeight: 600, 
                  color: app.status === 'approved' ? '#10b981' : '#ef4444',
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em'
                }}>
                  {app.status}
                </div>
              )}
            </div>
          </div>
        ))}
        {filteredApps.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            <CheckCircle size={48} style={{ marginBottom: '1rem', opacity: 0.2 }} />
            <p>No {filter} applications found.</p>
          </div>
        )}
      </div>
    </div>
  )
}
