
const { useState } = React;

function StatCard({ label, value, sub, color }) {
  return (
    <Card style={{ padding:'18px 20px' }}>
      <div style={{ fontSize:'0.78rem', color:'var(--brown-light)', fontWeight:500, marginBottom:'6px', textTransform:'uppercase', letterSpacing:'0.05em' }}>{label}</div>
      <div style={{ fontSize:'1.8rem', fontWeight:700, color: color||'var(--brown)', fontFamily:'var(--font-head)', lineHeight:1.1 }}>{value}</div>
      {sub && <div style={{ fontSize:'0.8rem', color:'var(--brown-light)', marginTop:'4px' }}>{sub}</div>}
    </Card>
  );
}

function Dashboard({ onNav }) {
  const { data, currentAge, today } = useStore();

  const todayIntake = data.intake.filter(i => i.date === today);
  const meals = todayIntake.filter(i => i.type === 'meal').length;
  const water = todayIntake.filter(i => i.type === 'water').reduce((s, i) => s + (parseFloat(i.amount)||0), 0);

  const latestGrowth = [...data.growth].sort((a,b) => new Date(b.date)-new Date(a.date))[0];

  const upcoming = [...data.vaccinations]
    .filter(v => v.nextDue && v.nextDue >= today)
    .sort((a,b) => new Date(a.nextDue)-new Date(b.nextDue))[0];

  const recentIncidents = [...data.incidents]
    .sort((a,b) => new Date(b.date)-new Date(a.date))
    .slice(0, 3);

  const recentMilestones = [...data.milestones]
    .sort((a,b) => new Date(b.date)-new Date(a.date))
    .slice(0, 3);

  return (
    <div className="fade-in">
      {/* Hero */}
      <Card style={{ marginBottom:'24px', overflow:'hidden', background:'linear-gradient(135deg, oklch(0.72 0.14 68), oklch(0.58 0.14 58))', border:'none' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'20px', padding:'24px 28px' }}>
          <img src="uploads/royce_photo-1777356072872.png" alt="Royce"
            style={{ width:88, height:88, borderRadius:'50%', objectFit:'cover', border:'3px solid rgba(255,255,255,0.6)', flexShrink:0, boxShadow:'0 4px 20px rgba(0,0,0,0.2)' }} />
          <div style={{ color:'#fff' }}>
            <h1 style={{ margin:0, fontFamily:'var(--font-head)', fontSize:'2rem', fontWeight:700, lineHeight:1.1 }}>Royce</h1>
            <div style={{ marginTop:'6px', opacity:0.9, fontSize:'0.92rem' }}>Golden Retriever · Male · Himachal Pradesh</div>
            <div style={{ marginTop:'8px', display:'flex', gap:'10px', flexWrap:'wrap' }}>
              <span style={{ background:'rgba(255,255,255,0.22)', padding:'4px 12px', borderRadius:'20px', fontSize:'0.84rem', fontWeight:500 }}>{fmtAge(currentAge)} old</span>
              <span style={{ background:'rgba(255,255,255,0.22)', padding:'4px 12px', borderRadius:'20px', fontSize:'0.84rem', fontWeight:500 }}>Day {currentAge}</span>
              {latestGrowth?.weight && <span style={{ background:'rgba(255,255,255,0.22)', padding:'4px 12px', borderRadius:'20px', fontSize:'0.84rem', fontWeight:500 }}>{latestGrowth.weight} kg</span>}
            </div>
          </div>
        </div>
      </Card>

      {/* Stats grid */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(160px, 1fr))', gap:'14px', marginBottom:'24px' }}>
        <StatCard label="Meals Today" value={meals || '—'} sub={meals ? `${meals} meal${meals!==1?'s':''}` : 'None logged yet'} color="var(--amber)" />
        <StatCard label="Water Today" value={water > 0 ? `${water}ml` : '—'} sub={water > 0 ? 'Total intake' : 'Not logged yet'} color="var(--blue)" />
        <StatCard label="Current Weight" value={latestGrowth?.weight ? `${latestGrowth.weight}kg` : '—'} sub={latestGrowth ? fmtDate(latestGrowth.date) : 'Not measured yet'} color="var(--green)" />
        <StatCard label="Next Vaccine" value={upcoming ? fmtDate(upcoming.nextDue) : '—'} sub={upcoming?.vaccine || 'No upcoming vaccines'} color="var(--red)" />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'18px' }}>
        {/* Recent incidents */}
        <Card style={{ padding:'20px' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'14px' }}>
            <h3 style={{ margin:0, fontFamily:'var(--font-head)', fontSize:'1rem', color:'var(--brown)' }}>Recent Incidents</h3>
            <Btn small variant="ghost" onClick={() => onNav('incidents')}>View all</Btn>
          </div>
          {recentIncidents.length === 0
            ? <p style={{ color:'var(--brown-light)', fontSize:'0.88rem', margin:0 }}>No incidents logged — great news!</p>
            : recentIncidents.map(inc => (
              <div key={inc.id} style={{ display:'flex', gap:'10px', alignItems:'flex-start', marginBottom:'10px' }}>
                <Badge color={inc.severity==='High'||inc.severity==='Emergency'?'red':inc.severity==='Medium'?'amber':'green'}>{inc.severity||'Low'}</Badge>
                <div>
                  <div style={{ fontSize:'0.9rem', fontWeight:500, color:'var(--brown)' }}>{inc.title}</div>
                  <div style={{ fontSize:'0.78rem', color:'var(--brown-light)' }}>{fmtDate(inc.date)}</div>
                </div>
              </div>
            ))
          }
        </Card>

        {/* Recent milestones */}
        <Card style={{ padding:'20px' }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'14px' }}>
            <h3 style={{ margin:0, fontFamily:'var(--font-head)', fontSize:'1rem', color:'var(--brown)' }}>Milestones</h3>
            <Btn small variant="ghost" onClick={() => onNav('milestones')}>View all</Btn>
          </div>
          {recentMilestones.map(m => (
            <div key={m.id} style={{ display:'flex', gap:'12px', alignItems:'flex-start', marginBottom:'12px' }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:'var(--amber)', marginTop:5, flexShrink:0 }} />
              <div>
                <div style={{ fontSize:'0.9rem', fontWeight:500, color:'var(--brown)' }}>{m.title}</div>
                <div style={{ fontSize:'0.78rem', color:'var(--brown-light)' }}>{fmtDate(m.date)}</div>
              </div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

Object.assign(window, { Dashboard });
