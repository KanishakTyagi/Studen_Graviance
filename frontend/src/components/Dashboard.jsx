import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const Dashboard = () => {
  const [grievances, setGrievances] = sizes => useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Academic'
  });
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  
  const navigate = useNavigate();
  const userName = localStorage.getItem('userName') || 'Student';

  const fetchGrievances = async () => {
    try {
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await axios.get(`${API_URL}/grievances`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGrievances(res.data);
    } catch (err) {
      if (err.response?.status === 401) handleLogout();
      console.error(err);
    }
  };

  useEffect(() => {
    fetchGrievances();
  }, []);

  const onChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const token = localStorage.getItem('token');
    const config = { headers: { Authorization: `Bearer ${token}` } };

    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      if (editingId) {
        await axios.put(`${API_URL}/grievances/${editingId}`, formData, config);
        setEditingId(null);
      } else {
        await axios.post(`${API_URL}/grievances`, formData, config);
      }
      setFormData({ title: '', description: '', category: 'Academic' });
      fetchGrievances();
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving grievance');
    }
  };

  const onEdit = (g) => {
    setEditingId(g._id);
    setFormData({
      title: g.title,
      description: g.description,
      category: g.category
    });
  };

  const onDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this grievance?')) {
      try {
        const token = localStorage.getItem('token');
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
        await axios.delete(`${API_URL}/grievances/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchGrievances();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const onSearch = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
      const res = await axios.get(`${API_URL}/grievances/search?title=${search}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setGrievances(res.data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userName');
    navigate('/login');
  };

  return (
    <div className="dashboard-layout">
      <nav className="navbar">
        <div className="navbar-brand">SGMS Portal</div>
        <div className="navbar-user">
          <span style={{ fontSize: '0.875rem', fontWeight: 500 }}>Welcome, {userName}</span>
          <button onClick={handleLogout} className="btn btn-secondary btn-sm">Logout</button>
        </div>
      </nav>

      <main className="main-content">
        {/* Left Column: Form */}
        <section>
          <div className="card" style={{ position: 'sticky', top: '100px' }}>
            <div className="card-header">
              <h3 className="card-title">{editingId ? 'Edit Grievance' : 'Submit Grievance'}</h3>
            </div>
            <div className="card-body">
              {error && <div className="alert alert-error">{error}</div>}
              <form onSubmit={onSubmit}>
                <div className="form-group">
                  <label className="form-label">Title</label>
                  <input
                    type="text"
                    name="title"
                    className="form-input"
                    value={formData.title}
                    onChange={onChange}
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={onChange}
                    required
                  >
                    <option value="Academic">Academic</option>
                    <option value="Hostel">Hostel</option>
                    <option value="Transport">Transport</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    className="form-textarea"
                    value={formData.description}
                    onChange={onChange}
                    required
                  ></textarea>
                </div>
                
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary">
                    {editingId ? 'Update' : 'Submit'}
                  </button>
                  {editingId && (
                    <button 
                      type="button" 
                      className="btn btn-secondary"
                      onClick={() => {
                        setEditingId(null);
                        setFormData({ title: '', description: '', category: 'Academic' });
                      }}
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>
          </div>
        </section>

        {/* Right Column: List & Search */}
        <section>
          <div className="card">
            <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 className="card-title">My Grievances</h3>
              <form onSubmit={onSearch} style={{ display: 'flex', gap: '0.5rem' }}>
                <input
                  type="text"
                  placeholder="Search by title..."
                  className="form-input"
                  style={{ padding: '0.5rem 1rem' }}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary btn-sm">Search</button>
                {search && (
                  <button type="button" className="btn btn-secondary btn-sm" onClick={() => { setSearch(''); fetchGrievances(); }}>
                    Clear
                  </button>
                )}
              </form>
            </div>
            
            <div className="card-body">
              {grievances.length === 0 ? (
                <div className="empty-state">
                  <p>No grievances found.</p>
                </div>
              ) : (
                <div className="grievance-list">
                  {grievances.map(g => (
                    <div key={g._id} className="grievance-item">
                      <div className="grievance-header">
                        <div>
                          <h4 className="grievance-title">{g.title}</h4>
                          <div className="grievance-meta">
                            <span>{new Date(g.date).toLocaleDateString()}</span>
                            <span className="badge badge-category">{g.category}</span>
                            <span className={`badge ${g.status === 'Resolved' ? 'badge-resolved' : 'badge-pending'}`}>
                              {g.status}
                            </span>
                          </div>
                        </div>
                      </div>
                      <p className="grievance-desc">{g.description}</p>
                      <div className="grievance-actions">
                        <button className="btn btn-secondary btn-sm" onClick={() => onEdit(g)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => onDelete(g._id)}>Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
