import * as React from 'react'
import { Bell, Send, Trash2, Calendar, Megaphone, Info } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function AdminAnnouncements() {
  const [title, setTitle] = React.useState('')
  const [content, setContent] = React.useState('')
  const [target, setTarget] = React.useState('all')
  const [announcements, setAnnouncements] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  React.useEffect(() => {
    fetchAnnouncements()
  }, [])

  const fetchAnnouncements = async () => {
    const { data } = await supabase
      .from('announcements')
      .select('*')
      .order('created_at', { ascending: false })
    
    if (data) setAnnouncements(data)
    setLoading(false)
  }

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error } = await supabase
      .from('announcements')
      .insert([
        {
          title,
          content,
          target_audience: target,
          author_id: user.id
        }
      ])

    if (!error) {
      setTitle('')
      setContent('')
      fetchAnnouncements()
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this announcement?')) return
    const { error } = await supabase.from('announcements').delete().eq('id', id)
    if (!error) fetchAnnouncements()
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem' }}>
      <div className="card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Megaphone size={20} color="var(--primary)" /> Post New Announcement
        </h2>
        <form onSubmit={handlePublish}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Announcement Title</label>
            <input 
              className="card" 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
              placeholder="E.g., Holiday Notice"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Target Audience</label>
            <select 
              className="card" 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              required
            >
              <option value="all">All Hostels</option>
              <option value="Lhozha">Lhozha Boys Hostel</option>
              <option value="Ponni">Ponni Girls Hostel</option>
            </select>
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: 500 }}>Content</label>
            <textarea 
              className="card" 
              rows={5} 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }}
              placeholder="Write announcement details here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
            ></textarea>
          </div>
          <button className="btn btn-primary" style={{ width: '100%', padding: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
            <Send size={18} /> Publish Announcement
          </button>
        </form>
      </div>

      <div className="card">
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>Published Announcements</h2>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {loading ? (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Loading...</p>
          ) : announcements.map((a) => (
            <div key={a.id} style={{ padding: '1.25rem', background: 'var(--bg-light)', borderRadius: '12px', position: 'relative' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 600 }}>{a.title}</h3>
                <button onClick={() => handleDelete(a.id)} style={{ color: '#ef4444', border: 'none', background: 'none', cursor: 'pointer' }}><Trash2 size={16} /></button>
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text)', marginBottom: '1rem' }}>{a.content}</p>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}><Calendar size={14} /> {new Date(a.created_at).toLocaleDateString()}</span>
                <span style={{ background: 'var(--card)', padding: '0.2rem 0.5rem', borderRadius: '4px', border: '1px solid var(--border)' }}>To: {a.target_audience}</span>
              </div>
            </div>
          ))}
          {!loading && announcements.length === 0 && (
            <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '2rem' }}>No announcements found.</p>
          )}
        </div>
      </div>
    </div>
  )
}
