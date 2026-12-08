export const CORE_MODULE_KEYS = [
  'businessFormation',
  'tax',
  'payrollAndSocialSecurity',
  'employmentAndOhs',
  'dataProtectionAndCyber',
  'amlAndBeneficialOwnership',
  'accountingAuditAndRecords',
  'sectorCustomsEnvironment',
  'enforcementAndPenalties',
];

export const MODULE_CONFIG = {
  businessFormation: {
    name: 'Business formation',
    description: 'Registration, entity setup and the first statutory filings.',
    color: '#2563eb',
    icon: '🏢',
    path: '/compliance/businessFormation',
  },
  tax: {
    name: 'Tax and finance',
    description: 'Income tax, VAT, withholding and payment obligations.',
    color: '#059669',
    icon: '💰',
    path: '/compliance/tax',
  },
  payrollAndSocialSecurity: {
    name: 'Payroll and social security',
    description: 'Payroll withholding, insurance and workforce contributions.',
    color: '#d97706',
    icon: '🧾',
    path: '/compliance/payrollAndSocialSecurity',
  },
  employmentAndOhs: {
    name: 'Employment and OHS',
    description: 'Employment relations, workplace safety and statutory records.',
    color: '#dc2626',
    icon: '🦺',
    path: '/compliance/employmentAndOhs',
  },
  dataProtectionAndCyber: {
    name: 'Data protection and cyber',
    description: 'Personal information, breach handling and cyber controls.',
    color: '#7c3aed',
    icon: '🔒',
    path: '/compliance/dataProtectionAndCyber',
  },
  accountingAuditAndRecords: {
    name: 'Accounting, audit and records',
    description: 'Books, financial statements, audit and retention duties.',
    color: '#0891b2',
    icon: '📚',
    path: '/compliance/accountingAuditAndRecords',
  },
  amlAndBeneficialOwnership: {
    name: 'AML and beneficial ownership',
    description: 'Anti-money-laundering controls and ownership records.',
    color: '#4f46e5',
    icon: '🧭',
    path: '/compliance/amlAndBeneficialOwnership',
  },
  sectorCustomsEnvironment: {
    name: 'Sector, customs and environment',
    description: 'Sector, trade and environmental requirements.',
    color: '#b45309',
    icon: '🌍',
    path: '/compliance/sectorCustomsEnvironment',
  },
  enforcementAndPenalties: {
    name: 'Enforcement and penalties',
    description: 'Enforcement history, penalty exposure and appeals.',
    color: '#be123c',
    icon: '⚠️',
    path: '/compliance/enforcementAndPenalties',
  },
  cipc: { name: 'CIPC', description: 'Companies and Intellectual Property Commission', color: '#2563eb', icon: '🏢', path: '/compliance/cipc' },
  sars: { name: 'SARS Tax', description: 'South African Revenue Service', color: '#059669', icon: '💰', path: '/compliance/sars' },
  labour: { name: 'Labour Law', description: 'Employment and labour compliance', color: '#dc2626', icon: '🦺', path: '/compliance/labour' },
  ohs: { name: 'OHS', description: 'Occupational health and safety', color: '#d97706', icon: '🦺', path: '/compliance/ohs' },
  popia: { name: 'POPIA & PAIA', description: 'Data protection and information access', color: '#7c3aed', icon: '🔒', path: '/compliance/popia' },
  bbee: { name: 'B-BBEE', description: 'Broad-Based Black Economic Empowerment', color: '#0891b2', icon: '🤝', path: '/compliance/bbee' },
  fica: { name: 'FICA', description: 'Financial Intelligence Centre Act', color: '#4f46e5', icon: '🔍', path: '/compliance/fica' },
  municipal: { name: 'Municipal', description: 'Municipal rates, licences and permits', color: '#b45309', icon: '🏛️', path: '/compliance/municipal' },
  industry: { name: 'Industry & Sector', description: 'Sector-specific requirements', color: '#b45309', icon: '🏭', path: '/compliance/industry' },
  'tax-engine': { name: 'Tax Engine', description: 'Tax calculation and optimisation', color: '#059669', icon: '🧮', path: '/compliance/tax-engine' },
};

export function getModuleConfig(moduleKey) {
  return MODULE_CONFIG[moduleKey] || {
    name: moduleKey || 'Compliance module',
    description: 'Operational compliance requirements for this module.',
    color: '#475569',
    icon: '📋',
    path: `/compliance/${moduleKey || ''}`,
  };
}

export function getModuleIcon(moduleKey) {
  return MODULE_CONFIG[moduleKey]?.icon || '📋';
}