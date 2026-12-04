import React, { useEffect, useMemo, useState } from 'react';

const API = 'http://localhost:5000/api';
const emptyMeeting = { title:'', meeting_date:'', meeting_time:'', description:'', meeting_mode:'Online', meeting_link:'', location:'' };
const emptyAnnouncement = { title:'', description:'', category:'General', announcement_date:'', announcement_time:'' };

async function api(path, options={}) {
  const response = await fetch(`${API}${path}`, {
    headers: { 'Content-Type':'application/json', ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || 'Request failed');
  return data;
}

export default function App() {
  const [meetings,setMeetings] = useState([]);
  const [announcements,setAnnouncements] = useState([]);
  const [notifications,setNotifications] = useState([]);
  const [unread,setUnread] = useState(0);
  const [meetingForm,setMeetingForm] = useState(emptyMeeting);
  const [announcementForm,setAnnouncementForm] = useState(emptyAnnouncement);
  const [editingId,setEditingId] = useState(null);
  const [notice,setNotice] = useState('');
  const [tab,setTab] = useState('meetings');
  const [showNotifications,setShowNotifications] = useState(false);

  async function loadAll() {
    try {
      const [m,a,n] = await Promise.all([api('/meetings'),api('/announcements'),api('/notifications')]);
      setMeetings(m); setAnnouncements(a); setNotifications(n.items); setUnread(n.unread_count);
    } catch (e) { setNotice(e.message + ' — check that Flask and MySQL are running.'); }
  }
  useEffect(() => { loadAll(); }, []);

  const upcoming = useMemo(() => meetings.filter(m => m.meeting_date >= new Date().toISOString().slice(0,10)), [meetings]);
  const setMF = (key,value) => setMeetingForm(old => ({...old,[key]:value}));
  const setAF = (key,value) => setAnnouncementForm(old => ({...old,[key]:value}));

  async function saveMeeting(e) {
    e.preventDefault();
    try {
      await api(editingId ? `/meetings/${editingId}` : '/meetings', {
        method: editingId ? 'PUT' : 'POST', body: JSON.stringify(meetingForm)
      });
      setNotice(editingId ? 'Meeting updated successfully.' : 'Meeting created successfully.');
      setMeetingForm(emptyMeeting); setEditingId(null); await loadAll();
    } catch(e) { setNotice(e.message); }
  }
  function editMeeting(m) {
    setMeetingForm({...m}); setEditingId(m.id); setTab('meetings');
    window.scrollTo({top:0,behavior:'smooth'});
  }
  async function removeMeeting(id) {
    if (!confirm('Delete this meeting?')) return;
    try { await api(`/meetings/${id}`,{method:'DELETE'}); setNotice('Meeting deleted.'); await loadAll(); }
    catch(e) { setNotice(e.message); }
  }
  async function saveAnnouncement(e) {
    e.preventDefault();
    try {
      await api('/announcements',{method:'POST',body:JSON.stringify(announcementForm)});
      setNotice('Announcement published successfully.');
      setAnnouncementForm(emptyAnnouncement); await loadAll();
    } catch(e) { setNotice(e.message); }
  }
  async function removeAnnouncement(id) {
    if (!confirm('Delete this announcement?')) return;
    try { await api(`/announcements/${id}`,{method:'DELETE'}); setNotice('Announcement deleted.'); await loadAll(); }
    catch(e) { setNotice(e.message); }
  }
  async function markRead(id) {
    try { await api(`/notifications/${id}/read`,{method:'PATCH'}); await loadAll(); }
    catch(e) { setNotice(e.message); }
  }
  async function markAllRead() {
    try { await api('/notifications/read-all',{method:'PATCH'}); await loadAll(); }
    catch(e) { setNotice(e.message); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-icon">G</span><div><b>GMT Workspace</b><small>Employee Portal</small></div></div>
      <p className="nav-label">WORKSPACE</p>
      <button className={tab==='meetings'?'nav active':'nav'} onClick={()=>setTab('meetings')}>▦ <span>Meeting Schedule</span></button>
      <button className={tab==='announcements'?'nav active':'nav'} onClick={()=>setTab('announcements')}>▤ <span>Announcements</span></button>
      <button className={tab==='notifications'?'nav active':'nav'} onClick={()=>setTab('notifications')}>♧ <span>Notifications</span>{unread>0&&<em>{unread}</em>}</button>
      <div className="sidebar-bottom"><span className="avatar">M5</span><div><b>Member 5</b><small>Team Workspace</small></div></div>
    </aside>
    <main className="main">
      <header className="topbar"><div><small>GMT EMPLOYEE WORKSPACE</small><h1>{tab==='meetings'?'Meetings':tab==='announcements'?'Announcements':'Notifications'}</h1></div>
        <button className="notification-button" onClick={()=>setShowNotifications(!showNotifications)}>♧ <span>Notifications</span>{unread>0&&<em>{unread}</em>}</button>
      </header>
      {showNotifications&&<div className="quick-notifications"><div className="quick-head"><b>Notifications ({unread} unread)</b><button onClick={markAllRead}>Mark all read</button></div>
        {notifications.slice(0,5).map(n=><div className="quick-item" key={n.id}><b>{n.title}</b><p>{n.message}</p>{!n.is_read&&<button onClick={()=>markRead(n.id)}>Mark as read</button>}</div>)}
        {notifications.length===0&&<p className="muted">No notifications yet.</p>}
      </div>}
      {notice&&<div className="notice"><span>{notice}</span><button onClick={()=>setNotice('')}>×</button></div>}

      {tab==='meetings'&&<><section className="stats">
        <div className="stat-card"><span>Total Meetings</span><strong>{meetings.length}</strong><small>All scheduled meetings</small></div>
        <div className="stat-card"><span>Upcoming Meetings</span><strong>{upcoming.length}</strong><small>Today and future</small></div>
        <div className="stat-card"><span>Unread Notifications</span><strong>{unread}</strong><small>Needs your attention</small></div>
      </section>
      <section className="panel"><div className="panel-heading"><div><h2>{editingId?'Edit Meeting':'Schedule a Meeting'}</h2><p>Create and manage team meetings</p></div></div>
        <form onSubmit={saveMeeting} className="form-grid">
          <label>Meeting Title<input required maxLength="150" value={meetingForm.title} onChange={e=>setMF('title',e.target.value)} placeholder="Enter meeting title"/></label>
          <label>Meeting Mode<select value={meetingForm.meeting_mode} onChange={e=>setMF('meeting_mode',e.target.value)}><option>Online</option><option>Offline</option></select></label>
          <label>Date<input required type="date" value={meetingForm.meeting_date} onChange={e=>setMF('meeting_date',e.target.value)}/></label>
          <label>Time<input required type="time" value={meetingForm.meeting_time} onChange={e=>setMF('meeting_time',e.target.value)}/></label>
          {meetingForm.meeting_mode==='Online'
            ? <label className="wide">Meeting Link<input required type="url" value={meetingForm.meeting_link} onChange={e=>setMF('meeting_link',e.target.value)} placeholder="https://meet.google.com/..."/></label>
            : <label className="wide">Meeting Location<input required value={meetingForm.location} onChange={e=>setMF('location',e.target.value)} placeholder="Enter office / conference room"/></label>}
          <label className="wide">Description<textarea rows="3" value={meetingForm.description} onChange={e=>setMF('description',e.target.value)} placeholder="Meeting agenda or details"/></label>
          <div className="form-actions"><button className="primary">{editingId?'Update Meeting':'＋ Create Meeting'}</button>{editingId&&<button type="button" className="secondary" onClick={()=>{setEditingId(null);setMeetingForm(emptyMeeting)}}>Cancel</button>}</div>
        </form>
      </section>
      <section className="panel"><div className="panel-heading"><div><h2>Scheduled Meetings</h2><p>View, edit or remove meetings</p></div><span className="count">{meetings.length} meetings</span></div>
        <div className="table-wrap"><table><thead><tr><th>MEETING</th><th>DATE & TIME</th><th>MODE / DETAILS</th><th>ACTIONS</th></tr></thead><tbody>
          {meetings.map(m=><tr key={m.id}><td><b>{m.title}</b><small>{m.description}</small></td><td>{m.meeting_date}<small>{m.meeting_time}</small></td><td><span className="pill">{m.meeting_mode}</span><small>{m.meeting_mode==='Online'?<a href={m.meeting_link} target="_blank" rel="noreferrer">Join meeting ↗</a>:m.location}</small></td><td><button className="text-btn" onClick={()=>editMeeting(m)}>Edit</button><button className="text-btn danger" onClick={()=>removeMeeting(m.id)}>Delete</button></td></tr>)}
          {meetings.length===0&&<tr><td colSpan="4" className="empty">No meetings scheduled yet.</td></tr>}
        </tbody></table></div>
      </section></>}

      {tab==='announcements'&&<><section className="panel"><div className="panel-heading"><div><h2>Create Announcement</h2><p>Share important updates with your team</p></div></div>
        <form onSubmit={saveAnnouncement} className="form-grid">
          <label>Announcement Title<input required maxLength="150" value={announcementForm.title} onChange={e=>setAF('title',e.target.value)} placeholder="Enter announcement title"/></label>
          <label>Category<select value={announcementForm.category} onChange={e=>setAF('category',e.target.value)}>{['General','Important','Event','Holiday','Policy Update'].map(c=><option key={c}>{c}</option>)}</select></label>
          <label>Date<input required type="date" value={announcementForm.announcement_date} onChange={e=>setAF('announcement_date',e.target.value)}/></label>
          {announcementForm.category!=='Holiday'&&<label>Time<input required type="time" value={announcementForm.announcement_time} onChange={e=>setAF('announcement_time',e.target.value)}/></label>}
          <label className="wide">Description<textarea required rows="4" value={announcementForm.description} onChange={e=>setAF('description',e.target.value)} placeholder="Write announcement details..."/></label>
          {announcementForm.category==='Holiday'&&<p className="hint wide">Holiday announcements do not require a time.</p>}
          <div className="form-actions"><button className="primary">＋ Publish Announcement</button></div>
        </form>
      </section>
      <section className="panel"><div className="panel-heading"><div><h2>All Announcements</h2><p>Latest team updates</p></div><span className="count">{announcements.length} posts</span></div>
        <div className="announcement-list">{announcements.map(a=><article className="announcement" key={a.id}><div className="announcement-top"><span className={`category ${a.category.toLowerCase().replace(' ','-')}`}>{a.category}</span><button className="text-btn danger" onClick={()=>removeAnnouncement(a.id)}>Delete</button></div><h3>{a.title}</h3><p>{a.description}</p><small>{a.announcement_date}{a.announcement_time?` · ${a.announcement_time}`:' · Time not applicable'}</small></article>)}{announcements.length===0&&<p className="empty">No announcements published yet.</p>}</div>
      </section></>}

      {tab==='notifications'&&<section className="panel"><div className="panel-heading"><div><h2>Notifications</h2><p>Meeting and announcement updates</p></div><button className="secondary" onClick={markAllRead}>Mark all as read</button></div>
        <div className="notification-list">{notifications.map(n=><article className={`notification-item ${n.is_read?'read':''}`} key={n.id}><span className="notification-dot"/><div className="notification-content"><b>{n.title}</b><p>{n.message}</p><small>{n.created_at} · {n.notification_type}</small></div>{!n.is_read&&<button className="text-btn" onClick={()=>markRead(n.id)}>Mark as read</button>}</article>)}{notifications.length===0&&<p className="empty">You are all caught up. No notifications.</p>}</div>
      </section>}
      <footer>GMT Employee Workspace · Member 5 – Meetings & Announcements</footer>
    </main>
  </div>;
}
