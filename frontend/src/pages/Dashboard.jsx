import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { taskService } from '../services/api';
import { useToast } from '../contexts/ToastContext';
import StatsCard from '../components/StatsCard';
import CustomChart from '../components/CustomChart';
import TaskTable from '../components/TaskTable';
import TaskCard from '../components/TaskCard';
import { 
  ListChecks, 
  Clock, 
  CheckCircle2, 
  PlayCircle,
  Grid, 
  List, 
  Search, 
  Plus, 
  Calendar,
  AlertCircle,
  Inbox
} from 'lucide-react';

const Dashboard = () => {
  const { showToast } = useToast();
  const navigate = useNavigate();

  // Tasks state
  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({ total: 0, pending: 0, inProgress: 0, completed: 0 });
  const [loading, setLoading] = useState(true);

  // Filter, search, pagination state
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [status, setStatus] = useState('');
  const [sortBy, setSortBy] = useState('created_at');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(6);
  const [totalPages, setTotalPages] = useState(1);
  const [totalTasks, setTotalTasks] = useState(0);

  // View mode state
  const [viewMode, setViewMode] = useState(localStorage.getItem('viewMode') || 'grid');

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset page on search change
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  // Fetch Tasks and stats
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Get Stats
      const statsData = await taskService.getStats();
      if (statsData.success) {
        setStats(statsData.stats);
      }

      // Get Tasks
      const tasksData = await taskService.getTasks({
        search: debouncedSearch,
        status,
        sortBy,
        sortOrder,
        page,
        limit
      });

      if (tasksData.success) {
        setTasks(tasksData.tasks);
        setTotalTasks(tasksData.pagination.totalTasks);
        setTotalPages(tasksData.pagination.totalPages);
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to load dashboard data', 'error');
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, status, sortBy, sortOrder, page, limit, showToast]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Save viewMode preference
  const toggleViewMode = (mode) => {
    setViewMode(mode);
    localStorage.setItem('viewMode', mode);
  };

  // Delete task action
  const handleDeleteTask = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      const res = await taskService.deleteTask(id);
      if (res.success) {
        showToast('Task deleted successfully', 'success');
        fetchData();
      }
    } catch (err) {
      console.error(err);
      showToast('Failed to delete task', 'error');
    }
  };

  // Update status action
  const handleUpdateStatus = async (id, newStatus) => {
    try {
      const res = await taskService.updateTask(id, { status: newStatus });
      if (res.success) {
        showToast(`Task updated to ${newStatus}`, 'success');
        fetchData();
      }
    } catch (err) {
      console.error(err);
      showToast(err.response?.data?.message || 'Failed to update task status', 'error');
    }
  };

  return (
    <div className="main-content">
      {/* Upper Panel: Title & Actions */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>Project Workspace</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Track, schedule, and complete your tasks</p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/add-task')}>
          <Plus size={16} />
          <span>New Task</span>
        </button>
      </div>

      {/* Metrics Row */}
      <div className="stats-grid">
        <StatsCard title="Total Tasks" value={stats.total} icon={ListChecks} colorClass="indigo" />
        <StatsCard title="Pending" value={stats.pending} icon={Clock} colorClass="yellow" />
        <StatsCard title="In Progress" value={stats.inProgress} icon={PlayCircle} colorClass="blue" />
        <StatsCard title="Completed" value={stats.completed} icon={CheckCircle2} colorClass="green" />
      </div>

      {/* Visual Statistics section */}
      <div style={{ marginBottom: '2.5rem' }}>
        <CustomChart stats={stats} />
      </div>

      {/* Control bar: Search, filters, sort, layouts */}
      <div className="controls-bar">
        <div className="search-input-wrapper">
          <Search className="search-icon" size={18} />
          <input
            type="text"
            className="search-input"
            placeholder="Search by title or description..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters-group">
          {/* Status filter */}
          <select 
            className="select-input" 
            value={status} 
            onChange={(e) => { setStatus(e.target.value); setPage(1); }}
          >
            <option value="">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>

          {/* Sort selection */}
          <select 
            className="select-input" 
            value={`${sortBy}-${sortOrder}`} 
            onChange={(e) => {
              const [field, order] = e.target.value.split('-');
              setSortBy(field);
              setSortOrder(order);
              setPage(1);
            }}
          >
            <option value="created_at-desc">Newest First</option>
            <option value="created_at-asc">Oldest First</option>
            <option value="title-asc">Title (A-Z)</option>
            <option value="title-desc">Title (Z-A)</option>
          </select>

          {/* Grid/Table view toggles */}
          <div className="view-toggle-btn">
            <button 
              className={`view-btn ${viewMode === 'grid' ? 'active' : ''}`}
              onClick={() => toggleViewMode('grid')}
              title="Grid View"
            >
              <Grid size={16} />
            </button>
            <button 
              className={`view-btn ${viewMode === 'table' ? 'active' : ''}`}
              onClick={() => toggleViewMode('table')}
              title="Table View"
            >
              <List size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Tasks listing area */}
      <div className="tasks-container">
        {loading ? (
          <div className="loading-spinner" />
        ) : tasks.length === 0 ? (
          // Empty State view with premium aesthetics
          <div className="glass-panel empty-state">
            <div className="empty-state-icon">
              <Inbox size={48} />
            </div>
            <h3>No Tasks Found</h3>
            <p>
              {debouncedSearch || status 
                ? "Try refining your search queries or status filters." 
                : "Get started by adding your first project task to this workspace."}
            </p>
            {!debouncedSearch && !status && (
              <button className="btn btn-primary" onClick={() => navigate('/add-task')}>
                <Plus size={16} />
                <span>Create Task</span>
              </button>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <TaskTable 
            tasks={tasks} 
            onUpdateStatus={handleUpdateStatus} 
            onDeleteTask={handleDeleteTask} 
          />
        ) : (
          <div className="tasks-grid">
            {tasks.map((task) => (
              <TaskCard 
                key={task.id || task._id} 
                task={task} 
                onUpdateStatus={handleUpdateStatus} 
                onDeleteTask={handleDeleteTask} 
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination component */}
      {!loading && totalPages > 1 && (
        <div className="pagination">
          <button 
            className="page-btn" 
            onClick={() => setPage(prev => Math.max(prev - 1, 1))}
            disabled={page === 1}
          >
            &laquo;
          </button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pNum) => (
            <button 
              key={pNum} 
              className={`page-btn ${page === pNum ? 'active' : ''}`}
              onClick={() => setPage(pNum)}
            >
              {pNum}
            </button>
          ))}
          <button 
            className="page-btn" 
            onClick={() => setPage(prev => Math.min(prev + 1, totalPages))}
            disabled={page === totalPages}
          >
            &raquo;
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
