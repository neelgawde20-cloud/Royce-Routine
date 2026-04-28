
const { createContext, useContext, useState, useCallback } = React;
const StoreCtx = createContext(null);
const KEY = 'royce_v1';
const BIRTH = new Date('2026-02-27');

const DEFAULTS = {
  intake: [],
  growth: [],
  vaccinations: [],
  incidents: [],
  milestones: [
    { id: 'ms_birth', date: '2026-02-27', title: 'Born', description: 'Royce was born in Himachal Pradesh from a healthy lineage', isCustom: false },
    { id: 'ms_home', date: '2026-04-27', title: 'Came Home', description: 'Royce joined the family', isCustom: false },
  ],
  photos: [],
};

function load() {
  try {
    const d = localStorage.getItem(KEY);
    if (d) {
      const p = JSON.parse(d);
      return { ...DEFAULTS, ...p };
    }
  } catch(e) {}
  return { ...DEFAULTS };
}

function persist(d) {
  try { localStorage.setItem(KEY, JSON.stringify(d)); } catch(e) {}
}

function uid() {
  return '_' + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function StoreProvider({ children }) {
  const [data, setData] = useState(load);

  const mutate = useCallback((section, fn) => {
    setData(prev => {
      const next = { ...prev, [section]: fn(prev[section]) };
      persist(next);
      return next;
    });
  }, []);

  const add = useCallback((section, item) => {
    mutate(section, arr => [{ ...item, id: uid() }, ...arr]);
  }, [mutate]);

  const remove = useCallback((section, id) => {
    mutate(section, arr => arr.filter(x => x.id !== id));
  }, [mutate]);

  const edit = useCallback((section, id, patch) => {
    mutate(section, arr => arr.map(x => x.id === id ? { ...x, ...patch } : x));
  }, [mutate]);

  const exportJSON = useCallback(() => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = Object.assign(document.createElement('a'), {
      href: URL.createObjectURL(blob),
      download: `royce-backup-${new Date().toISOString().slice(0,10)}.json`
    });
    a.click();
  }, [data]);

  const importJSON = useCallback((file) => {
    const fr = new FileReader();
    fr.onload = e => {
      try {
        const d = JSON.parse(e.target.result);
        setData(d); persist(d);
        alert('Data imported successfully!');
      } catch { alert('Invalid backup file'); }
    };
    fr.readAsText(file);
  }, []);

  const ageAtDate = useCallback((dateStr) => {
    return Math.max(0, Math.floor((new Date(dateStr) - BIRTH) / 86400000));
  }, []);

  const currentAge = Math.floor((Date.now() - BIRTH) / 86400000);

  const today = new Date().toISOString().slice(0, 10);

  return (
    <StoreCtx.Provider value={{ data, add, remove, edit, exportJSON, importJSON, ageAtDate, currentAge, BIRTH, today }}>
      {children}
    </StoreCtx.Provider>
  );
}

const useStore = () => useContext(StoreCtx);

function fmtDate(dateStr) {
  return new Date(dateStr + 'T12:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
}

function fmtAge(days) {
  if (days < 7) return `${days} day${days !== 1 ? 's' : ''}`;
  const weeks = Math.floor(days / 7);
  const rem = days % 7;
  if (days < 30) return rem ? `${weeks}w ${rem}d` : `${weeks} week${weeks !== 1 ? 's' : ''}`;
  const months = Math.floor(days / 30.44);
  const remDays = Math.round(days - months * 30.44);
  return remDays > 0 ? `${months}m ${remDays}d` : `${months} month${months !== 1 ? 's' : ''}`;
}

Object.assign(window, { StoreProvider, useStore, fmtDate, fmtAge, BIRTH });
