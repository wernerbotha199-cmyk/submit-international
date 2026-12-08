import { Routes, Route } from 'react-router-dom';
import ModulePage from './ModulePage';
import ComplianceOverview from './ComplianceOverview';

export default function ComplianceRouter() {
  return (
    <Routes>
      <Route index element={<ComplianceOverview />} />
      <Route path=":moduleId" element={<ModulePage />} />
    </Routes>
  );
}