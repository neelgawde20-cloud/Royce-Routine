
const { useState, useEffect } = React;

function useRoute() {
  const [route, setRoute] = useState(() => window.location.hash.slice(1) || 'dashboard');
  useEffect(() => {
    const handler = () => setRoute(window.location.hash.slice(1) || 'dashboard');
    window.addEventListener('hashchange', handler);
    return () => window.removeEventListener('hashchange', handler);
  }, []);
  const nav = (id) => { window.location.hash = id; };
  return [route, nav];
}

function PrintReport() {
  const { data, currentAge, ageAtDate } = useStore();
  const sorted_g = [...data.growth].sort((a,b)=>new Date(a.date)-new Date(b.date));
  const sorted_v = [...data.vaccinations].sort((a,b)=>new Date(b.date)-new Date(a.date));
  const sorted_i = [...data.incidents].sort((a,b)=>new Date(b.date)-new Date(a.date));

  return (
    <div id="print-report" style={{ display:'none' }}>
      <div className="print-section" style={{ fontFamily:'Georgia, serif', color:'#2a1a0a', padding:'40px', maxWidth:700, margin:'0 auto' }}>
        <h1 style={{ fontSize:'2rem', marginBottom:'4px' }}>Royce — Medical Summary</h1>
        <p style={{ color:'#7a5a3a', marginBottom:'24px' }}>Golden Retriever · Born Feb 27, 2026 · {fmtAge(currentAge)} old · Generated {fmtDate(new Date().toISOString().slice(0,10))}</p>

        <h2 style={{ borderBottom:'2px solid #d4a017', paddingBottom:'6px', fontSize:'1.2rem' }}>Growth Records</h2>
        {sorted_g.length === 0 ? <p>No records</p> : sorted_g.map(r=>(
          <div key={r.id} style={{ marginBottom:'8px', fontSize:'0.92rem' }}>
            <strong>{fmtDate(r.date)}</strong> (Day {ageAtDate(r.date)}):
            {r.weight ? ` Weight ${r.weight}kg` : ''}{r.height ? ` · Height ${r.height}cm` : ''}{r.neck ? ` · Neck ${r.neck}cm` : ''}
            {r.notes ? <em> — {r.notes}</em> : ''}
          </div>
        ))}

        <h2 style={{ borderBottom:'2px solid #d4a017', paddingBottom:'6px', fontSize:'1.2rem', marginTop:'24px' }}>Vaccination History</h2>
        {sorted_v.length === 0 ? <p>No records</p> : sorted_v.map(v=>(
          <div key={v.id} style={{ marginBottom:'10px', fontSize:'0.92rem' }}>
            <strong>{v.vaccine==='Other'?v.custom:v.vaccine}</strong> — {fmtDate(v.date)}
            {v.nextDue ? ` · Next due: ${fmtDate(v.nextDue)}` : ''}
            {v.vet ? ` · Dr. ${v.vet}` : ''}{v.clinic ? `, ${v.clinic}` : ''}
            {v.batchNo ? ` · Batch: ${v.batchNo}` : ''}
            {v.notes ? <div style={{marginLeft:12,color:'#5a4a3a'}}><em>{v.notes}</em></div> : ''}
          </div>
        ))}

        <h2 style={{ borderBottom:'2px solid #d4a017', paddingBottom:'6px', fontSize:'1.2rem', marginTop:'24px' }}>Health Incidents</h2>
        {sorted_i.length === 0 ? <p>No incidents recorded</p> : sorted_i.map(inc=>(
          <div key={inc.id} style={{ marginBottom:'14px', fontSize:'0.92rem', borderLeft:'3px solid #d4a017', paddingLeft:'12px' }}>
            <strong>{inc.title || inc.type}</strong> [{inc.severity}] — {fmtDate(inc.date)}
            {inc.vetConsulted ? ' · Vet consulted' : ''}
            {inc.description ? <div style={{marginTop:4}}>{inc.description}</div> : ''}
            {inc.medication ? <div style={{marginTop:4}}><em>Medication: {inc.medication}</em></div> : ''}
            {inc.notes ? <div style={{marginTop:4,color:'#5a4a3a'}}><em>{inc.notes}</em></div> : ''}
          </div>
        ))}
      </div>
    </div>
  );
}

const VIEWS = { dashboard: Dashboard, intake: Intake, growth: Growth, vaccinations: Vaccinations, incidents: Incidents, milestones: Milestones, gallery: Gallery };

function App() {
  const { exportJSON, importJSON } = useStore();
  const [route, nav] = useRoute();
  const isMobile = window.innerWidth <= 768;

  const View = VIEWS[route] || Dashboard;

  const printReport = () => {
    const el = document.getElementById('print-report');
    if (el) { el.style.display = 'block'; window.print(); el.style.display = 'none'; }
  };

  return (
    <div style={{ display:'flex', minHeight:'100vh' }}>
      {/* Sidebar — desktop only */}
      <div style={{ display: isMobile ? 'none' : 'block' }}>
        <Sidebar active={route} onNav={nav} onExport={exportJSON} onImport={importJSON} />
      </div>

      {/* Main content */}
      <main style={{
        marginLeft: isMobile ? 0 : 'var(--sidebar-w)',
        flex:1, padding: isMobile ? '20px 16px 80px' : '32px 36px',
        maxWidth: isMobile ? '100%' : 'calc(100% - var(--sidebar-w))',
        minHeight:'100vh',
      }}>
        {/* Mobile header */}
        {isMobile && (
          <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'20px' }}>
            <img src="uploads/royce_photo-1777356072872.png" alt="Royce" style={{ width:38, height:38, borderRadius:'50%', objectFit:'cover', border:'2px solid var(--amber)' }} />
            <div>
              <div style={{ fontFamily:'var(--font-head)', fontWeight:700, fontSize:'1rem', color:'var(--brown)' }}>Royce</div>
              <div style={{ fontSize:'0.72rem', color:'var(--brown-light)' }}>Golden Retriever</div>
            </div>
            <button onClick={printReport} style={{ marginLeft:'auto', background:'none', border:'1px solid var(--border)', borderRadius:'8px', padding:'7px 12px', cursor:'pointer', color:'var(--brown-light)', display:'flex', alignItems:'center', gap:'6px', fontSize:'0.8rem', fontFamily:'var(--font-body)' }}>
              <Icons.print /> PDF
            </button>
          </div>
        )}

        {/* Desktop PDF button */}
        {!isMobile && route === 'dashboard' && (
          <div style={{ position:'absolute', top:32, right:36 }}>
            <Btn variant="ghost" small onClick={printReport}><Icons.print /> Export PDF</Btn>
          </div>
        )}

        <View onNav={nav} />
      </main>

      {/* Bottom bar — mobile only */}
      {isMobile && <BottomBar active={route} onNav={nav} />}

      <PrintReport />
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<StoreProvider><App /></StoreProvider>);
