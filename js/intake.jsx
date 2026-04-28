
const { useState } = React;

const EMPTY_INTAKE = { type:'meal', name:'', brand:'', amount:'', unit:'g', time:'', notes:'', date:'' };

function IntakeForm({ onSave, onClose, today }) {
  const [f, setF] = useState({ ...EMPTY_INTAKE, date: today, time: new Date().toTimeString().slice(0,5) });
  const set = (k, v) => setF(p => ({ ...p, [k]: v }));

  const save = e => {
    e.preventDefault();
    if (!f.date) return alert('Please set a date');
    onSave(f);
    onClose();
  };

  return (
    <form onSubmit={save}>
      <Field label="Type">
        <Sel value={f.type} onChange={e => set('type', e.target.value)}>
          <option value="meal">Meal</option>
          <option value="water">Water</option>
          <option value="treat">Treat</option>
          <option value="supplement">Supplement</option>
        </Sel>
      </Field>
      {f.type !== 'water' && (
        <FormRow>
          <Field label="Name / Food">
            <Inp value={f.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Royal Canin Puppy" />
          </Field>
          <Field label="Brand (optional)">
            <Inp value={f.brand} onChange={e=>set('brand',e.target.value)} placeholder="Brand name" />
          </Field>
        </FormRow>
      )}
      <FormRow>
        <Field label="Amount">
          <Inp type="number" value={f.amount} onChange={e=>set('amount',e.target.value)} placeholder="0" min="0" step="0.1" />
        </Field>
        <Field label="Unit">
          <Sel value={f.unit} onChange={e=>set('unit',e.target.value)}>
            {f.type==='water' ? <>
              <option value="ml">ml</option>
              <option value="L">L</option>
            </> : <>
              <option value="g">grams (g)</option>
              <option value="kg">kg</option>
              <option value="cups">cups</option>
              <option value="pieces">pieces</option>
              <option value="ml">ml</option>
            </>}
          </Sel>
        </Field>
      </FormRow>
      <FormRow>
        <Field label="Date">
          <Inp type="date" value={f.date} onChange={e=>set('date',e.target.value)} required />
        </Field>
        <Field label="Time">
          <Inp type="time" value={f.time} onChange={e=>set('time',e.target.value)} />
        </Field>
      </FormRow>
      <Field label="Notes (optional)">
        <Txtarea value={f.notes} onChange={e=>set('notes',e.target.value)} placeholder="Any observations..." rows={2} />
      </Field>
      <div style={{ display:'flex', gap:'10px', justifyContent:'flex-end', marginTop:'4px' }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn type="submit" variant="primary"><Icons.plus /> Log Entry</Btn>
      </div>
    </form>
  );
}

const TYPE_COLORS = { meal:'amber', water:'blue', treat:'purple', supplement:'green' };
const TYPE_LABELS = { meal:'Meal', water:'Water', treat:'Treat', supplement:'Supplement' };

function IntakeItem({ item, onDelete }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:'12px', padding:'13px 16px', borderBottom:'1px solid var(--border)' }}>
      <Badge color={TYPE_COLORS[item.type]||'gray'}>{TYPE_LABELS[item.type]||item.type}</Badge>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontWeight:500, fontSize:'0.92rem', color:'var(--brown)', textOverflow:'ellipsis', overflow:'hidden', whiteSpace:'nowrap' }}>
          {item.name || (item.type === 'water' ? 'Water' : 'Unnamed')}
          {item.brand && <span style={{ color:'var(--brown-light)', fontWeight:400 }}> · {item.brand}</span>}
        </div>
        {item.notes && <div style={{ fontSize:'0.78rem', color:'var(--brown-light)', marginTop:'2px' }}>{item.notes}</div>}
      </div>
      <div style={{ textAlign:'right', flexShrink:0 }}>
        {item.amount && <div style={{ fontSize:'0.9rem', fontWeight:600, color:'var(--amber-dark)' }}>{item.amount} {item.unit}</div>}
        {item.time && <div style={{ fontSize:'0.76rem', color:'var(--brown-light)' }}>{item.time}</div>}
      </div>
      <button onClick={()=>onDelete(item.id)} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--brown-light)', padding:'4px', borderRadius:'6px', opacity:0.6 }}
        onMouseOver={e=>{e.currentTarget.style.color='var(--red)';e.currentTarget.style.opacity='1'}}
        onMouseOut={e=>{e.currentTarget.style.color='var(--brown-light)';e.currentTarget.style.opacity='0.6'}}>
        <Icons.trash />
      </button>
    </div>
  );
}

function Intake() {
  const { data, add, remove, today } = useStore();
  const [open, setOpen] = useState(false);
  const [filterDate, setFilterDate] = useState(today);

  const filtered = [...data.intake]
    .filter(i => i.date === filterDate)
    .sort((a,b) => (b.time||'').localeCompare(a.time||''));

  const todayMeals = filtered.filter(i=>i.type==='meal').length;
  const todayWater = filtered.filter(i=>i.type==='water').reduce((s,i)=>s+(parseFloat(i.amount)||0),0);
  const todayTreats = filtered.filter(i=>i.type==='treat').length;

  return (
    <div className="fade-in">
      <SecHeader
        title="Daily Intake"
        sub="Track Royce's meals, water, and treats"
        action={<Btn onClick={()=>setOpen(true)}><Icons.plus /> Log Entry</Btn>}
      />

      {/* Date selector + summary */}
      <Card style={{ padding:'16px 20px', marginBottom:'20px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:'16px', flexWrap:'wrap' }}>
          <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
            <label style={{ fontSize:'0.84rem', color:'var(--brown-light)', fontWeight:500 }}>Date</label>
            <input type="date" value={filterDate} onChange={e=>setFilterDate(e.target.value)}
              style={{ ...inpStyle, width:'auto', padding:'7px 12px' }}
              onFocus={e=>e.target.style.borderColor='var(--amber)'}
              onBlur={e=>e.target.style.borderColor='var(--border)'} />
          </div>
          <div style={{ display:'flex', gap:'12px', flex:1, justifyContent:'flex-end', flexWrap:'wrap' }}>
            <span style={{ fontSize:'0.85rem', color:'var(--brown-light)' }}>Meals: <strong style={{color:'var(--brown)'}}>{todayMeals}</strong></span>
            <span style={{ fontSize:'0.85rem', color:'var(--brown-light)' }}>Water: <strong style={{color:'var(--brown)'}}>{todayWater > 0 ? `${todayWater}ml` : '—'}</strong></span>
            <span style={{ fontSize:'0.85rem', color:'var(--brown-light)' }}>Treats: <strong style={{color:'var(--brown)'}}>{todayTreats}</strong></span>
          </div>
        </div>
      </Card>

      <Card>
        {filtered.length === 0
          ? <EmptyState message="Nothing logged for this day" sub="Tap 'Log Entry' to add Royce's first meal, water, or treat" />
          : filtered.map(item => <IntakeItem key={item.id} item={item} onDelete={id=>remove('intake',id)} />)
        }
      </Card>

      <Modal open={open} onClose={()=>setOpen(false)} title="Log Intake Entry">
        <IntakeForm onSave={item=>add('intake',item)} onClose={()=>setOpen(false)} today={today} />
      </Modal>
    </div>
  );
}

Object.assign(window, { Intake });
