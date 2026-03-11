import * as React from 'react'
import { PlusCircle, Search, Filter, Edit2, Trash2, Mail, X } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function StudentManagement() {
  const [searchTerm, setSearchTerm] = React.useState('')
  const [hostelFilter, setHostelFilter] = React.useState('all')
  const [showModal, setShowModal] = React.useState(false)
  const [editingStudent, setEditingStudent] = React.useState<any>(null)
  const [students, setStudents] = React.useState<any[]>([])
  const [loading, setLoading] = React.useState(true)

  const [formData, setFormData] = React.useState({
    name: '',
    regNo: '',
    hostel: 'Lhozha Boys Hostel',
    room: '',
    floor: '1st',
    dept: '',
    year: '1st Year'
  })

  React.useEffect(() => {
    fetchStudents()
  }, [])

  const fetchStudents = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'student')
      .order('name')
    
    if (data) setStudents(data)
    setLoading(false)
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this student?')) return
    const { error } = await supabase.from('profiles').delete().eq('id', id)
    if (!error) fetchStudents()
  }

  const handleSave = async () => {
    if (editingStudent) {
      const { error } = await supabase
        .from('profiles')
        .update({
          name: formData.name,
          register_number: formData.regNo,
          hostel_name: formData.hostel,
          room_number: formData.room,
          floor: formData.floor,
          department: formData.dept,
          year: formData.year
        })
        .eq('id', editingStudent.id)
      if (!error) {
        setShowModal(false)
        fetchStudents()
      }
    } else {
      // For adding, usually handled by Auth, but if admin adds directly:
      alert('Admin direct add not implemented. Students should register themselves.')
    }
  }

  const openAddModal = () => {
    setEditingStudent(null)
    setFormData({ name: '', regNo: '', hostel: 'Lhozha', room: '', floor: '1st', dept: '', year: '1st Year' })
    setShowModal(true)
  }

  const openEditModal = (student: any) => {
    setEditingStudent(student)
    setFormData({ 
      name: student.name, 
      regNo: student.regNo, 
      hostel: student.hostel, 
      room: student.room, 
      floor: student.floor,
      dept: 'Computer Science', 
      year: '3rd Year'
    })
    setShowModal(true)
  }

  return (
    <div className="card">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Student Management</h2>
        <button className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }} onClick={openAddModal}>
          <PlusCircle size={18} /> Add New Student
        </button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: '200px' }}>
          <Search style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} size={18} />
          <input 
            type="text" 
            placeholder="Search by name or register number..." 
            style={{ width: '100%', padding: '0.75rem 0.75rem 0.75rem 2.5rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-light)' }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <select 
          style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border)', background: 'var(--bg-light)' }}
          value={hostelFilter}
          onChange={(e) => setHostelFilter(e.target.value)}
        >
          <option value="all">All Hostels</option>
          <option value="Lhozha">Lhozha Boys</option>
          <option value="Ponni">Ponni Girls</option>
        </select>
      </div>

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border)' }}>
              <th style={{ padding: '1rem' }}>Name</th>
              <th style={{ padding: '1rem' }}>Reg No</th>
              <th style={{ padding: '1rem' }}>Hostel</th>
              <th style={{ padding: '1rem' }}>Room/Floor</th>
              <th style={{ padding: '1rem' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ padding: '2rem', textAlign: 'center' }}>Loading students...</td></tr>
            ) : (
              students.filter(s => {
                const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.register_number?.includes(searchTerm);
                const matchesHostel = hostelFilter === 'all' || s.hostel_name?.includes(hostelFilter);
                return matchesSearch && matchesHostel;
              }).map((student) => (
                <tr key={student.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ fontWeight: 500 }}>{student.name}</div>
                  </td>
                  <td style={{ padding: '1rem', color: 'var(--text-muted)', fontSize: '0.9rem' }}>{student.register_number}</td>
                  <td style={{ padding: '1rem' }}>
                    <span style={{ fontSize: '0.8rem', padding: '0.25rem 0.6rem', borderRadius: '12px', background: student.hostel_name?.includes('Lhozha') ? '#dbeafe' : '#fce7f3', color: student.hostel_name?.includes('Lhozha') ? '#1e40af' : '#9d174d' }}>
                      {student.hostel_name}
                    </span>
                  </td>
                  <td style={{ padding: '1rem', fontSize: '0.9rem' }}>{student.room_number || '-'} / {student.floor || '-'}</td>
                  <td style={{ padding: '1rem' }}>
                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                      <button style={{ border: 'none', background: 'none', color: 'var(--primary)', cursor: 'pointer' }} onClick={() => openEditModal(student)}><Edit2 size={16} /></button>
                      <button style={{ border: 'none', background: 'none', color: '#ef4444', cursor: 'pointer' }} onClick={() => handleDelete(student.id)}><Trash2 size={16} /></button>
                      <button style={{ border: 'none', background: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><Mail size={16} /></button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000,
          padding: '1rem'
        }}>
          <div className="card" style={{ width: '100%', maxWidth: '500px', padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: 600 }}>{editingStudent ? 'Edit Student' : 'Add New Student'}</h3>
              <button onClick={() => setShowModal(false)} style={{ border: 'none', background: 'none', cursor: 'pointer' }}><X size={20} /></button>
            </div>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Full Name</label>
                <input style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
              </div>
              <div style={{ gridColumn: 'span 2' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Register Number</label>
                <input style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={formData.regNo} onChange={e => setFormData({...formData, regNo: e.target.value})} />
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Hostel</label>
                <select style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={formData.hostel} onChange={e => setFormData({...formData, hostel: e.target.value})}>
                  <option value="Lhozha">Lhozha</option>
                  <option value="Ponni">Ponni</option>
                </select>
              </div>
              <div>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.85rem' }}>Room No</label>
                <input style={{ width: '100%', padding: '0.6rem', border: '1px solid var(--border)', borderRadius: '6px' }} value={formData.room} onChange={e => setFormData({...formData, room: e.target.value})} />
              </div>
            </div>

            <button className="btn btn-primary" style={{ width: '100%', marginTop: '2rem', padding: '0.75rem' }} onClick={() => setShowModal(false)}>
              {editingStudent ? 'Update Details' : 'Register Student'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
