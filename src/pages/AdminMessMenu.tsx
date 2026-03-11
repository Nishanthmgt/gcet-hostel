import * as React from 'react'
import { Save, RefreshCw, AlertCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function AdminMessMenu() {
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
  const [selectedDay, setSelectedDay] = React.useState('Monday')
  const [loading, setLoading] = React.useState(true)
  
  const [menu, setMenu] = React.useState({
    breakfast: '',
    lunch: '',
    dinner: ''
  })

  React.useEffect(() => {
    fetchMenu()
  }, [selectedDay])

  const fetchMenu = async () => {
    setLoading(true)
    const { data } = await supabase
      .from('mess_menu')
      .select('*')
      .eq('day', selectedDay)
      .single()
    
    if (data) {
      setMenu({
        breakfast: data.breakfast || '',
        lunch: data.lunch || '',
        dinner: data.dinner || ''
      })
    } else {
      setMenu({ breakfast: '', lunch: '', dinner: '' })
    }
    setLoading(false)
  }

  const handleSave = async () => {
    const { error } = await supabase
      .from('mess_menu')
      .upsert({
        day: selectedDay,
        breakfast: menu.breakfast,
        lunch: menu.lunch,
        dinner: menu.dinner,
        last_updated: new Date().toISOString()
      }, { onConflict: 'day' })
    
    if (!error) alert('Menu updated successfully!')
  }

  return (
    <div style={{ maxWidth: '800px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Mess Menu Management</h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button className="btn" style={{ background: '#e2e8f0', color: 'var(--text)' }} onClick={fetchMenu}><RefreshCw size={18} /> Reset</button>
          <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={handleSave}>
            <Save size={18} /> Save Changes
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '2rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
        {days.map(day => (
          <button 
            key={day} 
            className={`btn ${selectedDay === day ? 'btn-primary' : ''}`}
            style={{ 
              background: selectedDay === day ? 'var(--primary)' : 'var(--card)', 
              color: selectedDay === day ? 'white' : 'var(--text)',
              border: '1px solid var(--border)',
              whiteSpace: 'nowrap'
            }}
            onClick={() => setSelectedDay(day)}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1.5rem', color: 'var(--primary)' }}>{selectedDay}'s Menu</h3>
        
        {loading ? (
          <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading menu...</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            {['breakfast', 'lunch', 'dinner'].map((meal) => (
              <div key={meal}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 600, fontSize: '0.9rem', textTransform: 'capitalize' }}>{meal}</label>
                <textarea 
                  className="card" 
                  rows={2} 
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)', background: 'var(--bg-light)' }}
                  value={(menu as any)[meal]}
                  onChange={(e) => setMenu({...menu, [meal]: e.target.value})}
                ></textarea>
              </div>
            ))}
          </div>
        )}

        <div style={{ marginTop: '2rem', padding: '1rem', background: '#eff6ff', borderRadius: '8px', display: 'flex', gap: '1rem', border: '1px solid #bfdbfe' }}>
          <AlertCircle style={{ color: '#2563eb' }} />
          <p style={{ fontSize: '0.85rem', color: '#1e40af' }}>
            Updating the menu here will immediately reflect on all student dashboards for the selected day.
          </p>
        </div>
      </div>
    </div>
  )
}
