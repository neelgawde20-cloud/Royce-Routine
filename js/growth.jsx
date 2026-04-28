
const { useState } = React;

// Golden Retriever male breed standards (age in days → weight kg)
const BREED_WEIGHT = [
  {d:60,lo:4,hi:6},{d:90,lo:7,hi:10},{d:120,lo:10,hi:14},
  {d:150,lo:14,hi:18},{d:180,lo:17,hi:22},{d:270,lo:22,hi:30},{d:365,lo:26,hi:34}
];
const BREED_HEIGHT = [
  {d:60,lo:17,hi:23},{d:90,lo:25,hi:30},{d:120,lo:33,hi:38},
  {d:150,lo:40,hi:45},{d:180,lo:47,hi:52},{d:270,lo:53,hi:57},{d:365,lo:56,hi:61}
];
const BREED_NECK = [
  {d:60,lo:20,hi:26},{d:90,lo:26,hi:32},{d:120,lo:30,hi:36},
  {d:150,lo:34,hi:40},{d:180,lo:37,hi:43},{d:270,lo:40,hi:46},{d:365,lo:42,hi:48}
];

const METRICS = [
  { key:'weight', label:'Weight', unit:'kg', yMax:35, std:BREED_WEIGHT, ticks:[0,5,10,15,20,25,30,35] },
  { key:'height', label:'Shoulder Height', unit:'cm', yMax:65, std:BREED_HEIGHT, ticks:[0,10,20,30,40,50,60] },
  { key:'neck',   label:'Neck Circumference', unit:'cm', yMax:52, std:BREED_NECK,   ticks:[0,10,20,30,40,50] },
];

