
const { useState } = React;

const EMPTY_M = { date:'', title:'', description:'', isCustom:true };

function MilestoneForm({ onSave, onClose, today }) {
  const [f, setF] = useState({ ...EMPTY_M, date: today });
  const set = (k,v) => setF(p=>({...p,[k]:v}));
  const save = e => { e.preventDefault(); if(!f.date||!f.title) return; onSave(f); onClose(); };
  return (
    <form onSubmit={save}>
      <Field label="Title *"><Inp value={f.title} onChange={e=>set('title',e.target.value)} placeholder="e.g. First walk, First bath…" required /></Field>
      <Field label="Date *"><Inp type="date" value={f.date} onChange={e=>set('date',e.target.value)} required /></Field>
      <Field label="Description">
        <Txtarea value={f.description} onChange={e=>set('description',e.target.value)} placeholder="Tell the story…" rows={3} />
      </Field>
      <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end' }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn type="submit"><Icons.plus /> Add Milestone</Btn>
      </div>
    </form>
  );
}

function Milestones() {
  const { data, add, remove, ageAtDate } = useStore();
  const [open, setOpen] = useState(false);

  const sorted = [...data.milestones].sort((a,b)=>new Date(a.date)-new Date(b.date));

  return (
    <div className="fade-in">
      <SecHeader
        title="Life Milestones"
        sub="Royce's most important moments, from first breath to first adventure"
        action={<Btn onClick={()=>setOpen(true)}><Icons.plus /> Add Milestone</Btn>}
      />

      {/* Timeline */}
      <div style={{ position:'relative', paddingLeft:'28px' }}>
        {/* Vertical line */}
        {sorted.length > 0 && (
          <div style={{ position:'absolute', left:'10px', top:'12px', bottom:'12px', width:'2px', background:'var(--amber-light)', borderRadius:'1px' }} />
        )}

        {sorted.length === 0
          ? <Card><EmptyState message="No milestones yet" sub="Add Royce's first milestone — his birth is pre-seeded!" /></Card>
          : sorted.map((m, idx) => (
            <div key={m.id} className="fade-in" style={{ position:'relative', marginBottom:'20px' }}>
              {/* Dot */}
              <div style={{
                position:'absolute', left:'-22px', top:'14px',
                width:16, height:16, borderRadius:'50%',
                background: m.isCustom ? 'var(--amber)' : 'var(--amber-dark)',
                border:'3px solid var(--cream)', boxShadow:'0 0 0 2px var(--amber-light)',
                zIndex:1
              }} />

              <Card style={{ padding:'18px 20px' }}>
                <div style={{ display:'flex', alignItems:'flex-start', gap:'12px' }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:'flex', gap:'8px', alignItems:'center', marginBottom:'4px', flexWrap:'wrap' }}>
                      <span style={{ fontFamily:'var(--font-head)', fontWeight:700, fontSize:'1.05rem', color:'var(--brown)' }}>{m.title}</span>
                      {!m.isCustom && <Badge color="amber">Key milestone</Badge>}
                    </div>
                    <div style={{ fontSize:'0.8rem', color:'var(--brown-light)', marginBottom: m.description ? '8px' : 0 }}>
                      {fmtDate(m.date)}
                      <span style={{ marginLeft:'8px', color:'var(--amber-dark)', fontWeight:500 }}>· Day {ageAtDate(m.date)}</span>
                    </div>
                    {m.description && (
                      <p style={{ margin:0, fontSize:'0.88rem', color:'var(--brown)', lineHeight:1.6 }}>{m.description}</p>
                    )}
                  </div>
                  {m.isCustom && (
                    <button onClick={()=>remove('milestones',m.id)} style={{background:'none',border:'none',cursor:'pointer',color:'var(--brown-light)',padding:'4px',opacity:0.5,flexShrink:0}}
                      onMouseOver={e=>{e.currentTarget.style.color='var(--red)';e.currentTarget.style.opacity='1'}}
                      onMouseOut={e=>{e.currentTarget.style.color='var(--brown-light)';e.currentTarget.style.opacity='0.5'}}>
                      <Icons.trash />
                    </button>
                  )}
                </div>
              </Card>
            </div>
          ))
        }
      </div>

      <Modal open={open} onClose={()=>setOpen(false)} title="Add Milestone">
        <MilestoneForm onSave={m=>add('milestones',m)} onClose={()=>setOpen(false)} today={new Date().toISOString().slice(0,10)} />
      </Modal>
    </div>
  );
}

Object.assign(window, { Milestones });
