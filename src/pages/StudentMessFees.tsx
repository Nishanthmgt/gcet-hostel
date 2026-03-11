import * as React from 'react'
import { DollarSign, Download, Clock, CheckCircle2, AlertCircle, Calendar, Info } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function StudentMessFees() {
  const [fees, setFees] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchFees()
  }, [])

  const fetchFees = async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('mess_payments')
      .select('*')
      .eq('student_id', user.id)
      .order('created_at', { ascending: false })
    
    if (data) setFees(data)
    setLoading(false)
  }

  if (loading) return <div style={{ padding: '2rem', textAlign: 'center' }}>Loading mess fees...</div>

  const currentMonth = fees[0] || { month: 'N/A', amount: 0, status: 'unpaid' }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '2rem' }}>
      <div className="card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>Current Month Bill</h2>
        <div style={{ background: 'var(--bg-light)', padding: '2rem', borderRadius: '16px', textAlign: 'center', marginBottom: '1.5rem' }}>
          <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{currentMonth.month} 2026 Net Amount</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 700, color: 'var(--primary)' }}>₹ {currentMonth.amount}</div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '0.5rem', color: currentMonth.status === 'paid' ? '#10b981' : '#f59e0b', fontSize: '0.85rem', fontWeight: 600 }}>
            {currentMonth.status === 'paid' ? <CheckCircle2 size={16} /> : <Clock size={16} />}
            {currentMonth.status === 'paid' ? 'Paid Successfully' : 'Payment Pending'}
          </div>
        </div>
        
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Net Payable</span>
            <span style={{ fontWeight: 700 }}>₹ {currentMonth.amount}</span>
          </div>
        </div>

        {currentMonth.status === 'paid' && (
          <button className="btn btn-primary" style={{ width: '100%', padding: '0.8rem', marginTop: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Download size={18} /> Download Bill Receipt
          </button>
        )}
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>Payment History</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {fees.map((f, idx) => (
            <div key={idx} style={{ padding: '1.25rem', border: '1px solid var(--border)', borderRadius: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                <span style={{ fontWeight: 600 }}>{f.month} 2026</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 600, color: f.status === 'paid' ? '#10b981' : '#f59e0b', textTransform: 'capitalize' }}>{f.status}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                <span>Amount: ₹ {f.amount}</span>
                {f.paid_date && <span>Date: {new Date(f.paid_date).toLocaleDateString()}</span>}
              </div>
            </div>
          ))}
          {fees.length === 0 && <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No payment history found.</p>}
        </div>
        
        <div style={{ marginTop: '2rem', padding: '1rem', background: '#eff6ff', borderRadius: '12px', border: '1px solid #dbeafe', display: 'flex', gap: '0.75rem' }}>
          <Info size={20} color="#3b82f6" />
          <p style={{ fontSize: '0.8rem', color: '#1e40af' }}>
            Mess bills are generated on the 1st of every month. Payments made after the 15th will incur a late fee of ₹100.
          </p>
        </div>
      </div>
    </div>
  )
}
