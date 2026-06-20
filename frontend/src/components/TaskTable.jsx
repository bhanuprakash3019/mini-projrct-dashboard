import React from 'react';
import { Trash2, CheckCircle, Clock, PlayCircle } from 'lucide-react';

const TaskTable = ({ tasks, onUpdateStatus, onDeleteTask }) => {
  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString(undefined, { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Completed':
        return <span className="badge badge-completed"><CheckCircle size={12} /> Completed</span>;
      case 'In Progress':
        return <span className="badge badge-progress"><PlayCircle size={12} /> In Progress</span>;
      default:
        return <span className="badge badge-pending"><Clock size={12} /> Pending</span>;
    }
  };

  return (
    <div className="glass-panel table-responsive">
      <table className="task-table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Description</th>
            <th>Status</th>
            <th>Created Date</th>
            <th style={{ textAlign: 'right' }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {tasks.map((task) => (
            <tr key={task.id || task._id}>
              <td style={{ fontWeight: 600 }}>{task.title}</td>
              <td style={{ color: 'var(--text-secondary)', maxWidth: '300px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={task.description}>
                {task.description}
              </td>
              <td>{getStatusBadge(task.status)}</td>
              <td className="task-date">{formatDate(task.created_at)}</td>
              <td>
                <div className="actions-cell" style={{ justifyContent: 'flex-end' }}>
                  {task.status !== 'Completed' && (
                    <button 
                      onClick={() => onUpdateStatus(task.id || task._id, 'Completed')}
                      className="btn btn-secondary btn-circle"
                      title="Mark as Completed"
                      style={{ color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.2)' }}
                    >
                      <CheckCircle size={16} />
                    </button>
                  )}
                  {task.status === 'Pending' && (
                    <button 
                      onClick={() => onUpdateStatus(task.id || task._id, 'In Progress')}
                      className="btn btn-secondary btn-circle"
                      title="Start Task"
                      style={{ color: '#3b82f6', borderColor: 'rgba(59, 130, 246, 0.2)' }}
                    >
                      <PlayCircle size={16} />
                    </button>
                  )}
                  {task.status === 'In Progress' && (
                    <button 
                      onClick={() => onUpdateStatus(task.id || task._id, 'Pending')}
                      className="btn btn-secondary btn-circle"
                      title="Pause Task"
                      style={{ color: '#f59e0b', borderColor: 'rgba(245, 158, 11, 0.2)' }}
                    >
                      <Clock size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => onDeleteTask(task.id || task._id)}
                    className="btn btn-danger btn-circle"
                    title="Delete Task"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TaskTable;
