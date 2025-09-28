
import { $, $$, debounce, renderBatched, isSameDay } from './utils.js';
import { getAll } from './idb.js';
import { renderEntryRow } from './entries.js';
import { invLabel } from './inventory.js';



export async function refreshKPIs(){
  const [entries, inv] = await Promise.all([getAll('entries'), getAll('inventory')]);
  $('#kpi-entradas').textContent = entries.length;
  $('#kpi-reactivos').textContent = inv.length;
  const soon = inv.filter(i => {
    const label = invLabel(i);
    return label==='Por caducar';
  }).length;
  $('#kpi-caducar').textContent = soon;
  const today = new Date();
  const sigsToday = entries.reduce((acc,e)=>{
    const sigs = [e.signatures?.elaboro, e.signatures?.reviso, e.signatures?.aprobo].filter(Boolean);
    return acc + sigs.filter(s=> isSameDay(s.ts, today)).length;
  }, 0);
  $('#kpi-firmas').textContent = sigsToday;
}

export function initDashboard(){
  // populate months
  const mesSel = $('#dash-mes');
  const meses = Array.from({length:12}, (_,i)=> new Date(2025, i, 1).toLocaleDateString('es-MX',{month:'long'}));
  meses.forEach(m => { const o=document.createElement('option'); o.value=m; o.textContent=m; mesSel.appendChild(o); });

  const runSearch = debounce(async ()=>{
    const [q, mes, estado, desde, hasta, soloMios] = [
      $('#dash-q').value.toLowerCase(),
      $('#dash-mes').value,
      $('#dash-estado').value,
      $('#dash-desde').value,
      $('#dash-hasta').value,
      $('#dash-solo-mios').checked
    ];
    let entries = await getAll('entries');
    entries = entries.filter(e => {
      if (mes && e.mes!==mes) return false;
      if (estado && e.estado!==estado) return false;
      if (desde && e.fecha < desde) return false;
      if (hasta && e.fecha > hasta) return false;
      
      if (q){
        const t = (e.titulo||'') + ' ' + (e.analista||'') + ' ' + (e.metodo||'') + ' ' + (e.muestraId||'');
        if (!t.toLowerCase().includes(q)) return false;
      }
      return true;
    });
    entries.sort((a,b)=> (b.fecha||'').localeCompare(a.fecha||''));
    const container = $('#dash-list');
    renderBatched(container, entries, (e)=> renderEntryRow(e), 50);
  }, 200);

  ['#dash-q','#dash-mes','#dash-estado','#dash-desde','#dash-hasta'].forEach(sel => {
    $(sel).addEventListener('input', runSearch);
    $(sel).addEventListener('change', runSearch);
  });

  document.addEventListener('entries:changed', ()=>{
    refreshKPIs();
    runSearch();
  });
  document.addEventListener('inventory:changed', ()=> refreshKPIs() );

  refreshKPIs();
  runSearch();
}
