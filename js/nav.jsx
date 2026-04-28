
const { useState } = React;

const NAV = [
  { id:'dashboard', label:'Dashboard', icon: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></svg> },
  { id:'intake', label:'Daily Intake', icon: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 8h1a4 4 0 0 1 0 8h-1M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8zM6 1v3M10 1v3M14 1v3"/></svg> },
  { id:'growth', label:'Growth', icon: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
  { id:'vaccinations', label:'Vaccinations', icon: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/></svg> },
  { id:'incidents', label:'Incidents', icon: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><circle cx="12" cy="17" r="0.5" fill="currentColor"/></svg> },
  { id:'milestones', label:'Milestones', icon: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg> },
  { id:'gallery', label:'Gallery', icon: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg> },
];

function NavItem({ item, active, onClick, collapsed }) {
  const isActive = active === item.id;
  return (
    <button onClick={() => onClick(item.id)} style={{
      display:'flex', alignItems:'center', gap:'12px',
      padding: collapsed ? '12px' : '10px 14px',
      borderRadius:'12px', border:'none', cursor:'pointer', width:'100%',
      background: isActive ? 'var(--amber)' : 'transparent',
      color: isActive ? '#fff' : 'var(--brown-light)',
      fontFamily:'var(--font-body)', fontSize:'0.88rem', fontWeight: isActive ? 600 : 400,
      transition:'all 0.15s', justifyContent: collapsed ? 'center' : 'flex-start',
      marginBottom:'2px',
    }}
    onMouseOver={e => { if (!isActive) e.currentTarget.style.background='var(--cream-dark)'; }}
    onMouseOut={e => { if (!isActive) e.currentTarget.style.background='transparent'; }}
    >
      <item.icon />
      {!collapsed && <span>{item.label}</span>}
    </button>
  );
}

function Sidebar({ active, onNav, onExport, onImport }) {
  const importRef = React.useRef();
  return (
    <aside className="no-print" style={{
      width:'var(--sidebar-w)', minHeight:'100vh', background:'var(--card)',
      borderRight:'1px solid var(--border)', display:'flex', flexDirection:'column',
      padding:'0', position:'fixed', top:0, left:0, zIndex:100,
    }}>
      {/* Logo / Header */}
      <div style={{ padding:'20px 16px 16px', borderBottom:'1px solid var(--border)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
          <img src="uploads/royce_photo-1777356072872.png" alt="Royce"
            style={{ width:44, height:44, borderRadius:'50%', objectFit:'cover', border:'2.5px solid var(--amber)', flexShrink:0 }} />
          <div>
            <div style={{ fontFamily:'var(--font-head)', fontWeight:700, color:'var(--brown)', fontSize:'1.05rem', lineHeight:1.2 }}>Royce</div>
            <div style={{ fontSize:'0.75rem', color:'var(--brown-light)' }}>Golden Retriever</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ padding:'12px 10px', flex:1, overflowY:'auto' }}>
        {NAV.map(item => (
          <NavItem key={item.id} item={item} active={active} onClick={onNav} />
        ))}
      </nav>

      {/* Bottom actions */}
      <div style={{ padding:'12px 10px', borderTop:'1px solid var(--border)' }}>
        <button onClick={onExport} style={{ display:'flex', alignItems:'center', gap:'8px', width:'100%', padding:'9px 14px', borderRadius:'10px', border:'none', background:'transparent', cursor:'pointer', color:'var(--brown-light)', fontSize:'0.84rem', fontFamily:'var(--font-body)' }}
          onMouseOver={e=>e.currentTarget.style.background='var(--cream-dark)'}
          onMouseOut={e=>e.currentTarget.style.background='transparent'}>
          <Icons.download /> Backup Data
        </button>
        <button onClick={() => importRef.current.click()} style={{ display:'flex', alignItems:'center', gap:'8px', width:'100%', padding:'9px 14px', borderRadius:'10px', border:'none', background:'transparent', cursor:'pointer', color:'var(--brown-light)', fontSize:'0.84rem', fontFamily:'var(--font-body)' }}
          onMouseOver={e=>e.currentTarget.style.background='var(--cream-dark)'}
          onMouseOut={e=>e.currentTarget.style.background='transparent'}>
          <Icons.upload /> Restore Backup
        </button>
        <input ref={importRef} type="file" accept=".json" style={{ display:'none' }} onChange={e => { if(e.target.files[0]) onImport(e.target.files[0]); e.target.value=''; }} />
      </div>
    </aside>
  );
}

function BottomBar({ active, onNav }) {
  return (
    <nav className="no-print" style={{
      position:'fixed', bottom:0, left:0, right:0,
      background:'var(--card)', borderTop:'1px solid var(--border)',
      display:'flex', zIndex:100, boxShadow:'0 -4px 16px rgba(80,40,0,0.08)',
    }}>
      {NAV.map(item => {
        const isActive = active === item.id;
        return (
          <button key={item.id} onClick={() => onNav(item.id)} style={{
            flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:'3px',
            padding:'10px 4px 8px', border:'none', background:'transparent', cursor:'pointer',
            color: isActive ? 'var(--amber)' : 'var(--brown-light)',
            fontFamily:'var(--font-body)', fontSize:'0.6rem', fontWeight: isActive ? 600 : 400,
            transition:'color 0.15s',
          }}>
            <item.icon />
            <span>{item.label.split(' ')[0]}</span>
          </button>
        );
      })}
    </nav>
  );
}

Object.assign(window, { Sidebar, BottomBar, NAV });