function LineChart({ records, metric, ageAtDate }) {
  const VW = 620, VH = 280, PL = 44, PR = 16, PT = 16, PB = 40;
  const iW = VW-PL-PR, iH = VH-PT-PB;
  const minD = 55, maxD = 370;
  const { yMax, ticks, std } = metric;

  const toX = d => PL + ((d-minD)/(maxD-minD))*iW;
  const toY = v => PT + iH - (v/yMax)*iH;

  const pts = records
    .filter(r => r[metric.key] != null && r[metric.key] !== '')
    .map(r => ({ x: toX(ageAtDate(r.date)), y: toY(parseFloat(r[metric.key])), v: r[metric.key], date: r.date }))
    .sort((a,b) => a.x - b.x);

  const linePath = pts.map((p,i) => `${i===0?'M':'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');
  const areaPath = pts.length > 1
    ? `${linePath} L ${pts[pts.length-1].x} ${PT+iH} L ${pts[0].x} ${PT+iH} Z`
    : '';

  const stdAreaTop = std.map((s,i) => `${i===0?'M':'L'} ${toX(s.d).toFixed(1)} ${toY(s.hi).toFixed(1)}`).join(' ');
  const stdAreaBot = [...std].reverse().map(s => `L ${toX(s.d).toFixed(1)} ${toY(s.lo).toFixed(1)}`).join(' ');
  const stdBand = `${stdAreaTop} ${stdAreaBot} Z`;
  const stdMid = std.map((s,i) => `${i===0?'M':'L'} ${toX(s.d).toFixed(1)} ${toY((s.lo+s.hi)/2).toFixed(1)}`).join(' ');

  const xLabels = [60,90,120,150,180,270,365];

  return (
    <div>
      <svg viewBox={`0 0 ${VW} ${VH}`} style={{ width:'100%', height:'auto', display:'block' }}>
        {/* Grid lines */}
        {ticks.map(v => (
          <g key={v}>
            <line x1={PL} y1={toY(v)} x2={VW-PR} y2={toY(v)} stroke="var(--border)" strokeWidth="1" />
            <text x={PL-6} y={toY(v)} textAnchor="end" dominantBaseline="middle" fontSize="9" fill="var(--brown-light)">{v}</text>
          </g>
        ))}
        {/* X axis */}
        <line x1={PL} y1={PT+iH} x2={VW-PR} y2={PT+iH} stroke="var(--border)" strokeWidth="1.5" />
        {xLabels.map(d => (
          <text key={d} x={toX(d)} y={VH-8} textAnchor="middle" fontSize="9" fill="var(--brown-light)">{d}d</text>
        ))}
        {/* Breed standard band */}
        <path d={stdBand} fill="var(--amber)" opacity="0.1" />
        <path d={stdMid} fill="none" stroke="var(--amber)" strokeWidth="1.5" strokeDasharray="5 3" opacity="0.5" />
        {/* User area */}
        {areaPath && <path d={areaPath} fill="var(--amber)" opacity="0.12" />}
        {/* User line */}
        {pts.length > 1 && <path d={linePath} fill="none" stroke="var(--amber-dark)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
        {/* Dots */}
        {pts.map((p,i) => (
          <g key={i}>
            <circle cx={p.x} cy={p.y} r="5" fill="var(--amber-dark)" stroke="white" strokeWidth="2" />
          </g>
        ))}
        {/* Y label */}
        <text x="10" y={PT+iH/2} textAnchor="middle" fontSize="9" fill="var(--brown-light)" transform={`rotate(-90,10,${PT+iH/2})`}>{metric.unit}</text>
      </svg>
      {/* Legend */}
      <div style={{ display:'flex', gap:'20px', justifyContent:'center', marginTop:'8px', fontSize:'0.76rem', color:'var(--brown-light)' }}>
        <span style={{ display:'flex', alignItems:'center', gap:'5px' }}>
          <svg width="20" height="8"><line x1="0" y1="4" x2="20" y2="4" stroke="var(--amber-dark)" strokeWidth="2.5"/></svg>
          Royce
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:'5px' }}>
          <svg width="20" height="8"><line x1="0" y1="4" x2="20" y2="4" stroke="var(--amber)" strokeWidth="1.5" strokeDasharray="4 2"/></svg>
          Breed average
        </span>
        <span style={{ display:'flex', alignItems:'center', gap:'5px' }}>
          <svg width="20" height="8"><rect x="0" y="1" width="20" height="6" fill="var(--amber)" opacity="0.2" rx="1"/></svg>
          Breed range
        </span>
      </div>
    </div>
  );
}

const EMPTY_G = { date:'', weight:'', height:'', neck:'', notes:'' };

function Growth() {
  const { data, add, remove, ageAtDate, today } = useStore();
  const [open, setOpen] = useState(false);
  const [activeMetric, setActiveMetric] = useState('weight');
  const [form, setForm] = useState({ ...EMPTY_G, date: today });
  const setF = (k,v) => setForm(p=>({...p,[k]:v}));

  const records = [...data.growth].sort((a,b)=>new Date(b.date)-new Date(a.date));
  const latest = records[0];
  const metric = METRICS.find(m=>m.key===activeMetric);

  const save = e => {
    e.preventDefault();
    if (!form.date) return;
    add('growth', form);
    setForm({ ...EMPTY_G, date: today });
    setOpen(false);
  };

  return (
    <div className="fade-in">
      <SecHeader
        title="Growth Tracker"
        sub="Monitor Royce's weight, height, and neck size vs. breed standards"
        action={<Btn onClick={()=>setOpen(true)}><Icons.plus /> Add Measurement</Btn>}
      />

      {/* Current stats */}
      {latest && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(150px,1fr))', gap:'12px', marginBottom:'20px' }}>
          {latest.weight && <Card style={{padding:'14px 16px'}}><div style={{fontSize:'0.74rem',color:'var(--brown-light)',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:'4px'}}>Weight</div><div style={{fontSize:'1.6rem',fontWeight:700,fontFamily:'var(--font-head)',color:'var(--amber-dark)'}}>{latest.weight} <span style={{fontSize:'1rem'}}>kg</span></div><div style={{fontSize:'0.75rem',color:'var(--brown-light)'}}>Day {ageAtDate(latest.date)}</div></Card>}
          {latest.height && <Card style={{padding:'14px 16px'}}><div style={{fontSize:'0.74rem',color:'var(--brown-light)',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:'4px'}}>Shoulder Height</div><div style={{fontSize:'1.6rem',fontWeight:700,fontFamily:'var(--font-head)',color:'var(--amber-dark)'}}>{latest.height} <span style={{fontSize:'1rem'}}>cm</span></div><div style={{fontSize:'0.75rem',color:'var(--brown-light)'}}>{fmtDate(latest.date)}</div></Card>}
          {latest.neck && <Card style={{padding:'14px 16px'}}><div style={{fontSize:'0.74rem',color:'var(--brown-light)',textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:'4px'}}>Neck</div><div style={{fontSize:'1.6rem',fontWeight:700,fontFamily:'var(--font-head)',color:'var(--amber-dark)'}}>{latest.neck} <span style={{fontSize:'1rem'}}>cm</span></div><div style={{fontSize:'0.75rem',color:'var(--brown-light)'}}>{fmtDate(latest.date)}</div></Card>}
        </div>
      )}

      {/* Chart */}
      <Card style={{ padding:'20px', marginBottom:'20px' }}>
        <div style={{ display:'flex', gap:'8px', marginBottom:'16px' }}>
          {METRICS.map(m => (
            <button key={m.key} onClick={()=>setActiveMetric(m.key)} style={{
              padding:'7px 14px', borderRadius:'8px', border:'1.5px solid',
              borderColor: activeMetric===m.key ? 'var(--amber)' : 'var(--border)',
              background: activeMetric===m.key ? 'var(--amber-light)' : 'transparent',
              color: activeMetric===m.key ? 'var(--amber-dark)' : 'var(--brown-light)',
              cursor:'pointer', fontFamily:'var(--font-body)', fontSize:'0.84rem', fontWeight:500
            }}>{m.label}</button>
          ))}
        </div>
        {records.length === 0
          ? <EmptyState message="No measurements yet" sub="Add your first measurement to start the chart" />
          : <LineChart records={records} metric={metric} ageAtDate={ageAtDate} />
        }
      </Card>

      {/* History table */}
      <Card>
        <div style={{ padding:'16px 18px', borderBottom:'1px solid var(--border)', fontWeight:600, fontSize:'0.88rem', color:'var(--brown-light)', textTransform:'uppercase', letterSpacing:'0.05em' }}>Measurement History</div>
        {records.length === 0
          ? <EmptyState message="No records yet" />
          : records.map(r => (
            <div key={r.id} style={{ display:'flex', alignItems:'center', gap:'12px', padding:'12px 18px', borderBottom:'1px solid var(--border)' }}>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:500, fontSize:'0.9rem', color:'var(--brown)' }}>{fmtDate(r.date)} <span style={{color:'var(--brown-light)',fontWeight:400,fontSize:'0.82rem'}}>· Day {ageAtDate(r.date)}</span></div>
                {r.notes && <div style={{ fontSize:'0.78rem', color:'var(--brown-light)', marginTop:'2px' }}>{r.notes}</div>}
              </div>
              <div style={{ display:'flex', gap:'14px', fontSize:'0.88rem', color:'var(--brown)' }}>
                {r.weight && <span><strong>{r.weight}</strong> kg</span>}
                {r.height && <span><strong>{r.height}</strong> cm</span>}
                {r.neck && <span>neck <strong>{r.neck}</strong> cm</span>}
              </div>
              <button onClick={()=>remove('growth',r.id)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--brown-light)',padding:'4px',opacity:0.5}}
                onMouseOver={e=>{e.currentTarget.style.color='var(--red)';e.currentTarget.style.opacity='1'}}
                onMouseOut={e=>{e.currentTarget.style.color='var(--brown-light)';e.currentTarget.style.opacity='0.5'}}>
                <Icons.trash />
              </button>
            </div>
          ))
        }
      </Card>

      <Modal open={open} onClose={()=>setOpen(false)} title="Add Measurement">
        <form onSubmit={save}>
          <Field label="Date"><Inp type="date" value={form.date} onChange={e=>setF('date',e.target.value)} required /></Field>
          <FormRow>
            <Field label="Weight (kg)"><Inp type="number" value={form.weight} onChange={e=>setF('weight',e.target.value)} placeholder="e.g. 4.5" step="0.01" min="0" /></Field>
            <Field label="Shoulder Height (cm)"><Inp type="number" value={form.height} onChange={e=>setF('height',e.target.value)} placeholder="e.g. 25" step="0.1" min="0" /></Field>
          </FormRow>
          <Field label="Neck Circumference (cm)"><Inp type="number" value={form.neck} onChange={e=>setF('neck',e.target.value)} placeholder="e.g. 22" step="0.1" min="0" /></Field>
          <Field label="Notes"><Txtarea value={form.notes} onChange={e=>setF('notes',e.target.value)} placeholder="Any observations..." rows={2} /></Field>
          <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
            <Btn variant="ghost" onClick={()=>setOpen(false)}>Cancel</Btn>
            <Btn type="submit"><Icons.plus /> Save</Btn>
          </div>
        </form>
      </Modal>
    </div>
  );
}

Object.assign(window, { Growth });
