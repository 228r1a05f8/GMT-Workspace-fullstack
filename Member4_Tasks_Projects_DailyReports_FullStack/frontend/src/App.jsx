import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { LayoutDashboard, ListTodo, FolderKanban, ClipboardList, Plus, Search, RefreshCw, Clock3, CheckCircle2, CircleAlert, Users, CalendarDays, ArrowUpRight } from "lucide-react";

const statuses = ["To Do", "In Progress", "Review", "Completed"];
const emptyTask = { title:"", description:"", assignee_id:"", project_id:"", priority:"Medium", due_date:"" };
const emptyProject = { name:"", description:"", start_date:"", end_date:"", status:"Planned" };
const today = new Date().toISOString().slice(0,10);

export default function App() {
  const [tab,setTab] = useState("Overview");
  const [tasks,setTasks] = useState([]);
  const [projects,setProjects] = useState([]);
  const [employees,setEmployees] = useState([]);
  const [reports,setReports] = useState([]);
  const [taskForm,setTaskForm] = useState(emptyTask);
  const [projectForm,setProjectForm] = useState(emptyProject);
  const [reportForm,setReportForm] = useState({employee_id:"",report_date:today,work_summary:"",hours:"8",blockers:"",next_day_plan:""});
  const [search,setSearch] = useState("");
  const [filter,setFilter] = useState("All");
  const [reportEmployee,setReportEmployee] = useState("");
  const [reportDate,setReportDate] = useState("");
  const [busy,setBusy] = useState(false);
  const [notice,setNotice] = useState("");
  const [error,setError] = useState("");

  async function loadAll() {
    setBusy(true); setError("");
    try {
      const [t,p,e,r] = await Promise.all([api.tasks(),api.projects(),api.employees(),api.reports()]);
      setTasks(t); setProjects(p); setEmployees(e); setReports(r);
      setReportForm(f => ({...f, employee_id:f.employee_id || (e[0]?.id ? String(e[0].id) : "")}));
      setTaskForm(f => ({...f, assignee_id:f.assignee_id || (e[0]?.id ? String(e[0].id) : "")}));
    } catch(err) { setError(err.message); }
    finally { setBusy(false); }
  }
  useEffect(() => { loadAll(); }, []);
  function flash(message) { setNotice(message); setTimeout(() => setNotice(""),3000); }
  async function submitTask(e) {
    e.preventDefault();
    try { await api.createTask(taskForm); setTaskForm({...emptyTask,assignee_id:employees[0]?.id ? String(employees[0].id) : ""}); flash("Task assigned successfully."); await loadAll(); }
    catch(err) { setError(err.message); }
  }
  async function submitProject(e) {
    e.preventDefault();
    try { await api.createProject(projectForm); setProjectForm(emptyProject); flash("Project created successfully."); await loadAll(); }
    catch(err) { setError(err.message); }
  }
  async function changeStatus(id,status) {
    try { await api.updateStatus(id,status); flash("Task status updated."); await loadAll(); }
    catch(err) { setError(err.message); }
  }
  async function submitReport(e) {
    e.preventDefault();
    try { await api.createReport(reportForm); setReportForm(f=>({...f,work_summary:"",hours:"8",blockers:"",next_day_plan:""})); flash("Daily report submitted."); await loadAll(); }
    catch(err) { setError(err.message); }
  }
  const filteredTasks = useMemo(()=>tasks.filter(t=>(filter==="All"||t.status===filter) && `${t.title} ${t.assignee_name||""} ${t.project_name||""}`.toLowerCase().includes(search.toLowerCase())),[tasks,filter,search]);
  const filteredReports = reports.filter(r=>(!reportEmployee||String(r.employee_id)===reportEmployee)&&(!reportDate||r.report_date===reportDate));
  const completed = tasks.filter(t=>t.status==="Completed").length;
  const inProgress = tasks.filter(t=>t.status==="In Progress").length;
  const overdue = tasks.filter(t=>t.due_date && t.due_date<today && t.status!=="Completed").length;
  const nav = [{name:"Overview",icon:LayoutDashboard},{name:"Tasks",icon:ListTodo},{name:"Projects",icon:FolderKanban},{name:"Daily Reports",icon:ClipboardList}];

  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="brand-mark">W</div><div><b>WorkHub</b><small>EMPLOYEE WORKSPACE</small></div></div>
      <div className="workspace-label">WORKSPACE</div>
      <nav>{nav.map(n=><button key={n.name} className={tab===n.name?"nav-item active":"nav-item"} onClick={()=>setTab(n.name)}><n.icon size={18}/>{n.name}{n.name==="Tasks"&&<span className="nav-count">{tasks.length}</span>}</button>)}</nav>
      <div className="sidebar-bottom"><div className="help-card"><div className="help-icon">✦</div><b>Keep your team in sync</b><p>Track progress, share updates and stay on top of every deadline.</p></div><div className="profile"><div className="avatar">M4</div><div><b>Member 4</b><small>Project workspace</small></div><span className="online-dot"/></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div className="crumb">Workspace <span>/</span> <b>{tab}</b></div><div className="top-actions"><span className="today"><CalendarDays size={15}/>{new Date().toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</span><button className="icon-btn" onClick={loadAll} title="Refresh"><RefreshCw size={17}/></button><div className="avatar small">M4</div></div></header>
      <section className="page">
        <div className="page-heading"><div><div className="eyebrow">TEAM OPERATIONS</div><h1>{tab==="Overview"?"Tasks & project overview":tab}</h1><p>{tab==="Overview"?"A clear view of work, priorities and team progress.":tab==="Tasks"?"Assign work and keep every task moving forward.":tab==="Projects"?"Monitor project timelines and completion progress.":"Capture daily updates and review your team's work history."}</p></div>{tab==="Tasks"&&<button className="primary" onClick={()=>document.getElementById("task-title")?.focus()}><Plus size={17}/> New task</button>}</div>
        {notice&&<div className="toast success"><CheckCircle2 size={17}/>{notice}</div>}{error&&<div className="toast error"><CircleAlert size={17}/>{error}<button onClick={()=>setError("")}>×</button></div>}
        {tab==="Overview"&&<><div className="stats-grid">
          <Stat label="Total tasks" value={tasks.length} note="Across all projects" icon={ListTodo} tone="blue"/>
          <Stat label="In progress" value={inProgress} note="Currently being worked on" icon={Clock3} tone="violet"/>
          <Stat label="Completed" value={completed} note={`${tasks.length?Math.round(completed/tasks.length*100):0}% of all tasks`} icon={CheckCircle2} tone="green"/>
          <Stat label="Overdue" value={overdue} note="Needs attention" icon={CircleAlert} tone="orange"/>
        </div><div className="content-grid"><section className="panel"><div className="panel-head"><div><h2>Recent tasks</h2><p>Latest updates from your team</p></div><button className="text-btn" onClick={()=>setTab("Tasks")}>View all <ArrowUpRight size={15}/></button></div><TaskTable tasks={tasks.slice(0,5)} onStatus={changeStatus}/></section><section className="panel"><div className="panel-head"><div><h2>Project progress</h2><p>Completion at a glance</p></div><button className="text-btn" onClick={()=>setTab("Projects")}>View all <ArrowUpRight size={15}/></button></div>{projects.length?projects.slice(0,5).map(p=><ProjectProgress key={p.id} project={p}/>):<Empty text="No projects yet. Create one to get started."/>}</section></div><section className="panel reports-preview"><div className="panel-head"><div><h2>Latest daily reports</h2><p>Recent team updates</p></div><button className="text-btn" onClick={()=>setTab("Daily Reports")}>Open reports <ArrowUpRight size={15}/></button></div><ReportTable reports={reports.slice(0,4)}/></section></>}
        {tab==="Tasks"&&<><section className="panel form-panel"><div className="panel-head"><div><h2>Assign a new task</h2><p>Add task details and choose an owner.</p></div><span className="section-tag">TASK ASSIGNMENT</span></div><form className="form-grid" onSubmit={submitTask}><Field label="Task title" wide><input id="task-title" required placeholder="e.g. Prepare monthly performance report" value={taskForm.title} onChange={e=>setTaskForm({...taskForm,title:e.target.value})}/></Field><Field label="Assign to"><select required value={taskForm.assignee_id} onChange={e=>setTaskForm({...taskForm,assignee_id:e.target.value})}><option value="">Select employee</option>{employees.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></Field><Field label="Project"><select value={taskForm.project_id} onChange={e=>setTaskForm({...taskForm,project_id:e.target.value})}><option value="">No project</option>{projects.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</select></Field><Field label="Priority"><select value={taskForm.priority} onChange={e=>setTaskForm({...taskForm,priority:e.target.value})}>{["Low","Medium","High","Urgent"].map(x=><option>{x}</option>)}</select></Field><Field label="Due date"><input type="date" value={taskForm.due_date} onChange={e=>setTaskForm({...taskForm,due_date:e.target.value})}/></Field><Field label="Description" wide><textarea rows="2" placeholder="Add instructions or expected outcome..." value={taskForm.description} onChange={e=>setTaskForm({...taskForm,description:e.target.value})}/></Field><div className="form-footer"><span className="muted">Fields marked * are required.</span><button className="primary"><Plus size={16}/> Assign task</button></div></form></section><section className="panel"><div className="panel-head wrap-head"><div><h2>Task board</h2><p>{filteredTasks.length} tasks found</p></div><div className="table-tools"><div className="searchbox"><Search size={16}/><input placeholder="Search tasks..." value={search} onChange={e=>setSearch(e.target.value)}/></div><select value={filter} onChange={e=>setFilter(e.target.value)}>{["All",...statuses].map(x=><option>{x}</option>)}</select></div></div><TaskTable tasks={filteredTasks} onStatus={changeStatus}/></section></>}
        {tab==="Projects"&&<><section className="panel form-panel"><div className="panel-head"><div><h2>Create project</h2><p>Set up a project and track its delivery.</p></div><span className="section-tag">PROJECT SETUP</span></div><form className="form-grid" onSubmit={submitProject}><Field label="Project name" wide><input required placeholder="e.g. Employee portal revamp" value={projectForm.name} onChange={e=>setProjectForm({...projectForm,name:e.target.value})}/></Field><Field label="Start date"><input type="date" value={projectForm.start_date} onChange={e=>setProjectForm({...projectForm,start_date:e.target.value})}/></Field><Field label="Target end date"><input type="date" value={projectForm.end_date} onChange={e=>setProjectForm({...projectForm,end_date:e.target.value})}/></Field><Field label="Status"><select value={projectForm.status} onChange={e=>setProjectForm({...projectForm,status:e.target.value})}>{["Planned","Active","On Hold","Completed"].map(x=><option>{x}</option>)}</select></Field><Field label="Description" wide><textarea rows="2" placeholder="What is this project about?" value={projectForm.description} onChange={e=>setProjectForm({...projectForm,description:e.target.value})}/></Field><div className="form-footer"><span className="muted">Project progress updates automatically from completed tasks.</span><button className="primary"><Plus size={16}/> Create project</button></div></form></section><div className="project-grid">{projects.map(p=><article className="panel project-card" key={p.id}><div className="project-icon"><FolderKanban size={20}/></div><div className="project-status">{p.status}</div><h3>{p.name}</h3><p>{p.description||"No description added."}</p><ProjectProgress project={p}/><div className="project-meta"><span><ListTodo size={14}/>{p.task_count} tasks</span><span>{p.start_date||"Start date not set"}</span></div></article>)}{!projects.length&&<div className="panel"><Empty text="No projects created yet."/></div>}</div></>}
        {tab==="Daily Reports"&&<><section className="panel form-panel"><div className="panel-head"><div><h2>Submit daily work report</h2><p>Share what you completed and what comes next.</p></div><span className="section-tag">DAILY UPDATE</span></div><form className="form-grid" onSubmit={submitReport}><Field label="Employee"><select required value={reportForm.employee_id} onChange={e=>setReportForm({...reportForm,employee_id:e.target.value})}><option value="">Select employee</option>{employees.map(x=><option value={x.id}>{x.name}</option>)}</select></Field><Field label="Report date"><input type="date" required value={reportForm.report_date} onChange={e=>setReportForm({...reportForm,report_date:e.target.value})}/></Field><Field label="Hours worked"><input type="number" min="0.5" max="24" step="0.5" required value={reportForm.hours} onChange={e=>setReportForm({...reportForm,hours:e.target.value})}/></Field><Field label="Work completed" wide><textarea required rows="3" placeholder="Describe tasks completed, progress and outcomes..." value={reportForm.work_summary} onChange={e=>setReportForm({...reportForm,work_summary:e.target.value})}/></Field><Field label="Blockers (optional)"><textarea rows="2" placeholder="Any challenges or dependencies?" value={reportForm.blockers} onChange={e=>setReportForm({...reportForm,blockers:e.target.value})}/></Field><Field label="Plan for next day"><textarea rows="2" placeholder="What will you work on next?" value={reportForm.next_day_plan} onChange={e=>setReportForm({...reportForm,next_day_plan:e.target.value})}/></Field><div className="form-footer"><span className="muted">Please submit one report per employee per workday.</span><button className="primary"><ClipboardList size={16}/> Submit report</button></div></form></section><section className="panel"><div className="panel-head wrap-head"><div><h2>Reports history</h2><p>{filteredReports.length} reports found</p></div><div className="table-tools"><select value={reportEmployee} onChange={e=>setReportEmployee(e.target.value)}><option value="">All employees</option>{employees.map(x=><option value={x.id}>{x.name}</option>)}</select><input type="date" value={reportDate} onChange={e=>setReportDate(e.target.value)}/></div></div><ReportTable reports={filteredReports}/></section></>}
        <footer>WorkHub <span>•</span> Member 4 module <span>•</span> Tasks, Projects & Daily Reports</footer>
      </section>
    </main>
  </div>;
}
function Stat({label,value,note,icon:Icon,tone}){return <div className="stat-card"><div className={`stat-icon ${tone}`}><Icon size={19}/></div><div className="stat-label">{label}</div><div className="stat-value">{value}</div><div className="stat-note">{note}</div></div>}
function Field({label,wide,children}){return <label className={`field ${wide?"wide":""}`}><span>{label}</span>{children}</label>}
function Empty({text}){return <div className="empty"><div className="empty-symbol">◌</div>{text}</div>}
function ProjectProgress({project}){return <div className="progress-wrap"><div className="progress-label"><span>Progress</span><b>{project.progress||0}%</b></div><div className="progress-track"><div className="progress-fill" style={{width:`${project.progress||0}%`}}/></div></div>}
function TaskTable({tasks,onStatus}){return <div className="table-scroll"><table><thead><tr><th>TASK</th><th>ASSIGNEE</th><th>PROJECT</th><th>PRIORITY</th><th>DUE DATE</th><th>STATUS</th></tr></thead><tbody>{tasks.map(t=><tr key={t.id}><td><b className="task-title">{t.title}</b><small className="cell-sub">{t.description||"No description"}</small></td><td><span className="person"><span className="mini-avatar">{(t.assignee_name||"?").slice(0,1)}</span>{t.assignee_name||"Unassigned"}</span></td><td>{t.project_name||"—"}</td><td><span className={`priority ${String(t.priority).toLowerCase()}`}>{t.priority}</span></td><td>{t.due_date||"—"}</td><td><select className={`status-select ${String(t.status).toLowerCase().replace(" ","-")}`} value={t.status} onChange={e=>onStatus(t.id,e.target.value)}>{statuses.map(s=><option>{s}</option>)}</select></td></tr>)}</tbody></table>{!tasks.length&&<Empty text="No tasks match this view yet."/>}</div>}
function ReportTable({reports}){return <div className="table-scroll"><table><thead><tr><th>EMPLOYEE</th><th>DATE</th><th>WORK SUMMARY</th><th>HOURS</th><th>BLOCKERS</th><th>NEXT DAY PLAN</th></tr></thead><tbody>{reports.map(r=><tr key={r.id}><td><span className="person"><span className="mini-avatar">{(r.employee_name||"?").slice(0,1)}</span>{r.employee_name}</span></td><td>{r.report_date}</td><td className="summary-cell">{r.work_summary}</td><td><b>{r.hours}h</b></td><td>{r.blockers||"—"}</td><td>{r.next_day_plan||"—"}</td></tr>)}</tbody></table>{!reports.length&&<Empty text="No daily reports submitted yet."/>}</div>}
