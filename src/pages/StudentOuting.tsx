import * as React from 'react'
import { MapPin, Calendar, Clock, Send, Info } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function StudentOuting() {
  const [type, setType] = React.useState('outing')
  const [destination, setDestination] = React.useState('')
  const [fromDate, setFromDate] = React.useState('')
  const [toDate, setToDate] = React.useState('')
  const [reason, setReason] = React.useState('')
  const [requests, setRequests] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchRequests()
  }, [])

  const fetchRequests = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('outing_requests')
      .select('*')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })

    if (data) setRequests(data)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('outing_requests')
      .insert([
        {
          student_id: user.id,
          type,
          destination,
          from_date: fromDate,
          to_date: toDate,
          reason,
          status: 'pending'
        }
      ])

    if (!error) {
      setDestination('')
      setFromDate('')
      setToDate('')
      setReason('')
      fetchRequests()
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Apply for Outing / Home Pass</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <button 
              type="button" 
              className={`btn ${type === 'outing' ? 'btn-primary' : ''}`}
              style={{ flex: 1, background: type === 'outing' ? 'var(--primary)' : 'var(--bg-light)', border: '1px solid var(--border)' }}
              onClick={() => setType('outing')}
            >
              Outing
            </button>
            <button 
              type="button" 
              className={`btn ${type === 'home-pass' ? 'btn-primary' : ''}`}
              style={{ flex: 1, background: type === 'home-pass' ? 'var(--primary)' : 'var(--bg-light)', border: '1px solid var(--border)' }}
              onClick={() => setType('home-pass')}
            >
              Home Pass
            </button>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Destination</label>
            <input 
              type="text" 
              className="card" 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
              placeholder="Where are you going?" 
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>From Date</label>
              <input 
                type="datetime-local" 
                className="card" 
                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
                required
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>To Date</label>
              <input 
                type="datetime-local" 
                className="card" 
                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Reason</label>
            <textarea 
              className="card" 
              rows={3} 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
              placeholder="Reason for travel..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            ></textarea>
          </div>

          <button className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Send size={18} /> Submit Request
          </button>
        </form>
      </div>

      <div>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Recent Requests</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading requests...</p>
          ) : (
            requests.map((r) => (
              <div key={r.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div>
                    <div style={{ fontWeight: 600, textTransform: 'capitalize' }}>{r.type.replace('-', ' ')} to {r.destination}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem', marginTop: '0.25rem' }}>
                      <Calendar size={14} /> {new Date(r.from_date).toLocaleString()} - {new Date(r.to_date).toLocaleString()}
                    </div>
                  </div>
                  <div style={{ 
                    fontSize: '0.75rem', 
                    padding: '0.25rem 0.6rem', 
                    borderRadius: '12px', 
                    background: r.status === 'approved' ? '#dcfce7' : r.status === 'pending' ? '#fef3c7' : '#fee2e2', 
                    color: r.status === 'approved' ? '#15803d' : r.status === 'pending' ? '#b45309' : '#b91c1c',
                    textTransform: 'capitalize'
                  }}>
                    {r.status}
                  </div>
                </div>
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>ID: #REQ-{r.id.slice(0, 8)}</span>
                  <button style={{ border: 'none', background: 'none', color: 'var(--primary)', fontSize: '0.875rem', cursor: 'pointer' }}>View Details</button>
                </div>
              </div>
            ))
          )}
          {!loading && requests.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>No requests found.</p>
          )}
        </div>
      </div>
    </div>
  )
}
