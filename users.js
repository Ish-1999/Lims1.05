
import { $, $$, createToast, uid } from './utils.js';
import { getAll, set, del } from './idb.js';

export function setIsAdmin(v){}

export async function listUsers(render){
  const users = await getAll('users');
  users.sort((a,b)=> a.nombre.localeCompare(b.nombre));
  render(users);
}

export function renderUserRow(u){
  const tr = document.createElement('tr');
  tr.innerHTML = `<td>${u.nombre}</td><td>${u.email||''}</td><td>${u.rol}</td>
  <td class="right"><button class="btn" data-act="edit">Editar</button></td>`;
  tr.querySelector('[data-act="edit"]').onclick = ()=> openUserForm(u);
  return tr;
}

export function openUserForm(u){
  const user = u || {id:crypto.randomUUID(), nombre:'', email:'', rol:'Analista', perfil:'Analista'};
  const c = $('#user-form');
  c.innerHTML = `
    <div><label>Nombre</label><input id="u-nombre" value="${user.nombre}"></div>
    <div><label>Email</label><input id="u-email" value="${user.email||''}"></div>
    <div><label>Perfil</label>
      <select id="u-perfil">
        ${['Analista','Revisor','Aprobador','Encargado de Lab','Catedrático'].map(r => `<option ${ (user.perfil||user.rol)===r?'selected':''}>${r}</option>`).join('')}
      </select>
    </div>
    <div class="flex right gap-2" style="grid-column:1/-1">
      ${u?'<button class="btn danger" id="u-del">Borrar</button>':''}
      <button class="btn" id="u-cancel">Cancelar</button>
      <button class="btn primary" id="u-ok">Guardar</button>
    </div>
  `;
  $('#u-cancel').onclick = ()=> c.innerHTML='';
  $('#u-ok').onclick = async ()=>{
    user.nombre = $('#u-nombre').value.trim();
    if (!user.nombre){ createToast('Nombre requerido'); return; }
    user.email = $('#u-email').value.trim();
    user.perfil = $('#u-perfil').value; user.rol = (user.perfil==='Encargado de Lab'?'Aprobador':(user.perfil==='Catedrático'?'Revisor':user.perfil));
        await set('users', user);
    document.dispatchEvent(new CustomEvent('users:changed'));
    c.innerHTML='';
  };
  if (u){
    $('#u-del').onclick = async ()=>{
      if (!confirm('¿Borrar usuario?')) return;
      await del('users', user.id);
      document.dispatchEvent(new CustomEvent('users:changed'));
      c.innerHTML='';
    };
  }
}
