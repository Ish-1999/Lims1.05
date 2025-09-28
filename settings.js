
import { $, $$, toCSV, downloadFile, ensureXLSX, createToast } from './utils.js';
import { getAll, clear, set } from './idb.js';

export function initSettings(){
  $('#btn-export-json').onclick = exportJSON;
  $('#btn-import-json').onclick = ()=> $('#file-import-json').click();
  $('#file-import-json').onchange = importJSON;
  $('#btn-export-entries-csv').onclick = exportEntriesCSV;
  $('#btn-export-inv-csv').onclick = exportInvCSV;
  $('#btn-export-entries-xlsx').onclick = exportEntriesXLSX;
  $('#btn-export-inv-xlsx').onclick = exportInvXLSX;
  $('#btn-wipe').onclick = wipeAll;
  $('#btn-seed').onclick = loadSeeds;
}

async function exportJSON(){
  const [entries, inventory, users] = await Promise.all([getAll('entries'), getAll('inventory'), getAll('users')]);
  const blob = new Blob([JSON.stringify({entries, inventory, users}, null, 2)], {type:'application/json'});
  downloadFile('lims-export.json', blob);
}

async function importJSON(ev){
  const f = ev.target.files[0];
  if (!f) return;
  const text = await f.text();
  const data = JSON.parse(text);
  await clear('entries'); await clear('inventory'); await clear('users'); await clear('images');
  for (const e of (data.entries||[])) await set('entries', e);
  for (const i of (data.inventory||[])) await set('inventory', i);
  for (const u of (data.users||[])) await set('users', u);
  createToast('Importación completa');
  document.dispatchEvent(new CustomEvent('entries:changed'));
  document.dispatchEvent(new CustomEvent('inventory:changed'));
  document.dispatchEvent(new CustomEvent('users:changed'));
}

async function exportEntriesCSV(){
  const rows = [['id','fecha','mes','numeroPractica','estado','titulo','analista','metodo','muestraId','temp','humedad','equipo','observaciones']];
  const entries = await getAll('entries');
  entries.forEach(e=> rows.push([e.id,e.fecha,e.mes,e.numeroPractica,e.estado,e.titulo,e.analista,e.metodo,e.muestraId,e.temp,e.humedad,e.equipo,e.observaciones]));
  const blob = new Blob([toCSV(rows)], {type:'text/csv;charset=utf-8'});
  downloadFile('entries.csv', blob);
}

async function exportInvCSV(){
  const rows = [['id','nombre','unidad','cantidad','lote','caducidad','proveedor','ubicacion','min','notas']];
  const items = await getAll('inventory');
  items.forEach(i=> rows.push([i.id,i.nombre,i.unidad,i.cantidad,i.lote,i.caducidad,i.proveedor,i.ubicacion,i.min,i.notas]));
  const blob = new Blob([toCSV(rows)], {type:'text/csv;charset=utf-8'});
  downloadFile('inventario.csv', blob);
}

async function exportEntriesXLSX(){
  const XLSX = await ensureXLSX();
  const entries = await getAll('entries');
  const data = entries.map(e => ({
    id:e.id, fecha:e.fecha, mes:e.mes, numeroPractica:e.numeroPractica, estado:e.estado, titulo:e.titulo, analista:e.analista,
    metodo:e.metodo, muestraId:e.muestraId, temp:e.temp, humedad:e.humedad, equipo:e.equipo, observaciones:e.observaciones
  }));
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Entradas');
  const out = XLSX.write(wb, {bookType:'xlsx', type:'array'});
  downloadFile('entries.xlsx', new Blob([out], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}

async function exportInvXLSX(){
  const XLSX = await ensureXLSX();
  const inv = await getAll('inventory');
  const ws = XLSX.utils.json_to_sheet(inv);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, 'Inventario');
  const out = XLSX.write(wb, {bookType:'xlsx', type:'array'});
  downloadFile('inventario.xlsx', new Blob([out], {type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
}

async function wipeAll(){
  if (!confirm('Esto borrará TODA la base (entries, inventory, images, users). ¿Continuar?')) return;
  await clear('entries'); await clear('inventory'); await clear('images'); await clear('users');
  createToast('Base reiniciada');
  document.dispatchEvent(new CustomEvent('entries:changed'));
  document.dispatchEvent(new CustomEvent('inventory:changed'));
  document.dispatchEvent(new CustomEvent('users:changed'));
}

async function loadSeeds(){
  const res = await fetch('seeds.json');
  const data = await res.json();
  await clear('entries'); await clear('inventory'); await clear('images'); await clear('users');
  for (const u of data.users) await set('users', u);
  for (const i of data.inventory) await set('inventory', i);
  for (const e of data.entries) await set('entries', e);
  createToast('Datos demo cargados');
  document.dispatchEvent(new CustomEvent('entries:changed'));
  document.dispatchEvent(new CustomEvent('inventory:changed'));
  document.dispatchEvent(new CustomEvent('users:changed'));
}
