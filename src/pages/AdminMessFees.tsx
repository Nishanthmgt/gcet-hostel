import * as React from 'react'
import { DollarSign, Search, CheckCircle, XCircle, Clock, Filter, Download } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function AdminMessFees() {
  const [searchTerm, setSearchTerm] = React.useState('')
  const [statusFilter, setStatusFilter] = React.useState('all')
  const [payments, setPayments] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchPayments()
  }, [])

  const fetchPayments = async () => {
    const { data } = await supabase
      .from('mess_payments')
      .select('*, profiles(name, register_number)')
      .order('created_at', { ascending: false })
    
    if (data) setPayments(data)
    setLoading(false)
  }

  const updatePaymentStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from('mess_payments')
      .update({ 
        status,
        paid_date: status === 'paid' ? new Date().toISOString() : null
      })
      .eq('id', id)
    
    if (!error) fetchPayments()
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Mess Fee Management</h2>
        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Download size={18} /> Generate Bill Report
        </button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <Search style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
          <input 
            className="card" 
            style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 3rem', border: '1px solid var(--border)' }} 
            placeholder="Search student by Name or Register Number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          className="card" 
          style={{ padding: '0.75rem 1rem', border: '1px solid var(--border)' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="all">All Status</option>
          <option value="paid">Paid</option>
          <option value="unpaid">Unpaid</option>
        </select>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: 'var(--bg-light)', textAlign: 'left' }}>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Student</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Month</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Amount</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Status</th>
              <th style={{ padding: '1rem', fontSize: '0.85rem', fontWeight: 600 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Loading payments...</td></tr>
            ) : payments.filter(p => {
              const matchesSearch = p.profiles.name.toLowerCase().includes(searchTerm.toLowerCase()) || p.profiles.register_number?.includes(searchTerm);
              const matchesFilter = statusFilter === 'all' || p.status === statusFilter;
              return matchesSearch && matchesFilter;
            }).map((p) => (
              <tr key={p.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td style={{ padding: '1rem' }}>
                  <div style={{ fontWeight: 500 }}>{p.profiles.name}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{p.profiles.register_number}</div>
                </td>
                <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{p.month} 2026</td>
                <td style={{ padding: '1rem', fontSize: '0.9rem', fontWeight: 600 }}>₹ {p.amount}</td>
                <td style={{ padding: '1rem' }}>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    padding: '0.2rem 0.6rem', 
                    borderRadius: '20px', 
                    background: p.status === 'paid' ? '#dcfce7' : '#fee2e2',
                    color: p.status === 'paid' ? '#15803d' : '#991b1b',
                    fontWeight: 600,
                    textTransform: 'uppercase'
                  }}>
                    {p.status}
                  </span>
                  {p.paid_date && <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.2rem' }}>on {new Date(p.paid_date).toLocaleDateString()}</div>}
                </td>
                <td style={{ padding: '1rem' }}>
                  {p.status === 'unpaid' ? (
                    <button onClick={() => updatePaymentStatus(p.id, 'paid')} className="btn btn-primary" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>Mark Paid</button>
                  ) : (
                    <button className="btn" style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem', borderColor: 'var(--primary)', color: 'var(--primary)' }}>Send Receipt</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
