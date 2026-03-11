import * as React from 'react'
import { FileText, Send, AlertCircle, History } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function StudentReduction() {
  const [fromDate, setFromDate] = React.useState('')
  const [toDate, setToDate] = React.useState('')
  const [reason, setReason] = React.useState('')
  const [history, setHistory] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchHistory()
  }, [])

  const fetchHistory = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('mess_reduction_forms')
      .select('*')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })

    if (data) setHistory(data)
    setLoading(false)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validate min 3 days
    const start = new Date(fromDate)
    const end = new Date(toDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1

    if (diffDays < 3) {
      alert('Reduction is applicable only for a minimum of 3 consecutive days.')
      return
    }

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('mess_reduction_forms')
      .insert([
        {
          student_id: user.id,
          from_date: fromDate,
          to_date: toDate,
          reason,
          status: 'pending'
        }
      ])

    if (!error) {
      setFromDate('')
      setToDate('')
      setReason('')
      fetchHistory()
    }
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
      <div className="card">
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Mess Reduction Application</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>From Date</label>
              <input 
                type="date" 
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
                type="date" 
                className="card" 
                style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Reason for Absence</label>
            <textarea 
              className="card" 
              rows={3} 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
              placeholder="E.g., Going home for festival, Internship..."
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              required
            ></textarea>
          </div>

          <div style={{ padding: '1rem', background: '#fffbeb', borderRadius: '8px', marginBottom: '1.5rem', display: 'flex', gap: '0.75rem', border: '1px solid #fef3c7' }}>
            <AlertCircle size={20} style={{ color: '#d97706', flexShrink: 0 }} />
            <p style={{ fontSize: '0.85rem', color: '#92400e' }}>
              Reduction is applicable only for a minimum of 3 consecutive days. Application must be submitted 24 hours in advance.
            </p>
          </div>

          <button className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Send size={18} /> Submit Application
          </button>
        </form>
      </div>

      <div>
        <h2 style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: 600 }}>Reduction History</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading history...</p>
          ) : (
            history.map((h) => {
              const start = new Date(h.from_date);
              const end = new Date(h.to_date);
              const days = Math.ceil(Math.abs(end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
              
              return (
                <div key={h.id} className="card">
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                    <span style={{ fontWeight: 600 }}>{days} Days Reduction</span>
                    <span style={{ 
                      fontSize: '0.8rem', 
                      padding: '0.25rem 0.5rem', 
                      background: h.status === 'approved' ? '#dcfce7' : h.status === 'pending' ? '#fef3c7' : '#fee2e2', 
                      color: h.status === 'approved' ? '#15803d' : h.status === 'pending' ? '#b45309' : '#b91c1c', 
                      borderRadius: '4px',
                      textTransform: 'capitalize'
                    }}>
                      {h.status}
                    </span>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Period: {h.from_date} to {h.to_date}</div>
                  <div style={{ marginTop: '0.75rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.9rem' }}>
                    <span>Reason: <strong>{h.reason}</strong></span>
                    <button style={{ border: 'none', background: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.85rem' }}>Details</button>
                  </div>
                </div>
              );
            })
          )}
          {!loading && history.length === 0 && <p style={{ color: 'var(--text-muted)', textAlign: 'center', marginTop: '2rem' }}>No history found.</p>}
        </div>
      </div>
    </div>
  )
}
