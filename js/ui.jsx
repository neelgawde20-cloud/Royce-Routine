
const { useState, useEffect } = React;

const Icons = {
  close: () => <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M18 6 6 18M6 6l12 12"/></svg>,
  plus: () => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 5v14M5 12h14"/></svg>,
  trash: () => <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6"/></svg>,
  download: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>,
  upload: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12"/></svg>,
  print: () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9V2h12v7M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v8H6z"/></svg>,
};

function Modal({ open, onClose, title, children, width }) {
  useEffect(() => {
    if (open) document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [open]);
  if (!open) return null;
  return (
    <div onClick={onClose} style={{ position:'fixed', inset:0, background:'rgba(45,25,5,0.45)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center', padding:'16px', backdropFilter:'blur(2px)' }}>
      <div onClick={e=>e.stopPropagation()} className="fade-in" style={{ background:'var(--card)', borderRadius:'20px', width:'100%', maxWidth: width||500, maxHeight:'92vh', overflowY:'auto', boxShadow:'0 24px 64px rgba(80,40,0,0.28)' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'18px 22px', borderBottom:'1px solid var(--border)', position:'sticky', top:0, background:'var(--card)', zIndex:1, borderRadius:'20px 20px 0 0' }}>
          <h3 style={{ margin:0, fontFamily:'var(--font-head)', color:'var(--brown)', fontSize:'1.08rem' }}>{title}</h3>
          <button onClick={onClose} style={{ background:'none', border:'none', cursor:'pointer', color:'var(--brown-light)', padding:'4px', display:'flex', borderRadius:'8px' }}><Icons.close /></button>
        </div>
        <div style={{ padding:'22px' }}>{children}</div>
      </div>
    </div>
  );
}

function Btn({ children, onClick, variant='primary', small, type='button', full, style: ex }) {
  const vs = {
    primary: { background:'var(--amber)', color:'#fff', border:'none' },
    secondary: { background:'var(--cream-dark)', color:'var(--brown)', border:'1px solid var(--border)' },
    danger: { background:'var(--red)', color:'#fff', border:'none' },
    ghost: { background:'transparent', color:'var(--brown-light)', border:'1px solid var(--border)' },
  };
  return (
    <button type={type} onClick={onClick} style={{
      ...vs[variant],
      padding: small ? '7px 14px' : '10px 20px',
      borderRadius:'10px', cursor:'pointer',
      fontFamily:'var(--font-body)', fontSize: small ? '0.82rem' : '0.9rem', fontWeight:500,
      display:'inline-flex', alignItems:'center', gap:'6px',
      transition:'opacity 0.15s, transform 0.1s',
      width: full ? '100%' : undefined, justifyContent: full ? 'center' : undefined, ...ex
    }}
    onMouseOver={e=>e.currentTarget.style.opacity='0.82'}
    onMouseOut={e=>e.currentTarget.style.opacity='1'}
    onMouseDown={e=>e.currentTarget.style.transform='scale(0.97)'}
    onMouseUp={e=>e.currentTarget.style.transform='scale(1)'}
    >{children}</button>
  );
}

function Badge({ children, color='amber' }) {
  const cs = {
    amber: { bg:'var(--amber-light)', text:'var(--amber-dark)' },
    green: { bg:'var(--green-light)', text:'oklch(0.38 0.14 145)' },
    red: { bg:'var(--red-light)', text:'oklch(0.42 0.2 25)' },
    blue: { bg:'var(--blue-light)', text:'oklch(0.38 0.14 240)' },
    gray: { bg:'#f0ece5', text:'#7a6a55' },
    purple: { bg:'oklch(0.93 0.05 300)', text:'oklch(0.4 0.15 300)' },
  };
  const c = cs[color]||cs.amber;
  return <span style={{ background:c.bg, color:c.text, padding:'3px 10px', borderRadius:'20px', fontSize:'0.76rem', fontWeight:600, whiteSpace:'nowrap' }}>{children}</span>;
}

function EmptyState({ message, sub }) {
  return (
    <div style={{ textAlign:'center', padding:'52px 24px', color:'var(--brown-light)' }}>
      <div style={{ width:64, height:64, margin:'0 auto 16px', opacity:0.25 }}>
        <svg viewBox="0 0 64 64" fill="none"><ellipse cx="32" cy="44" rx="12" ry="10" fill="var(--amber)"/><ellipse cx="18" cy="30" rx="6" ry="8" fill="var(--amber)"/><ellipse cx="46" cy="30" rx="6" ry="8" fill="var(--amber)"/><ellipse cx="23" cy="18" rx="5.5" ry="7" fill="var(--amber)"/><ellipse cx="41" cy="18" rx="5.5" ry="7" fill="var(--amber)"/></svg>
      </div>
      <p style={{ margin:0, fontWeight:500, fontSize:'0.95rem' }}>{message}</p>
      {sub && <p style={{ margin:'6px 0 0', fontSize:'0.84rem', opacity:0.7 }}>{sub}</p>}
    </div>
  );
}

const inpStyle = { width:'100%', padding:'10px 13px', borderRadius:'10px', border:'1.5px solid var(--border)', background:'var(--cream)', fontFamily:'var(--font-body)', fontSize:'0.93rem', color:'var(--brown)', boxSizing:'border-box', outline:'none', transition:'border-color 0.15s' };
const focusEvt = { onFocus:e=>e.target.style.borderColor='var(--amber)', onBlur:e=>e.target.style.borderColor='var(--border)' };

function Field({ label, children, row }) {
  return (
    <div style={{ marginBottom:'15px', ...(row ? { display:'flex', gap:'12px' } : {}) }}>
      {label && <label style={{ display:'block', fontWeight:500, fontSize:'0.84rem', color:'var(--brown-light)', marginBottom:'6px' }}>{label}</label>}
      {children}
    </div>
  );
}

function Inp({ type='text', value, onChange, placeholder, min, max, step, required }) {
  return <input type={type} value={value} onChange={onChange} placeholder={placeholder} min={min} max={max} step={step} required={required} style={inpStyle} {...focusEvt} />;
}

function Sel({ value, onChange, children }) {
  return <select value={value} onChange={onChange} style={{ ...inpStyle, cursor:'pointer' }} {...focusEvt}>{children}</select>;
}

function Txtarea({ value, onChange, placeholder, rows=3 }) {
  return <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows} style={{ ...inpStyle, resize:'vertical' }} {...focusEvt} />;
}

function Card({ children, style: ex, onClick }) {
  return <div onClick={onClick} style={{ background:'var(--card)', borderRadius:'var(--radius)', border:'1px solid var(--border)', boxShadow:'var(--shadow)', ...ex }}>{children}</div>;
}

function SecHeader({ title, sub, action }) {
  return (
    <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'20px', gap:'12px' }}>
      <div>
        <h2 style={{ margin:0, fontFamily:'var(--font-head)', color:'var(--brown)', fontSize:'1.45rem' }}>{title}</h2>
        {sub && <p style={{ margin:'4px 0 0', color:'var(--brown-light)', fontSize:'0.87rem' }}>{sub}</p>}
      </div>
      {action}
    </div>
  );
}

function Divider() {
  return <div style={{ height:'1px', background:'var(--border)', margin:'16px 0' }} />;
}

function FormRow({ children }) {
  return <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'12px' }}>{children}</div>;
}

Object.assign(window, { Modal, Btn, Badge, EmptyState, Field, Inp, Sel, Txtarea, Card, SecHeader, Divider, FormRow, Icons, inpStyle });
