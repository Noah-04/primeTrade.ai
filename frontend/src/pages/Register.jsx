import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import { Eye, EyeOff, Mail, Lock, User, ArrowRight, Shield, KeyRound } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '', adminKey: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const payload = { name: formData.name, email: formData.email, password: formData.password };
      if (isAdmin && formData.adminKey) {
        payload.adminKey = formData.adminKey;
      }
      await register(payload.name, payload.email, payload.password, payload.adminKey);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      const msg = err.response?.data?.message || 'Registration failed';
      const errors = err.response?.data?.errors;
      if (errors?.length) {
        errors.forEach((e) => toast.error(`${e.field}: ${e.message}`));
      } else {
        toast.error(msg);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-header">
          <div className="auth-logo">⚡</div>
          <h1>Create Account</h1>
          <p>Start managing your tasks today</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="input-group">
            <User size={18} className="input-icon" />
            <input
              id="register-name"
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <Mail size={18} className="input-icon" />
            <input
              id="register-email"
              type="email"
              name="email"
              placeholder="Email Address"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="input-group">
            <Lock size={18} className="input-icon" />
            <input
              id="register-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button
              type="button"
              className="toggle-password"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          <div className="password-hints">
            <span className={formData.password.length >= 8 ? 'valid' : ''}>8+ chars</span>
            <span className={/[A-Z]/.test(formData.password) ? 'valid' : ''}>Uppercase</span>
            <span className={/[0-9]/.test(formData.password) ? 'valid' : ''}>Number</span>
            <span className={/[^A-Za-z0-9]/.test(formData.password) ? 'valid' : ''}>Special</span>
          </div>

          <div className="admin-toggle">
            <button
              type="button"
              className={`toggle-btn ${isAdmin ? 'active' : ''}`}
              onClick={() => setIsAdmin(!isAdmin)}
            >
              <Shield size={16} />
              Register as Admin
            </button>
          </div>

          {isAdmin && (
            <div className="input-group admin-key-input">
              <KeyRound size={18} className="input-icon" />
              <input
                id="register-admin-key"
                type="password"
                name="adminKey"
                placeholder="Admin Secret Key"
                value={formData.adminKey}
                onChange={handleChange}
                required={isAdmin}
              />
            </div>
          )}

          <button type="submit" className="btn-primary" disabled={isLoading}>
            {isLoading ? <div className="btn-spinner"></div> : <>Create Account <ArrowRight size={18} /></>}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
