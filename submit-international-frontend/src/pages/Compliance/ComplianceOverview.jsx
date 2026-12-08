import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useComplianceStore } from '../../stores/complianceStore';
import { CORE_MODULE_KEYS, MODULE_CONFIG, getModuleIcon } from './moduleConfig';
import './Compliance.css';

export default function ComplianceOverview() {
  const navigate = useNavigate();
  const { dashboardData, fetchDashboardData } = useComplianceStore();

  useEffect(() => {
    if (!dashboardData) fetchDashboardData();
  }, [dashboardData, fetchDashboardData]);

  const modules = CORE_MODULE_KEYS.map((key) => ({
    key,
    ...MODULE_CONFIG[key],
    score: dashboardData?.moduleHealth?.[key] ?? 0,
  }));
  const total = dashboardData?.total ?? 0;
  const overdue = dashboardData?.overdue ?? 0;
  const score = dashboardData?.complianceScore ?? 0;

  return (
    <div className="compliance-overview">
      <div className="compliance-header">
        <h1>Compliance Management</h1>
        <p>Manage and track your operational requirements in the selected jurisdiction.</p>
      </div>

      <div className="compliance-score-banner">
        <div className="score-circle">
          <span className="score-value">{score}%</span>
        </div>
        <div className="score-info">
          <h2>Overall Compliance Score</h2>
          <p>
            {overdue > 0
              ? `${overdue} overdue item${overdue === 1 ? '' : 's'} require attention`
              : 'All current items are on track'}
          </p>
        </div>
      </div>

      <div className="modules-grid">
        {modules.map((module) => (
          <button
            key={module.key}
            className="module-card"
            onClick={() => navigate(`/compliance/${module.key}`)}
          >
            <div className="module-icon">{getModuleIcon(module.key)}</div>
            <div className="module-info">
              <h3>{module.name}</h3>
              <p>{module.description}</p>
            </div>
            <span className="module-score">{module.score}%</span>
            <span className="module-arrow">&#8250;</span>
          </button>
        ))}
      </div>

      <div className="compliance-overview-footer">
        <span>{total} operational requirement{total === 1 ? '' : 's'}</span>
        <span>{overdue} overdue</span>
        <span>{score}% overall</span>
      </div>
    </div>
  );
}