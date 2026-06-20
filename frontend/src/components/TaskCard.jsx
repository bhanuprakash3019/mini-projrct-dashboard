import React from 'react';
import { Trash2, CheckCircle, Clock, PlayCircle, Calendar } from 'lucide-react';

const TaskCard = ({ task, onUpdateStatus, onDeleteTask }) => {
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
        return <span className="badge badge-completed"><CheckCircle size={11} /> Completed</span>;
      case 'In Progress':
        return <span className="badge badge-progress"><PlayCircle size={11} /> In Progress</span>;
      default:
        return <span className="badge badge-pending"><Clock size={11} /> Pending</span>;
    }
  };

  return (
    <div className="glass-panel task-card">
      <div>
        <div className="task-card-header">
          <h4 className="task-card-title">{task.title}</h4>
          {getStatusBadge(task.status)}
        </div>
        <p className="task-card-desc">{task.description}</p>
      </div>

      <div className="task-card-footer">
        <div className="task-date">
          <Calendar size={13} />
          <span>{formatDate(task.created_at)}</span>
        </div>

        <div className="actions-cell">
          {task.status !== 'Completed' && (
            <button 
              onClick={() => onUpdateStatus(task.id || task._id, 'Completed')}
              className="btn btn-secondary btn-circle"
              title="Mark as Completed"
              style={{ color: '#10b981', borderColor: 'rgba(16, 185, 129, 0.2)' }}
            >
              <CheckCircle size={15} />
            </button>
          )}
          {task.status === 'Pending' && (
            <button 
              onClick={() => onUpdateStatus(task.id || task._id, 'In Progress')}
              className="btn btn-secondary btn-circle"
              title="Start Task"
              style={{ color: '#3b82f6', borderColor: 'rgba(59, 130, 246, 0.2)' }}
            >
              <PlayCircle size={15} />
            </button>
          )}
          {task.status === 'In Progress' && (
            <button 
              onClick={() => onUpdateStatus(task.id || task._id, 'Pending')}
              className="btn btn-secondary btn-circle"
              title="Pause Task"
              style={{ color: '#f59e0b', borderColor: 'rgba(245, 158, 11, 0.2)' }}
            >
              <Clock size={15} />
            </button>
          )}
          <button 
            onClick={() => onDeleteTask(task.id || task._id)}
            className="btn btn-danger btn-circle"
            title="Delete Task"
          >
            <Trash2 size={15} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
