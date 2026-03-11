import * as React from 'react'
import { MessageSquare, Clock, CheckCircle2, User, AlertTriangle, Hammer, Filter } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function AdminComplaints() {
  const [filter, setFilter] = React.useState('all')
  const [complaints, setComplaints] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    const { data } = await supabase
      .from('complaints')
      .select('*, profiles(name, room_number)')
      .order('created_at', { ascending: false })
    
    if (data) setComplaints(data)
    setLoading(false)
  }

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('complaints')
      .update({ status })
      .eq('id', id)
    
    if (!error) fetchComplaints()
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return '#f59e0b'
      case 'in-progress': return '#3b82f6'
      case 'resolved': return '#10b981'
      default: return 'var(--text-muted)'
    }
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Complaints Registry</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <select 
            className="card" 
            style={{ padding: '0.5rem', border: '1px solid var(--border)', fontSize: '0.85rem' }}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Complaints</option>
            <option value="pending">Pending</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
          </select>
        </div>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-light)', textAlign: 'left' }}>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Student/Room</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Type & Description</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ padding: '2rem', textAlign: 'center' }}>Loading complaints...</td></tr>
            ) : complaints.filter(c => filter === 'all' || c.status === filter).map((c) => (
              <tr key={c.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '1rem' }}>
                  <div style={{ fontWeight: 500 }}>{c.profiles.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Room {c.profiles.room_number || 'N/A'}</div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.25rem' }}>
                    <span style={{ fontSize: '0.75rem', padding: '0.1rem 0.5rem', background: 'var(--bg-light)', borderRadius: '4px' }}>{c.type}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{new Date(c.created_at).toLocaleDateString()}</span>
                  </div>
                  <div style={{ fontSize: '0.9rem' }}>{c.description}</div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: getStatusColor(c.status), fontWeight: 600 }}>
                    {c.status === 'pending' && <Clock size={16} />}
                    {c.status === 'in-progress' && <Hammer size={16} />}
                    {c.status === 'resolved' && <CheckCircle2 size={16} />}
                    <span style={{ textTransform: 'capitalize' }}>{c.status.replace('-', ' ')}</span>
                  </div>
                </td>
                <td style={{ padding: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {c.status === 'pending' && (
                      <button onClick={() => updateStatus(c.id, 'in-progress')} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Take Up</button>
                    )}
                    {c.status === 'in-progress' && (
                      <button onClick={() => updateStatus(c.id, 'resolved')} className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderColor: '#10b981', color: '#10b981' }}>Mark Resolved</button>
                    )}
                    <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Details</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
