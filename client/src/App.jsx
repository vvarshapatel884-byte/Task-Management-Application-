import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LogOut, 
  Plus, 
  Trash2, 
  CheckCircle2, 
  Circle, 
  Calendar, 
  User, 
  Lock,
  LayoutDashboard
} from 'lucide-react';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [user, setUser] = useState(JSON.parse(localStorage.getItem('user')));
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [tasks, setTasks] = useState([]);
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [taskForm, setTaskForm] = useState({ title: '', description: '' });
  const [error, setError] = useState('');

  useEffect(() => {
    if (token) {
      fetchTasks();
    }
  }, [token]);

  const fetchTasks = async () => {
    try {
      const res = await axios.get(`${API_URL}/tasks`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    const endpoint = isLogin ? '/login' : '/register';
    try {
      const res = await axios.post(`${API_URL}${endpoint}`, formData);
      if (isLogin) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user));
        setToken(res.data.token);
        setUser(res.data.user);
      } else {
        setIsLogin(true);
        setFormData({ username: '', password: '' });
        alert('Registration successful! Please login.');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
  };

  const addTask = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post(`${API_URL}/tasks`, taskForm, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks([...tasks, res.data]);
      setTaskForm({ title: '', description: '' });
    } catch (err) {
      console.error(err);
    }
  };

  const toggleTask = async (task) => {
    const newStatus = task.status === 'completed' ? 'pending' : 'completed';
    try {
      const res = await axios.put(`${API_URL}/tasks/${task.id}`, 
        { ...task, status: newStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setTasks(tasks.map(t => t.id === task.id ? res.data : t));
    } catch (err) {
      console.error(err);
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API_URL}/tasks/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTasks(tasks.filter(t => t.id !== id));
    } catch (err) {
      console.error(err);
    }
  };

  if (!token) {
    return (
      <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card" 
          style={{ width: '100%', maxWidth: '400px' }}
        >
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>
              {isLogin ? 'Welcome Back' : 'Join Us'}
            </h1>
            <p style={{ color: 'var(--text-muted)' }}>
              {isLogin ? 'Login to manage your tasks' : 'Create an account to get started'}
            </p>
          </div>

          <form onSubmit={handleAuth}>
            <div style={{ position: 'relative' }}>
              <User size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
              <input 
                type="text" 
                placeholder="Username" 
                style={{ paddingLeft: '2.5rem' }}
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
              />
            </div>
            <div style={{ position: 'relative' }}>
              <Lock size={18} style={{ position: 'absolute', left: '12px', top: '14px', color: 'var(--text-muted)' }} />
              <input 
                type="password" 
                placeholder="Password" 
                style={{ paddingLeft: '2.5rem' }}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                required
              />
            </div>
            {error && <p style={{ color: 'var(--danger)', fontSize: '0.9rem', marginBottom: '1rem' }}>{error}</p>}
            <button type="submit" className="primary" style={{ width: '100%' }}>
              {isLogin ? 'Login' : 'Register'}
            </button>
          </form>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--text-muted)' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span 
              onClick={() => setIsLogin(!isLogin)} 
              style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: 'bold' }}
            >
              {isLogin ? 'Register' : 'Login'}
            </span>
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container">
      <nav style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div className="glass" style={{ padding: '0.5rem', borderRadius: '12px' }}>
            <LayoutDashboard size={24} color="var(--primary)" />
          </div>
          <h1 style={{ fontSize: '1.5rem', fontWeight: '700' }}>TaskFlow</h1>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: '0.9rem', fontWeight: '600' }}>{user?.username}</p>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Premium User</p>
          </div>
          <button onClick={handleLogout} className="glass" style={{ padding: '0.5rem', color: 'var(--danger)' }}>
            <LogOut size={20} />
          </button>
        </div>
      </nav>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '2rem' }}>
        <aside>
          <div className="card" style={{ position: 'sticky', top: '2rem' }}>
            <h2 style={{ marginBottom: '1.5rem', fontSize: '1.25rem' }}>Add New Task</h2>
            <form onSubmit={addTask}>
              <input 
                type="text" 
                placeholder="Task Title" 
                value={taskForm.title}
                onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
                required
              />
              <textarea 
                placeholder="Description (optional)" 
                rows="4"
                value={taskForm.description}
                onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
              />
              <button type="submit" className="primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <Plus size={20} /> Create Task
              </button>
            </form>
          </div>
        </aside>

        <main>
          <div style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.5rem' }}>Your Tasks ({tasks.length})</h2>
          </div>

          <div className="grid" style={{ gridTemplateColumns: '1fr' }}>
            <AnimatePresence>
              {tasks.map((task) => (
                <motion.div 
                  key={task.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="card" 
                  style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '1rem', 
                    padding: '1.25rem',
                    background: task.status === 'completed' ? 'rgba(16, 185, 129, 0.05)' : 'var(--card-bg)'
                  }}
                >
                  <button 
                    onClick={() => toggleTask(task)}
                    style={{ background: 'none', padding: 0, color: task.status === 'completed' ? 'var(--accent)' : 'var(--text-muted)' }}
                  >
                    {task.status === 'completed' ? <CheckCircle2 size={24} /> : <Circle size={24} />}
                  </button>
                  
                  <div style={{ flex: 1 }}>
                    <h3 style={{ 
                      fontSize: '1.1rem', 
                      marginBottom: '0.25rem',
                      textDecoration: task.status === 'completed' ? 'line-through' : 'none',
                      color: task.status === 'completed' ? 'var(--text-muted)' : 'var(--text)'
                    }}>
                      {task.title}
                    </h3>
                    {task.description && (
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{task.description}</p>
                    )}
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginTop: '0.5rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Calendar size={12} /> {new Date(task.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <button 
                    onClick={() => deleteTask(task.id)}
                    style={{ background: 'none', padding: 0, color: 'var(--danger)', opacity: 0.5 }}
                    onMouseEnter={(e) => e.currentTarget.style.opacity = 1}
                    onMouseLeave={(e) => e.currentTarget.style.opacity = 0.5}
                  >
                    <Trash2 size={20} />
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>

            {tasks.length === 0 && (
              <div style={{ textAlign: 'center', padding: '4rem 2rem', color: 'var(--text-muted)' }}>
                <div style={{ marginBottom: '1rem', opacity: 0.5 }}>
                  <Plus size={48} />
                </div>
                <h3>No tasks yet</h3>
                <p>Add your first task to stay organized</p>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
