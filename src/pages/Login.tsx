import * as React from 'react'
import { useNavigate } from 'react-router-dom'
import { LogIn, UserPlus, Shield, User } from 'lucide-react'
import { supabase } from '../lib/supabase'

export default function Login() {
  const navigate = useNavigate()
  const [isLogin, setIsLogin] = React.useState(true)
  const [email, setEmail] = React.useState('')
  const [password, setPassword] = React.useState('')
  const [role, setRole] = React.useState<'student' | 'admin'>('student')
  const [name, setName] = React.useState('')
  const [regNo, setRegNo] = React.useState('')
  const [hostel, setHostel] = React.useState('Lhozha Boys Hostel')
  const [dept, setDept] = React.useState('')
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      if (isLogin) {
        // Login logic
        const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password })
        if (authError) throw authError
        
        // Fetch profile to determine role and redirect
        const { data: profile, error: profileError } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single()
        
        if (profileError) throw profileError

        if (profile?.role === 'admin') navigate('/admin')
        else navigate('/student')
      } else {
        // Registration logic
        const { data, error: authError } = await supabase.auth.signUp({ 
          email, 
          password,
        })
        if (authError) throw authError
        if (!data.user) throw new Error('Registration failed')

        // Create profile in profiles table
        const { error: profileError } = await supabase
          .from('profiles')
          .insert([
            { 
              id: data.user.id, 
              name, 
              register_number: regNo, 
              role, 
              hostel_name: role === 'student' ? hostel : null,
              department: role === 'student' ? dept : null
            }
          ])
        
        if (profileError) throw profileError

        alert('Registration successful! Please login.')
        setIsLogin(true)
      }
    } catch (err: any) {
      setError(err.message || 'Authentication failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
      padding: '1rem'
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div style={{ 
            background: 'var(--primary)', 
            color: 'white', 
            width: '60px', 
            height: '60px', 
            borderRadius: '16px', 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            margin: '0 auto 1rem'
          }}>
            <Shield size={32} />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>{isLogin ? 'Welcome Back' : 'Create Account'}</h2>
          <p style={{ color: 'var(--text-muted)' }}>{isLogin ? 'Login to your hostel dashboard' : 'Register for hostel services'}</p>
        </div>

        <div style={{ display: 'flex', background: 'var(--bg-light)', borderRadius: '8px', padding: '4px', marginBottom: '1.5rem' }}>
          <button 
            className={`btn ${role === 'student' ? 'btn-primary' : ''}`} 
            style={{ flex: 1, border: 'none', background: role === 'student' ? 'var(--primary)' : 'transparent' }}
            onClick={() => setRole('student')}
          >
            <User size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> Student
          </button>
          <button 
            className={`btn ${role === 'admin' ? 'btn-primary' : ''}`} 
            style={{ flex: 1, border: 'none', background: role === 'admin' ? 'var(--primary)' : 'transparent' }}
            onClick={() => setRole('admin')}
          >
            <Shield size={16} style={{ marginRight: '8px', verticalAlign: 'middle' }} /> Admin
          </button>
        </div>

        {error && <div style={{ color: '#ef4444', backgroundColor: '#fee2e2', padding: '0.75rem', borderRadius: '6px', marginBottom: '1rem', fontSize: '0.875rem' }}>{error}</div>}

        <form onSubmit={handleAuth}>
          {!isLogin && (
            <>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Full Name</label>
                <input 
                  type="text" 
                  className="card" 
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Register Number</label>
                <input 
                  type="text" 
                  className="card" 
                  style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
                  value={regNo}
                  onChange={(e) => setRegNo(e.target.value)}
                  required={role === 'student'}
                />
              </div>
              {role === 'student' && (
                <>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Hostel</label>
                    <select 
                      className="card" 
                      style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }}
                      value={hostel}
                      onChange={(e) => setHostel(e.target.value)}
                    >
                      <option value="Lhozha Boys Hostel">Lhozha Boys Hostel</option>
                      <option value="Ponni Girls Hostel">Ponni Girls Hostel</option>
                    </select>
                  </div>
                  <div style={{ marginBottom: '1rem' }}>
                    <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Department</label>
                    <input 
                      type="text" 
                      className="card" 
                      style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
                      value={dept}
                      onChange={(e) => setDept(e.target.value)}
                      placeholder="e.g. Mechanical Engg"
                    />
                  </div>
                </>
              )}
            </>
          )}
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Email Address</label>
            <input 
              type="email" 
              className="card" 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontSize: '0.875rem', fontWeight: 500 }}>Password</label>
            <input 
              type="password" 
              className="card" 
              style={{ width: '100%', padding: '0.75rem', border: '1px solid var(--border)' }} 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%', padding: '0.75rem', fontSize: '1rem' }}
            disabled={loading}
          >
            {loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up')}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '1.5rem' }}>
          <button 
            style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.875rem' }}
            onClick={() => setIsLogin(!isLogin)}
          >
            {isLogin ? "Don't have an account? Sign Up" : 'Already have an account? Sign In'}
          </button>
        </div>
      </div>
    </div>
  )
}
