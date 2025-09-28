
export const $ = (sel, root=document) => root.querySelector(sel);
export const $$ = (sel, root=document) => Array.from(root.querySelectorAll(sel));

export const sleep = (ms) => new Promise(r => setTimeout(r, ms));

export function debounce(fn, wait=200){
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), wait);
  }
}

export function fmtDate(d){
  if (!d) return '';
  const dt = (d instanceof Date) ? d : new Date(d);
  return dt.toISOString().slice(0,10);
}

export function monthName(d){
  const dt = (d instanceof Date) ? d : new Date(d);
  return dt.toLocaleDateString('es-MX', {month:'long'});
}

export function todayStr(){ return fmtDate(new Date()); }

export async function sha256Hex(strOrBytes){
  let data;
  if (typeof strOrBytes === 'string') data = new TextEncoder().encode(strOrBytes);
  else data = strOrBytes;
  const hash = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(hash)].map(b=>b.toString(16).padStart(2,'0')).join('');
}

export async function hashPin(pin, saltHex){
  const data = new TextEncoder().encode(saltHex + pin);
  return sha256Hex(data);
}

export function uid(prefix=''){
  return prefix + crypto.randomUUID();
}

export function csvEscape(s){
  if (s==null) s='';
  s = String(s);
  if (s.includes('"') || s.includes(',') || s.includes('\n')){
    return '"' + s.replace(/"/g,'""') + '"';
  }
  return s;
}

export function toCSV(rows){
  return rows.map(r => r.map(csvEscape).join(',')).join('\n');
}

export function downloadFile(name, blob){
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  URL.revokeObjectURL(a.href);
}

export function renderBatched(container, items, renderItem, batch=40){
  container.innerHTML = '';
  let i = 0;
  function step(deadline){
    const frag = document.createDocumentFragment();
    let count = 0;
    while (i < items.length && count < batch){
      const el = renderItem(items[i], i);
      if (el) frag.appendChild(el);
      i++; count++;
    }
    container.appendChild(frag);
    if (i < items.length){
      (window.requestIdleCallback || window.requestAnimationFrame)(step);
    }
  }
  (window.requestIdleCallback || window.requestAnimationFrame)(step);
}

export async function ensureXLSX(){
  if (!window.XLSX){
    window.XLSX = await import('https://cdn.jsdelivr.net/npm/xlsx@0.20.0/+esm');
  }
  return window.XLSX;
}

export async function ensureQRCode(){
  if (!window.QRCode){
    // Using qrcode library that exposes to window.QRCode via UMD bundle
    const mod = await import('https://cdn.jsdelivr.net/npm/qrcode@1.5.4/+esm');
    window.QRCode = mod.default;
  }
  return window.QRCode;
}

export function createToast(msg){
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.remove('hide');
  setTimeout(()=> el.classList.add('hide'), 2500);
}

export function isSameDay(a,b){
  const da = new Date(a), db = new Date(b);
  return da.getFullYear()===db.getFullYear() &&
         da.getMonth()===db.getMonth() &&
         da.getDate()===db.getDate();
}
