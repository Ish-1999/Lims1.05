
import { $, $$, fmtDate, todayStr, renderBatched, createToast } from './utils.js';
import { getAll, set, del } from './idb.js';

let isAdmin = false;
export function setIsAdmin(v){ isAdmin = v; }

export async function listInventory(render){
  const items = await getAll('inventory');
  items.sort((a,b)=> a.nombre.localeCompare(b.nombre));
  render(items);
}

export function invLabel(item){
  const today = new Date();
  const cad = item.caducidad ? new Date(item.caducidad) : null;
  const soon = cad ? (cad - today) / (1000*3600*24) : null;
  if (cad && soon !== null){
    if (soon < 0) return 'Caducado';
    if (soon <= 30) return 'Por caducar';
  }
  if (item.cantidad<=item.min) return 'Bajo';
  return 'OK';
}

export function renderInvRow(it){
  const tr = document.createElement('tr');
  const label = invLabel(it);
  const cls = label==='OK'?'ok':(label==='Bajo'?'low':'exp');
  tr.innerHTML = `<td>${it.nombre}</td><td>${it.cantidad}</td><td>${it.unidad||''}</td>
    <td>${it.lote||''}</td><td>${it.caducidad||''}</td><td>${it.ubicacion||''}</td>
    <td><span class="badge ${cls}">${label}</span></td>
    <td class="right">${isAdmin?'<button class="btn" data-act="edit">Editar</button>':''}</td>`;
  if (isAdmin){
    tr.querySelector('[data-act="edit"]').onclick = ()=> openInvForm(it);
  }
  return tr;
}

export function openInvForm(it){
  const item = it || {id:crypto.randomUUID(), nombre:'', unidad:'', cantidad:0, lote:'', caducidad:'', proveedor:'', ubicacion:'', min:0, notas:''};
  const c = $('#inv-form');
  c.classList.remove('hide');
  c.innerHTML = `
    <div><label>Nombre</label><input id="i-nombre" value="${item.nombre}"></div>
    <div><label>Unidad</label><input id="i-unidad" value="${item.unidad}"></div>
    <div><label>Cantidad</label><input id="i-cantidad" type="number" value="${item.cantidad}"></div>
    <div><label>Lote</label><input id="i-lote" value="${item.lote}"></div>
    <div><label>Caducidad</label><input id="i-cad" type="date" value="${item.caducidad||''}"></div>
    <div><label>Proveedor</label><input id="i-prov" value="${item.proveedor||''}"></div>
    <div><label>Ubicación</label><input id="i-ubi" value="${item.ubicacion||''}"></div>
    <div><label>Stock mínimo</label><input id="i-min" type="number" value="${item.min||0}"></div>
    <div class="col" style="grid-column:1/-1"><label>Notas</label><textarea id="i-notas">${item.notas||''}</textarea></div>
    <div class="flex right gap-2" style="grid-column:1/-1">
      ${it?'<button class="btn danger" id="i-del">Borrar</button>':''}
      <button class="btn" id="i-cancel">Cancelar</button>
      <button class="btn primary" id="i-ok">Guardar</button>
    </div>
  `;
  $('#i-cancel').onclick = ()=> c.classList.add('hide');
  $('#i-ok').onclick = async ()=>{
    item.nombre = $('#i-nombre').value.trim();
    if (!item.nombre){ createToast('Nombre requerido'); return; }
    item.unidad = $('#i-unidad').value.trim();
    item.cantidad = Number($('#i-cantidad').value||0);
    item.lote = $('#i-lote').value.trim();
    item.caducidad = $('#i-cad').value || '';
    item.proveedor = $('#i-prov').value.trim();
    item.ubicacion = $('#i-ubi').value.trim();
    item.min = Number($('#i-min').value||0);
    item.notas = $('#i-notas').value;
    await set('inventory', item);
    document.dispatchEvent(new CustomEvent('inventory:changed'));
    c.classList.add('hide');
  };
  if (it){
    $('#i-del').onclick = async ()=>{
      if (!confirm('¿Borrar material?')) return;
      await del('inventory', item.id);
      document.dispatchEvent(new CustomEvent('inventory:changed'));
      c.classList.add('hide');
    };
  }
}

export async function dbDecInventory(nombre, cantidad){
  // naive match by name
  const items = await getAll('inventory');
  const it = items.find(i=>i.nombre.toLowerCase()===String(nombre||'').toLowerCase());
  if (it){
    it.cantidad = Math.max(0, (Number(it.cantidad)||0) - (Number(cantidad)||0));
    await set('inventory', it);
    document.dispatchEvent(new CustomEvent('inventory:changed'));
  }
}
