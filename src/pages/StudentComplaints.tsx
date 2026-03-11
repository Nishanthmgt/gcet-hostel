import * as React from 'react'
import { AlertTriangle, Clock, CheckCircle2, User } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function ComplaintRegistration() {
  const [type, setType] = React.useState('plumbing')
  const [description, setDescription] = React.useState('')
  const [complaints, setComplaints] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('complaints')
      .select('*')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })

    if (data) setComplaints(data)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('complaints')
      .insert([
        { 
          student_id: user.id, 
          type, 
          description, 
          status: 'pending' 
        }
      ])

    if (!error) {
      setDescription('')
      fetchComplaints()
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Register New Complaint</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Issue Type</label>
            <select 
              className="card" 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }}
              value={type}
              onChange={(e) => setType(e.target.value)}
            >
              <option value="plumbing">Plumbing Issues</option>
              <option value="electrical">Electrical Issues</option>
              <option value="room">Room Issues</option>
              <option value="other">Other Issues</option>
            </select>
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Description</label>
            <textarea 
              className="card" 
              rows={4} 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }}
              placeholder="Describe your issue in detail..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            ></textarea>
          </div>
          <button className="btn btn-primary" style={{ width: '100%', padding: '0.75rem' }}>Submit Complaint</button>
        </form>
      </div>

      <div>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>My Complaints</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading complaints...</p>
          ) : (
            complaints.map((c) => (
              <div key={c.id} className="card" style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ 
                  background: c.status === 'pending' ? '#fef3c7' : c.status === 'resolved' ? '#dcfce7' : '#dbeafe', 
                  color: c.status === 'pending' ? '#b45309' : c.status === 'resolved' ? '#15803d' : '#1e40af',
                  width: '40px', height: '40px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                }}>
                  {c.status === 'pending' ? <Clock size={20} /> : <CheckCircle2 size={20} />}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                    <span style={{ fontWeight: 600, fontSize: '0.95rem', textTransform: 'capitalize' }}>{c.type} Issue</span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{c.description}</p>
                  <div style={{ marginTop: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <div style={{ 
                      fontSize: '0.8rem', 
                      padding: '0.25rem 0.5rem', 
                      background: 'var(--bg-light)', 
                      borderRadius: '4px',
                      textTransform: 'capitalize'
                    }}>
                      Status: {c.status}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
          {!loading && complaints.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>No complaints registered yet.</p>
          )}
        </div>
      </div>
    </div>
  )
}
