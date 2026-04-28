
const { useState } = React;

const VACCINES = ['DHPPi (Distemper, Hepatitis, Parvo, Parainfluenza)','Rabies','Leptospirosis','Bordetella (Kennel Cough)','Canine Influenza','Lyme Disease','Corona Virus','Deworming','Other'];

const EMPTY_V = { vaccine:'', date:'', nextDue:'', vet:'', clinic:'', batchNo:'', notes:'' };

function VaccForm({ onSave, onClose, today }) {
  const [f, setF] = useState({ ...EMPTY_V, date: today });
  const set = (k,v) => setF(p=>({...p,[k]:v}));
  const save = e => { e.preventDefault(); if(!f.vaccine||!f.date) return; onSave(f); onClose(); };
  return (
    <form onSubmit={save}>
      <Field label="Vaccine *">
        <Sel value={f.vaccine} onChange={e=>set('vaccine',e.target.value)}>
          <option value="">Select vaccine…</option>
          {VACCINES.map(v=><option key={v} value={v}>{v}</option>)}
        </Sel>
      </Field>
      {f.vaccine==='Other' && <Field label="Specify"><Inp value={f.custom} onChange={e=>set('custom',e.target.value)} placeholder="Vaccine name" /></Field>}
      <FormRow>
        <Field label="Date Given *"><Inp type="date" value={f.date} onChange={e=>set('date',e.target.value)} required /></Field>
        <Field label="Next Due Date"><Inp type="date" value={f.nextDue} onChange={e=>set('nextDue',e.target.value)} /></Field>
      </FormRow>
      <FormRow>
        <Field label="Veterinarian"><Inp value={f.vet} onChange={e=>set('vet',e.target.value)} placeholder="Dr. Name" /></Field>
        <Field label="Clinic / Hospital"><Inp value={f.clinic} onChange={e=>set('clinic',e.target.value)} placeholder="Clinic name" /></Field>
      </FormRow>
      <Field label="Batch / Lot Number"><Inp value={f.batchNo} onChange={e=>set('batchNo',e.target.value)} placeholder="Optional" /></Field>
      <Field label="Notes"><Txtarea value={f.notes} onChange={e=>set('notes',e.target.value)} placeholder="Reactions, observations…" rows={2} /></Field>
      <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn type="submit"><Icons.plus /> Save Record</Btn>
      </div>
    </form>
  );
}

function Vaccinations() {
  const { data, add, remove, today } = useStore();
  const [open, setOpen] = useState(false);

  const sorted = [...data.vaccinations].sort((a,b)=>new Date(b.date)-new Date(a.date));
  const upcoming = sorted.filter(v=>v.nextDue && v.nextDue >= today).sort((a,b)=>new Date(a.nextDue)-new Date(b.nextDue));
  const done = sorted.filter(v=>!v.nextDue || v.nextDue < today);

  const daysUntil = dateStr => Math.ceil((new Date(dateStr)-new Date(today))/(86400000));

  return (
    <div className="fade-in">
      <SecHeader
        title="Vaccinations & Vet Visits"
        sub="Track immunizations and upcoming appointments"
        action={<Btn onClick={()=>setOpen(true)}><Icons.plus /> Add Record</Btn>}
      />

      {upcoming.length > 0 && (
        <div style={{ marginBottom:'20px' }}>
          <h3 style={{ fontFamily:'var(--font-head)', fontSize:'1rem', color:'var(--brown)', marginBottom:'12px' }}>Upcoming</h3>
          <div style={{ display:'grid', gap:'10px' }}>
            {upcoming.map(v => {
              const days = daysUntil(v.nextDue);
              const urgent = days <= 7;
              return (
                <Card key={v.id} style={{ padding:'16px 18px', borderLeft:`4px solid ${urgent?'var(--red)':'var(--amber)'}` }}>
                  <div style={{ display:'flex', alignItems:'center', gap:'12px', flexWrap:'wrap' }}>
                    <div style={{ flex:1 }}>
                      <div style={{ fontWeight:600, fontSize:'0.95rem', color:'var(--brown)' }}>{v.vaccine==='Other'?v.custom:v.vaccine}</div>
                      {v.vet && <div style={{ fontSize:'0.8rem', color:'var(--brown-light)', marginTop:'2px' }}>Dr. {v.vet}{v.clinic ? ` · ${v.clinic}` : ''}</div>}
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <Badge color={urgent?'red':'amber'}>{days === 0 ? 'Today' : days < 0 ? 'Overdue' : `In ${days}d`}</Badge>
                      <div style={{ fontSize:'0.78rem', color:'var(--brown-light)', marginTop:'4px' }}>Due: {fmtDate(v.nextDue)}</div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      <h3 style={{ fontFamily:'var(--font-head)', fontSize:'1rem', color:'var(--brown)', marginBottom:'12px' }}>History</h3>
      <Card>
        {data.vaccinations.length === 0
          ? <EmptyState message="No vaccination records yet" sub="Add Royce's first vaccine record" />
          : sorted.map(v => (
            <div key={v.id} style={{ display:'flex', gap:'12px', alignItems:'flex-start', padding:'14px 18px', borderBottom:'1px solid var(--border)' }}>
              <div style={{ width:10, height:10, borderRadius:'50%', background:'var(--green)', marginTop:5, flexShrink:0 }} />
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontWeight:500, fontSize:'0.92rem', color:'var(--brown)' }}>{v.vaccine==='Other'?v.custom:v.vaccine}</div>
                <div style={{ fontSize:'0.8rem', color:'var(--brown-light)', marginTop:'3px' }}>
                  Given: {fmtDate(v.date)}
                  {v.nextDue && ` · Next: ${fmtDate(v.nextDue)}`}
                  {v.vet && ` · Dr. ${v.vet}`}
                  {v.clinic && ` · ${v.clinic}`}
                </div>
                {v.batchNo && <div style={{ fontSize:'0.76rem', color:'var(--brown-light)', marginTop:'2px' }}>Batch: {v.batchNo}</div>}
                {v.notes && <div style={{ fontSize:'0.8rem', color:'var(--brown-light)', marginTop:'4px', fontStyle:'italic' }}>{v.notes}</div>}
              </div>
              <button onClick={()=>remove('vaccinations',v.id)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--brown-light)',padding:'4px',opacity:0.5}}
                onMouseOver={e=>{e.currentTarget.style.color='var(--red)';e.currentTarget.style.opacity='1'}}
                onMouseOut={e=>{e.currentTarget.style.color='var(--brown-light)';e.currentTarget.style.opacity='0.5'}}>
                <Icons.trash />
              </button>
            </div>
          ))
        }
      </Card>

      <Modal open={open} onClose={()=>setOpen(false)} title="Add Vaccination Record">
        <VaccForm onSave={v=>add('vaccinations',v)} onClose={()=>setOpen(false)} today={today} />
      </Modal>
    </div>
  );
}

Object.assign(window, { Vaccinations });
