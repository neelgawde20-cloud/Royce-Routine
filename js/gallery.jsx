
const { useState, useRef } = React;

async function compressImage(file, maxW = 900) {
  return new Promise(resolve => {
    const reader = new FileReader();
    reader.onload = e => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxW / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function Gallery() {
  const { data, add, remove, today } = useStore();
  const [caption, setCaption] = useState('');
  const [date, setDate] = useState(today);
  const [uploading, setUploading] = useState(false);
  const [lightbox, setLightbox] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [pendingImg, setPendingImg] = useState(null);
  const fileRef = useRef();

  const photos = [...data.photos].sort((a,b) => new Date(b.date) - new Date(a.date));

  const pickFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    const compressed = await compressImage(file);
    setPendingImg(compressed);
    setShowForm(true);
    setUploading(false);
    e.target.value = '';
  };

  const save = () => {
    if (!pendingImg) return;
    add('photos', { data: pendingImg, caption, date, tags: [] });
    setPendingImg(null); setCaption(''); setDate(today); setShowForm(false);
  };

  const LightboxEl = lightbox && (
    <div onClick={()=>setLightbox(null)} style={{ position:'fixed', inset:0, background:'rgba(20,10,0,0.92)', zIndex:2000, display:'flex', alignItems:'center', justifyContent:'center', padding:'20px', cursor:'zoom-out' }}>
      <div onClick={e=>e.stopPropagation()} style={{ maxWidth:'90vw', maxHeight:'90vh', textAlign:'center' }}>
        <img src={lightbox.data} alt={lightbox.caption} style={{ maxWidth:'100%', maxHeight:'80vh', borderRadius:'12px', objectFit:'contain' }} />
        {lightbox.caption && <p style={{ color:'rgba(255,255,255,0.85)', marginTop:'12px', fontSize:'0.95rem' }}>{lightbox.caption}</p>}
        <p style={{ color:'rgba(255,255,255,0.45)', fontSize:'0.8rem', marginTop:'4px' }}>{fmtDate(lightbox.date)}</p>
      </div>
      <button onClick={()=>setLightbox(null)} style={{ position:'absolute', top:20, right:20, background:'rgba(255,255,255,0.15)', border:'none', color:'#fff', width:40, height:40, borderRadius:'50%', cursor:'pointer', fontSize:'1.2rem', display:'flex', alignItems:'center', justifyContent:'center' }}>×</button>
    </div>
  );

  return (
    <div className="fade-in">
      <SecHeader
        title="Photo Gallery"
        sub="Royce's life in pictures"
        action={
          <div style={{ display:'flex', gap:'8px', alignItems:'center' }}>
            {uploading && <span style={{ fontSize:'0.84rem', color:'var(--brown-light)' }}>Processing…</span>}
            <Btn onClick={()=>fileRef.current.click()} variant="primary"><Icons.plus /> Add Photo</Btn>
            <input ref={fileRef} type="file" accept="image/*" style={{ display:'none' }} onChange={pickFile} />
          </div>
        }
      />

      {/* Upload form */}
      {showForm && pendingImg && (
        <Card style={{ padding:'20px', marginBottom:'20px' }}>
          <div style={{ display:'flex', gap:'20px', flexWrap:'wrap' }}>
            <img src={pendingImg} alt="Preview" style={{ width:120, height:120, objectFit:'cover', borderRadius:'10px', flexShrink:0 }} />
            <div style={{ flex:1, minWidth:200 }}>
              <Field label="Caption">
                <Inp value={caption} onChange={e=>setCaption(e.target.value)} placeholder="Add a caption…" />
              </Field>
              <Field label="Date">
                <Inp type="date" value={date} onChange={e=>setDate(e.target.value)} />
              </Field>
              <div style={{ display:'flex', gap:'8px' }}>
                <Btn onClick={save}><Icons.plus /> Save Photo</Btn>
                <Btn variant="ghost" onClick={()=>{setShowForm(false);setPendingImg(null);}}>Cancel</Btn>
              </div>
            </div>
          </div>
        </Card>
      )}

      {photos.length === 0
        ? <Card><EmptyState message="No photos yet" sub="Upload your first photo of Royce!" /></Card>
        : (
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:'14px' }}>
            {photos.map(photo => (
              <Card key={photo.id} style={{ overflow:'hidden', cursor:'pointer', position:'relative' }} onClick={()=>setLightbox(photo)}>
                <img src={photo.data} alt={photo.caption||'Royce'} style={{ width:'100%', height:180, objectFit:'cover', display:'block' }} />
                <div style={{ padding:'10px 12px' }}>
                  {photo.caption && <div style={{ fontSize:'0.85rem', fontWeight:500, color:'var(--brown)', marginBottom:'3px', lineHeight:1.3 }}>{photo.caption}</div>}
                  <div style={{ fontSize:'0.76rem', color:'var(--brown-light)' }}>{fmtDate(photo.date)}</div>
                </div>
                <button onClick={e=>{e.stopPropagation();remove('photos',photo.id)}} style={{ position:'absolute', top:8, right:8, background:'rgba(0,0,0,0.45)', border:'none', color:'#fff', padding:'5px', borderRadius:'8px', cursor:'pointer', display:'flex', opacity:0, transition:'opacity 0.15s' }}
                  onMouseOver={e=>{e.currentTarget.style.opacity='1'}}
                  onMouseOut={e=>{e.currentTarget.style.opacity='0'}}>
                  <Icons.trash />
                </button>
              </Card>
            ))}
          </div>
        )
      }
      {LightboxEl}
    </div>
  );
}

Object.assign(window, { Gallery });
