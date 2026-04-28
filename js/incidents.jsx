
const { useState } = React;

const INC_TYPES = ['Injury / Wound','Unusual Behavior','Allergic Reaction','Medication Given','Vomiting / Digestive','Custom Note'];
const SEVERITIES = ['Low','Medium','High','Emergency'];
const SEV_COLORS = { Low:'green', Medium:'amber', High:'red', Emergency:'red' };

const EMPTY_I = { type:'', title:'', description:'', severity:'Low', date:'', vetConsulted:false, medication:'', notes:'' };

function IncForm({ onSave, onClose, today }) {
  const [f, setF] = useState({ ...EMPTY_I, date: today });
  const set = (k,v) => setF(p=>({...p,[k]:v}));
  const save = e => { e.preventDefault(); if(!f.type||!f.date) return; onSave(f); onClose(); };
  return (
    <form onSubmit={save}>
      <FormRow>
        <Field label="Incident Type *">
          <Sel value={f.type} onChange={e=>set('type',e.target.value)}>
            <option value="">Select type…</option>
            {INC_TYPES.map(t=><option key={t} value={t}>{t}</option>)}
          </Sel>
        </Field>
        <Field label="Severity">
          <Sel value={f.severity} onChange={e=>set('severity',e.target.value)}>
            {SEVERITIES.map(s=><option key={s} value={s}>{s}</option>)}
          </Sel>
        </Field>
      </FormRow>
      <Field label="Title / Summary">
        <Inp value={f.title} onChange={e=>set('title',e.target.value)} placeholder="Brief description" />
      </Field>
      <Field label="Date *"><Inp type="date" value={f.date} onChange={e=>set('date',e.target.value)} required /></Field>
      <Field label="Full Description">
        <Txtarea value={f.description} onChange={e=>set('description',e.target.value)} placeholder="What happened? Include time, location, duration…" rows={4} />
      </Field>
      {(f.type==='Medication Given'||f.type==='Allergic Reaction') && (
        <Field label="Medication / Drug Name">
          <Inp value={f.medication} onChange={e=>set('medication',e.target.value)} placeholder="Drug name, dosage" />
        </Field>
      )}
      <div style={{ display:'flex', alignItems:'center', gap:'10px', marginBottom:'16px' }}>
        <input type="checkbox" id="vet" checked={f.vetConsulted} onChange={e=>set('vetConsulted',e.target.checked)}
          style={{ width:16, height:16, accentColor:'var(--amber)', cursor:'pointer' }} />
        <label htmlFor="vet" style={{ fontSize:'0.9rem', color:'var(--brown)', cursor:'pointer' }}>Vet was consulted</label>
      </div>
      <Field label="Additional Notes">
        <Txtarea value={f.notes} onChange={e=>set('notes',e.target.value)} placeholder="Recovery, follow-up actions…" rows={2} />
      </Field>
      <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn type="submit"><Icons.plus /> Log Incident</Btn>
      </div>
    </form>
  );
}

function Incidents() {
  const { data, add, remove, today } = useStore();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(null);

  const sorted = [...data.incidents].sort((a,b)=>new Date(b.date)-new Date(a.date));

  return (
    <div className="fade-in">
      <SecHeader
        title="Health Incidents"
        sub="Log injuries, allergic reactions, medications and unusual behaviors for Royce's medical record"
        action={<Btn onClick={()=>setOpen(true)}><Icons.plus /> Log Incident</Btn>}
      />

      {sorted.length > 0 && (
        <div style={{ display:'flex', gap:'12px', marginBottom:'20px', flexWrap:'wrap' }}>
          {SEVERITIES.map(s => {
            const count = sorted.filter(i=>i.severity===s).length;
            return count > 0 ? (
              <Card key={s} style={{ padding:'12px 18px', display:'flex', gap:'8px', alignItems:'center' }}>
                <Badge color={SEV_COLORS[s]}>{s}</Badge>
                <span style={{ fontWeight:600, color:'var(--brown)' }}>{count}</span>
              </Card>
            ) : null;
          })}
        </div>
      )}

      <div style={{ display:'grid', gap:'12px' }}>
        {sorted.length === 0
          ? <Card><EmptyState message="No incidents logged" sub="Hopefully it stays that way! Log anything unusual here for Royce's medical history." /></Card>
          : sorted.map(inc => (
            <Card key={inc.id} style={{ overflow:'hidden', cursor:'pointer' }} onClick={()=>setExpanded(expanded===inc.id?null:inc.id)}>
              <div style={{ padding:'14px 18px', display:'flex', gap:'12px', alignItems:'flex-start' }}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ display:'flex', gap:'8px', alignItems:'center', flexWrap:'wrap', marginBottom:'4px' }}>
                    <Badge color={SEV_COLORS[inc.severity]||'gray'}>{inc.severity}</Badge>
                    <Badge color="gray">{inc.type}</Badge>
                    {inc.vetConsulted && <Badge color="green">Vet Consulted</Badge>}
                  </div>
                  <div style={{ fontWeight:600, fontSize:'0.95rem', color:'var(--brown)', marginTop:'6px' }}>{inc.title || inc.type}</div>
                  <div style={{ fontSize:'0.8rem', color:'var(--brown-light)', marginTop:'3px' }}>{fmtDate(inc.date)}</div>
                  {expanded===inc.id && inc.description && (
                    <div style={{ marginTop:'10px', fontSize:'0.88rem', color:'var(--brown)', lineHeight:1.6, borderTop:'1px solid var(--border)', paddingTop:'10px' }}>
                      {inc.description}
                      {inc.medication && <div style={{ marginTop:'8px' }}><strong>Medication:</strong> {inc.medication}</div>}
                      {inc.notes && <div style={{ marginTop:'6px', fontStyle:'italic', color:'var(--brown-light)' }}>{inc.notes}</div>}
                    </div>
                  )}
                </div>
                <button onClick={e=>{e.stopPropagation();remove('incidents',inc.id)}} style={{background:'none',border:'none',cursor:'pointer',color:'var(--brown-light)',padding:'4px',opacity:0.5,flexShrink:0}}
                  onMouseOver={e=>{e.currentTarget.style.color='var(--red)';e.currentTarget.style.opacity='1'}}
                  onMouseOut={e=>{e.currentTarget.style.color='var(--brown-light)';e.currentTarget.style.opacity='0.5'}}>
                  <Icons.trash />
                </button>
              </div>
            </Card>
          ))
        }
      </div>

      <Modal open={open} onClose={()=>setOpen(false)} title="Log Health Incident" width={560}>
        <IncForm onSave={i=>add('incidents',i)} onClose={()=>setOpen(false)} today={today} />
      </Modal>
    </div>
  );
}

Object.assign(window, { Incidents });
