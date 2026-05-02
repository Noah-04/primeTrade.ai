import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { taskService, authService } from '../services/endpoints';
import toast from 'react-hot-toast';
import {
  Plus, LogOut, Trash2, Edit3, Check, X, Search,
  ChevronLeft, ChevronRight, ListTodo, Clock, CheckCircle2,
  Zap, UserCheck
} from 'lucide-react';

const STATUS_OPTIONS = ['TODO', 'IN_PROGRESS', 'DONE'];
const PRIORITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH'];

const STATUS_CONFIG = {
  TODO: { label: 'To Do', icon: ListTodo, color: '#94a3b8' },
  IN_PROGRESS: { label: 'In Progress', icon: Clock, color: '#f59e0b' },
  DONE: { label: 'Done', icon: CheckCircle2, color: '#22c55e' },
};

const PRIORITY_CONFIG = {
  LOW: { label: 'Low', color: '#94a3b8' },
  MEDIUM: { label: 'Medium', color: '#f59e0b' },
  HIGH: { label: 'High', color: '#ef4444' },
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'ADMIN';
  const [tasks, setTasks] = useState([]);
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [filters, setFilters] = useState({ status: '', priority: '', search: '', page: 1 });
  const [isLoading, setIsLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [formData, setFormData] = useState({
    title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', assigneeId: '',
  });

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = { page: filters.page, limit: 8 };
      if (filters.status) params.status = filters.status;
      if (filters.priority) params.priority = filters.priority;
      if (filters.search) params.search = filters.search;

      const res = await taskService.getAll(params);
      setTasks(res.data.data.tasks);
      setPagination(res.data.data.pagination);
    } catch (err) {
      toast.error('Failed to fetch tasks');
    } finally {
      setIsLoading(false);
    }
  }, [filters]);

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const res = await authService.getUsers();
      setUsers(res.data.data.users.filter(u => u.role === 'USER'));
    } catch {}
  }, [isAdmin]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const resetForm = () => {
    setFormData({ title: '', description: '', status: 'TODO', priority: 'MEDIUM', dueDate: '', assigneeId: '' });
    setEditingTask(null);
  };

  const openCreateModal = () => {
    resetForm();
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setEditingTask(task);
    setFormData({
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.slice(0, 16) : '',
      assigneeId: task.assigneeId || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = { ...formData };
      if (payload.dueDate) {
        payload.dueDate = new Date(payload.dueDate).toISOString();
      } else {
        delete payload.dueDate;
      }
      if (!payload.assigneeId) payload.assigneeId = null;

      if (editingTask) {
        await taskService.update(editingTask.id, payload);
        toast.success('Task updated');
      } else {
        await taskService.create(payload);
        toast.success('Task created');
      }

      setShowModal(false);
      resetForm();
      fetchTasks();
    } catch (err) {
      const msg = err.response?.data?.message || 'Operation failed';
      toast.error(msg);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this task?')) return;
    try {
      await taskService.delete(id);
      toast.success('Task deleted');
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Delete failed');
    }
  };

  const handleStatusChange = async (task, newStatus) => {
    try {
      if (isAdmin) {
        await taskService.update(task.id, { status: newStatus });
      } else {
        await taskService.updateStatus(task.id, newStatus);
      }
      fetchTasks();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
  };

  const statusCounts = {
    TODO: tasks.filter((t) => t.status === 'TODO').length,
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS').length,
    DONE: tasks.filter((t) => t.status === 'DONE').length,
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <div className="header-logo">⚡</div>
          <div>
            <h1>Dashboard</h1>
            <p>Welcome, {user?.name} <span className="role-badge">{user?.role}</span></p>
          </div>
        </div>
        <button className="btn-logout" onClick={handleLogout}>
          <LogOut size={18} /> Logout
        </button>
      </header>

      <div className="stats-row">
        {Object.entries(STATUS_CONFIG).map(([key, config]) => {
          const Icon = config.icon;
          return (
            <div key={key} className="stat-card" style={{ '--accent': config.color }}>
              <Icon size={24} />
              <div>
                <span className="stat-count">{statusCounts[key] || 0}</span>
                <span className="stat-label">{config.label}</span>
              </div>
            </div>
          );
        })}
        <div className="stat-card" style={{ '--accent': '#8b5cf6' }}>
          <Zap size={24} />
          <div>
            <span className="stat-count">{pagination.total}</span>
            <span className="stat-label">Total</span>
          </div>
        </div>
      </div>

      <div className="toolbar">
        <div className="search-box">
          <Search size={18} />
          <input
            id="search-tasks"
            type="text"
            placeholder="Search tasks..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
          />
        </div>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
        >
          <option value="">All Status</option>
          {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
        </select>
        <select
          id="filter-priority"
          value={filters.priority}
          onChange={(e) => setFilters({ ...filters, priority: e.target.value, page: 1 })}
        >
          <option value="">All Priority</option>
          {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>)}
        </select>
        {isAdmin && (
          <button className="btn-primary btn-create" onClick={openCreateModal}>
            <Plus size={18} /> New Task
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="loading-screen"><div className="spinner"></div></div>
      ) : tasks.length === 0 ? (
        <div className="empty-state">
          <ListTodo size={64} />
          <h2>{isAdmin ? 'No tasks created yet' : 'No tasks assigned to you'}</h2>
          <p>{isAdmin ? 'Create a task and assign it to a member' : 'Your admin will assign tasks to you soon'}</p>
          {isAdmin && (
            <button className="btn-primary" onClick={openCreateModal}><Plus size={18} /> Create Task</button>
          )}
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map((task) => {
            const statusConf = STATUS_CONFIG[task.status];
            const priorityConf = PRIORITY_CONFIG[task.priority];
            const StatusIcon = statusConf.icon;
            return (
              <div key={task.id} className="task-card">
                <div className="task-card-header">
                  <span className="priority-tag" style={{ background: priorityConf.color }}>
                    {priorityConf.label}
                  </span>
                  <span className="task-status-label" style={{ color: statusConf.color }}>
                    <StatusIcon size={14} style={{ marginRight: 4, verticalAlign: 'middle' }} />
                    {statusConf.label}
                  </span>
                </div>
                <h3 className="task-title">{task.title}</h3>
                {task.description && <p className="task-desc">{task.description}</p>}

                {task.assignee && (
                  <div className="task-assignee">
                    <UserCheck size={14} />
                    <span>{task.assignee.name}</span>
                  </div>
                )}

                <div className="task-meta">
                  {task.dueDate && (
                    <span className="task-due">
                      <Clock size={14} />
                      {new Date(task.dueDate).toLocaleDateString()}
                    </span>
                  )}
                </div>

                {!isAdmin && (
                  <div className="status-select-group">
                    <label>Update Status:</label>
                    <select
                      value={task.status}
                      onChange={(e) => handleStatusChange(task, e.target.value)}
                      className="status-select"
                      style={{ borderColor: statusConf.color }}
                    >
                      {STATUS_OPTIONS.map((s) => (
                        <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>
                      ))}
                    </select>
                  </div>
                )}

                {isAdmin && (
                  <div className="task-actions">
                    <button className="btn-icon btn-edit" onClick={() => openEditModal(task)}>
                      <Edit3 size={16} />
                    </button>
                    <button className="btn-icon btn-delete" onClick={() => handleDelete(task.id)}>
                      <Trash2 size={16} />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="pagination">
          <button
            disabled={filters.page <= 1}
            onClick={() => setFilters({ ...filters, page: filters.page - 1 })}
          >
            <ChevronLeft size={18} />
          </button>
          <span>Page {pagination.page} of {pagination.totalPages}</span>
          <button
            disabled={filters.page >= pagination.totalPages}
            onClick={() => setFilters({ ...filters, page: filters.page + 1 })}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {showModal && isAdmin && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingTask ? 'Edit Task' : 'Create Task'}</h2>
              <button className="btn-icon" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit} className="modal-form">
              <div className="form-group">
                <label htmlFor="task-title">Title</label>
                <input
                  id="task-title"
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                  placeholder="What needs to be done?"
                />
              </div>
              <div className="form-group">
                <label htmlFor="task-description">Description</label>
                <textarea
                  id="task-description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Add details..."
                  rows={3}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="task-status">Status</label>
                  <select
                    id="task-status"
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    {STATUS_OPTIONS.map((s) => <option key={s} value={s}>{STATUS_CONFIG[s].label}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label htmlFor="task-priority">Priority</label>
                  <select
                    id="task-priority"
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  >
                    {PRIORITY_OPTIONS.map((p) => <option key={p} value={p}>{PRIORITY_CONFIG[p].label}</option>)}
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label htmlFor="task-assignee">Assign To</label>
                <select
                  id="task-assignee"
                  value={formData.assigneeId}
                  onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })}
                >
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label htmlFor="task-due-date">Due Date</label>
                <input
                  id="task-due-date"
                  type="datetime-local"
                  value={formData.dueDate}
                  onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn-primary">
                  {editingTask ? <><Check size={18} /> Update</> : <><Plus size={18} /> Create</>}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
