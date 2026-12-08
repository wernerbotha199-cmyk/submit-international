import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useComplianceStore } from '../../stores/complianceStore';
import { getModuleConfig, getModuleIcon } from './moduleConfig';
import Icon from '../../components/Icon';
import toast from 'react-hot-toast';
import './Compliance.css';

function ProvenanceBadge({ verificationStatus }) {
  const label = verificationStatus === 'legally-reviewed'
    ? 'Legally reviewed'
    : verificationStatus === 'production-verified'
      ? 'Production verified'
      : 'Live profile';
  return <span className="prov-badge prov-live"><Icon name="globe" size={13} /> {label}</span>;
}

function isOverdue(requirement) {
  if (!requirement.dueDate || requirement.status === 'completed') return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(requirement.dueDate) < today;
}

function sourceLabel(source) {
  if (!source) return '';
  if (typeof source === 'string') return source;
  return source.citation || source.title || source.url || '';
}

export default function ModulePage() {
  const { moduleId } = useParams();
  const navigate = useNavigate();
  const { moduleData, loading, fetchModuleData, updateComplianceStatus, clearModuleData } = useComplianceStore();
  const [selectedRequirement, setSelectedRequirement] = useState(null);
  const [statusFilter, setStatusFilter] = useState('all');
  const [updating, setUpdating] = useState(false);

  const moduleConfig = getModuleConfig(moduleId);

  useEffect(() => {
    fetchModuleData(moduleId);
    return () => clearModuleData();
  }, [moduleId, fetchModuleData, clearModuleData]);

  const handleStatusChange = async (statusId, newStatus) => {
    setUpdating(true);
    try {
      await updateComplianceStatus(statusId, { status: newStatus });
      toast.success('Status updated successfully');
      await fetchModuleData(moduleId);
    } catch (error) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  const filteredRequirements = useMemo(() => {
    return (moduleData?.requirements || []).filter((requirement) => {
      if (statusFilter === 'all') return true;
      if (statusFilter === 'overdue') return isOverdue(requirement);
      return requirement.status === statusFilter;
    });
  }, [moduleData, statusFilter]);

  if (loading && !moduleData) {
    return <div className="module-loading">Loading {moduleConfig.name}...</div>;
  }

  return (
    <div className="module-page">
      <div className="module-header">
        <button className="back-button" onClick={() => navigate('/compliance')}>
          <Icon name="chevronLeft" size={16} /> Back
        </button>
        <div className="module-title">
          <h1>{moduleConfig.name}</h1>
          <p>{moduleConfig.description}</p>
        </div>
        <button className="resolve-btn" onClick={() => fetchModuleData(moduleId)} title="Refresh module requirements">
          <Icon name="refresh" size={16} />
          Refresh
        </button>
      </div>

      <div className="module-summary">
        <div className="summary-stat">
          <span className="stat-value">{moduleData?.summary?.total || 0}</span>
          <span className="stat-label">Total</span>
        </div>
        <div className="summary-stat completed">
          <span className="stat-value">{moduleData?.summary?.completed || 0}</span>
          <span className="stat-label">Completed</span>
        </div>
        <div className="summary-stat pending">
          <span className="stat-value">{moduleData?.summary?.pending || 0}</span>
          <span className="stat-label">Pending</span>
        </div>
        <div className="summary-stat overdue">
          <span className="stat-value">{moduleData?.summary?.overdue || 0}</span>
          <span className="stat-label">Overdue</span>
        </div>
      </div>

      <div className="filter-bar">
        <button className={`filter-btn ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>All</button>
        <button className={`filter-btn ${statusFilter === 'pending' ? 'active' : ''}`} onClick={() => setStatusFilter('pending')}>Pending</button>
        <button className={`filter-btn ${statusFilter === 'in_progress' ? 'active' : ''}`} onClick={() => setStatusFilter('in_progress')}>In Progress</button>
        <button className={`filter-btn ${statusFilter === 'overdue' ? 'active' : ''}`} onClick={() => setStatusFilter('overdue')}>Overdue</button>
        <button className={`filter-btn ${statusFilter === 'completed' ? 'active' : ''}`} onClick={() => setStatusFilter('completed')}>Completed</button>
      </div>

      <div className="requirements-list">
        {filteredRequirements.length === 0 ? (
          <div className="empty-state">
            <p>No compliance requirements match this filter for {moduleConfig.name}.</p>
          </div>
        ) : (
          filteredRequirements.map((requirement) => (
            <div
              key={requirement.id}
              className={`requirement-card ${requirement.status || 'pending'}`}
              onClick={() => setSelectedRequirement(requirement)}
            >
              <div className="req-header">
                <span className={`status-badge ${requirement.status || 'pending'}`}>
                  {requirement.status || 'pending'}
                </span>
                <ProvenanceBadge verificationStatus={requirement.verificationStatus} />
                {requirement.regulationCode && (
                  <span className="regulation-code">{requirement.regulationCode}</span>
                )}
                {isOverdue(requirement) && <span className="overdue-flag">Overdue</span>}
              </div>
              <h3 className="req-name">{requirement.name}</h3>
              {requirement.description && <p className="req-description">{requirement.description}</p>}
              <div className="req-footer">
                {requirement.dueDate && (
                  <span className="due-date">Due: {new Date(requirement.dueDate).toLocaleDateString('en-ZA')}</span>
                )}
                {requirement.cadence && <span className="frequency">{requirement.cadence}</span>}
                <span className="verification">Live profile</span>
              </div>

              {requirement.tasks?.length > 0 && (
                <div className="task-list">
                  {requirement.tasks.map((task) => (
                    <div className="task-row" key={task.id}>
                      <span className={`task-status ${task.status || 'pending'}`}>{task.status || 'pending'}</span>
                      <span className="task-name">{task.name}</span>
                      <span className="task-due">
                        {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-ZA') : 'No due date'}
                      </span>
                      {task.status !== 'completed' && (
                        <button
                          className="action-btn complete"
                          disabled={updating}
                          onClick={(event) => {
                            event.stopPropagation();
                            handleStatusChange(task.id, 'completed');
                          }}
                        >
                          Complete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}

              {requirement.status !== 'completed' && (
                <div className="req-actions" onClick={(event) => event.stopPropagation()}>
                  <button
                    className="action-btn complete"
                    disabled={updating}
                    onClick={() => handleStatusChange(requirement.id, 'completed')}
                  >
                    Mark requirement complete
                  </button>
                  <button
                    className="action-btn progress"
                    disabled={updating}
                    onClick={() => handleStatusChange(requirement.id, 'in_progress')}
                  >
                    In Progress
                  </button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      {selectedRequirement && (
        <div className="modal-overlay" onClick={() => setSelectedRequirement(null)}>
          <div className="modal-content" onClick={(event) => event.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedRequirement(null)}>&times;</button>
            <h2>{selectedRequirement.name}</h2>
            <p className="modal-description">{selectedRequirement.description}</p>
            <div className="modal-details">
              <div className="detail-row">
                <span>Regulation Code:</span>
                <strong>{selectedRequirement.regulationCode || 'N/A'}</strong>
              </div>
              <div className="detail-row">
                <span>Cadence:</span>
                <strong>{selectedRequirement.cadence || 'Ad-hoc'}</strong>
              </div>
              <div className="detail-row">
                <span>Due Date:</span>
                <strong>{selectedRequirement.dueDate ? new Date(selectedRequirement.dueDate).toLocaleDateString('en-ZA') : 'Not set'}</strong>
              </div>
              <div className="detail-row">
                <span>Verification:</span>
                <strong className={`status-text ${selectedRequirement.verificationStatus || 'research'}`}>
                  {selectedRequirement.verificationStatus === 'research' ? 'Live profile' : selectedRequirement.verificationStatus || 'Live profile'}
                </strong>
              </div>
              <div className="detail-row">
                <span>Status:</span>
                <strong className={`status-text ${selectedRequirement.status || 'pending'}`}>
                  {selectedRequirement.status || 'pending'}
                </strong>
              </div>
            </div>

            {Array.isArray(selectedRequirement.sourceReferences) && selectedRequirement.sourceReferences.length > 0 && (
              <div className="source-list">
                <h4>Sources</h4>
                {selectedRequirement.sourceReferences.map((source, index) => (
                  <a
                    key={index}
                    href={source.url || '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {sourceLabel(source) || `Source ${index + 1}`}
                  </a>
                ))}
              </div>
            )}

            {selectedRequirement.tasks?.length > 0 && (
              <div className="task-list">
                <h4>Tasks</h4>
                {selectedRequirement.tasks.map((task) => (
                  <div className="task-row" key={task.id}>
                    <span className={`task-status ${task.status || 'pending'}`}>{task.status || 'pending'}</span>
                    <span className="task-name">{task.name}</span>
                    <span className="task-due">
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString('en-ZA') : 'No due date'}
                    </span>
                    {task.status !== 'completed' && (
                      <button
                        className="action-btn complete"
                        disabled={updating}
                        onClick={() => handleStatusChange(task.id, 'completed')}
                      >
                        Complete
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {selectedRequirement.status !== 'completed' && (
              <div className="modal-actions">
                <button
                  className="action-btn complete"
                  disabled={updating}
                  onClick={() => handleStatusChange(selectedRequirement.id, 'completed')}
                >
                  Mark requirement complete
                </button>
                <button
                  className="action-btn progress"
                  disabled={updating}
                  onClick={() => handleStatusChange(selectedRequirement.id, 'in_progress')}
                >
                  In Progress
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}