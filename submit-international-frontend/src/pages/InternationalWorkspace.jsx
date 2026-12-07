import { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import './InternationalWorkspace.css';

const MODULES = [
  ['businessFormation','Business formation'],['tax','Tax and VAT/GST'],['payrollAndSocialSecurity','Payroll and social security'],
  ['employmentAndOhs','Employment and OHS'],['dataProtectionAndCyber','Data protection and cyber'],
  ['amlAndBeneficialOwnership','AML and beneficial ownership'],['accountingAuditAndRecords','Accounting, audit and records'],
  ['sectorCustomsEnvironment','Sector, customs and environment'],['enforcementAndPenalties','Enforcement and penalties'],
];
const blankCompany={name:'',countryCode:'ZA',registrationNumber:'',entityType:'',taxReference:''};

export default function InternationalWorkspace(){
 const [countries,setCountries]=useState([]);
 const [companies,setCompanies]=useState([]);
 const [companyId,setCompanyId]=useState('');
 const [companyForm,setCompanyForm]=useState(blankCompany);
 const [taskForm,setTaskForm]=useState({title:'',description:'',dueDate:'',priority:'normal'});
 const [obligationForm,setObligationForm]=useState({moduleKey:'tax',obligationCode:'',title:'',description:'',cadence:'monthly',verificationStatus:'research'});
 const [tasks,setTasks]=useState([]),[obligations,setObligations]=useState([]),[dashboard,setDashboard]=useState(null);
 const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false);
 const selected=companies.find(c=>c.id===companyId);
 const loadCompanies=useCallback(async()=>{
  const [co,cu]=await Promise.all([api.get('/companies'),api.get('/regions/countries')]);
  setCompanies(co.data.data||[]);setCountries(cu.data.data||[]);
  const list=co.data.data||[];setCompanyId(current=>list.some(c=>c.id===current)?current:(list[0]?.id||''));
 },[]);
 const loadWorkspace=useCallback(async(id)=>{
  if(!id){setTasks([]);setObligations([]);setDashboard(null);return;}
  const [t,o,d]=await Promise.all([
   api.get(`/runtime/companies/${id}/tasks`),api.get(`/runtime/companies/${id}/obligations`),api.get(`/runtime/companies/${id}/dashboard`)
  ]);
  setTasks(t.data.data||[]);setObligations(o.data.data||[]);setDashboard(d.data.data||null);
 },[]);
 useEffect(()=>{let alive=true;(async()=>{try{await loadCompanies();}catch(e){if(alive)toast.error(e.response?.data?.error?.message||'Could not load companies. Confirm the local SQLite database is migrated.');}finally{if(alive){setLoading(false);}}})();return()=>{alive=false;};},[loadCompanies]);
 useEffect(()=>{if(companyId)loadWorkspace(companyId).catch(e=>toast.error(e.response?.data?.error?.message||'Could not load company workflows.'));},[companyId,loadWorkspace]);
 const createCompany=async(e)=>{e.preventDefault();setSaving(true);try{const r=await api.post('/companies',companyForm);setCompanies(old=>[...old,r.data.data]);setCompanyId(r.data.data.id);setCompanyForm(blankCompany);toast.success('Company saved to the database.');}catch(err){toast.error(err.response?.data?.error?.message||'Company could not be saved.');}finally{setSaving(false);}};
 const createTask=async(e)=>{e.preventDefault();if(!companyId)return;setSaving(true);try{await api.post(`/runtime/companies/${companyId}/tasks`,taskForm);setTaskForm({title:'',description:'',dueDate:'',priority:'normal'});await loadWorkspace(companyId);toast.success('Compliance task created.');}catch(err){toast.error(err.response?.data?.error?.message||'Task could not be created.');}finally{setSaving(false);}};
 const createObligation=async(e)=>{e.preventDefault();if(!companyId)return;setSaving(true);try{await api.post(`/runtime/companies/${companyId}/obligations`,obligationForm);setObligationForm({...obligationForm,obligationCode:'',title:'',description:''});await loadWorkspace(companyId);toast.success('Obligation saved.');}catch(err){toast.error(err.response?.data?.error?.message||'Obligation could not be saved.');}finally{setSaving(false);}};
 const changeTask=async(task,status)=>{try{await api.patch(`/runtime/companies/${companyId}/tasks/${task.id}`,{status});await loadWorkspace(companyId);}catch(e){toast.error(e.response?.data?.error?.message||'Task update failed.');}};
 if(loading)return <div className="ir-page"><div className="ir-loading">Loading international runtime…</div></div>;
 return <main className="ir-page">
  <header className="ir-header"><div><span className="ir-eyebrow">SUBMIT INTERNATIONAL / OPERATIONS</span><h1>International Compliance Workspace</h1><p>Manage legal entities, obligations and accountable compliance work across jurisdictions.</p></div><span className="ir-status">DATABASE-BACKED WORKSPACE</span></header>
  <section className="ir-panel ir-company-panel"><div className="ir-panel-heading"><div><h2>Company jurisdiction</h2><p>Each company has its own legal country context and records.</p></div></div>
   <div className="ir-company-controls"><label>Active company<select value={companyId} onChange={e=>setCompanyId(e.target.value)}><option value="">Select a company</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name} · {c.countryCode}</option>)}</select></label>
    {selected&&<div className="ir-jurisdiction"><small>JURISDICTION</small><strong>{countries.find(c=>c.code===selected.countryCode)?.name||selected.countryCode}</strong><span>{selected.countryCode}</span></div>}</div>
   <form className="ir-form ir-company-form" onSubmit={createCompany}><h3>Add a legal entity</h3><input required minLength="2" maxLength="200" placeholder="Registered company name" value={companyForm.name} onChange={e=>setCompanyForm({...companyForm,name:e.target.value})}/><select value={companyForm.countryCode} onChange={e=>setCompanyForm({...companyForm,countryCode:e.target.value})}>{countries.map(c=><option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}</select><input placeholder="Registration number" value={companyForm.registrationNumber} onChange={e=>setCompanyForm({...companyForm,registrationNumber:e.target.value})}/><input placeholder="Entity type" value={companyForm.entityType} onChange={e=>setCompanyForm({...companyForm,entityType:e.target.value})}/><button disabled={saving}>{saving?'Saving…':'Create company'}</button></form>
  </section>
  {selected&&<><section className="ir-metrics">{[['Open work',dashboard?.total??0],['Completed',dashboard?.completed??0],['Overdue',dashboard?.overdue??0],['Due in 30 days',dashboard?.due_next_30_days??0],['Completion',`${dashboard?.completionRate??0}%`]].map(([label,value])=><div className="ir-metric" key={label}><span>{label}</span><strong>{value}</strong></div>)}</section>
  <div className="ir-grid"><section className="ir-panel"><div className="ir-panel-heading"><div><h2>Compliance obligations</h2><p>Country- and company-linked obligations with source and review status.</p></div><span>{obligations.length} records</span></div>
   <form className="ir-form" onSubmit={createObligation}><select value={obligationForm.moduleKey} onChange={e=>setObligationForm({...obligationForm,moduleKey:e.target.value})}>{MODULES.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select><input required placeholder="Obligation code" value={obligationForm.obligationCode} onChange={e=>setObligationForm({...obligationForm,obligationCode:e.target.value})}/><input required placeholder="Obligation title" value={obligationForm.title} onChange={e=>setObligationForm({...obligationForm,title:e.target.value})}/><textarea placeholder="Description / internal interpretation" value={obligationForm.description} onChange={e=>setObligationForm({...obligationForm,description:e.target.value})}/><div className="ir-form-row"><select value={obligationForm.cadence} onChange={e=>setObligationForm({...obligationForm,cadence:e.target.value})}>{['daily','weekly','monthly','quarterly','annual','ad-hoc'].map(v=><option key={v}>{v}</option>)}</select><select value={obligationForm.verificationStatus} onChange={e=>setObligationForm({...obligationForm,verificationStatus:e.target.value})}><option value="unverified">Unverified</option><option value="research">Research</option><option value="legally-reviewed">Legally reviewed</option><option value="production-verified">Production verified</option></select></div><button disabled={saving}>Save obligation</button></form>
   <div className="ir-list">{obligations.map(o=><article key={o.id}><div><strong>{o.title}</strong><small>{o.moduleKey} · {o.obligationCode} · {o.cadence}</small></div><span className={`ir-badge ir-${o.verificationStatus}`}>{o.verificationStatus}</span></article>)}{!obligations.length&&<p className="ir-empty">No obligations recorded for this company yet.</p>}</div>
  </section><section className="ir-panel"><div className="ir-panel-heading"><div><h2>Compliance tasks</h2><p>Assign, schedule and track operational work.</p></div><span>{tasks.length} tasks</span></div>
   <form className="ir-form" onSubmit={createTask}><input required minLength="3" placeholder="Task title" value={taskForm.title} onChange={e=>setTaskForm({...taskForm,title:e.target.value})}/><textarea placeholder="Task description" value={taskForm.description} onChange={e=>setTaskForm({...taskForm,description:e.target.value})}/><div className="ir-form-row"><input type="date" value={taskForm.dueDate} onChange={e=>setTaskForm({...taskForm,dueDate:e.target.value})}/><select value={taskForm.priority} onChange={e=>setTaskForm({...taskForm,priority:e.target.value})}>{['low','normal','high','critical'].map(v=><option key={v}>{v}</option>)}</select></div><button disabled={saving}>Create task</button></form>
   <div className="ir-list">{tasks.map(t=><article key={t.id}><div><strong>{t.title}</strong><small>{t.dueDate?new Date(t.dueDate).toLocaleDateString():'No due date'} · {t.priority}</small></div><select aria-label={`Status for ${t.title}`} value={t.status} onChange={e=>changeTask(t,e.target.value)}>{['open','in_progress','blocked','completed','waived'].map(v=><option key={v} value={v}>{v.replace('_',' ')}</option>)}</select></article>)}{!tasks.length&&<p className="ir-empty">No compliance tasks recorded yet.</p>}</div>
  </section></div></>}
  {!companies.length&&<p className="ir-empty ir-first">Create your first company above to start a persistent, jurisdiction-specific workspace.</p>}
  <footer className="ir-footnote">This is the shared workflow engine. Country-specific tax calculations, statutory deadlines, government submissions and legally verified rule packs are activated only after their jurisdiction data has passed legal review.</footer>
 </main>;
}
