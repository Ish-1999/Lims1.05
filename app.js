
import { $, $$, createToast } from './utils.js';
import { getAll, set } from './idb.js';
import { listEntries, renderEntryRow, openEntryForm } from './entries.js';
import { listInventory, renderInvRow, openInvForm, setIsAdmin as invSetAdmin } from './inventory.js';
import { listUsers, renderUserRow, openUserForm, setIsAdmin as usersSetAdmin } from './users.js';
import { initSettings } from './settings.js';
import { initDashboard, refreshKPIs } from './dashboard.js';

function setActiveTab(tab){
  $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab===tab));
  $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-'+tab));
  if (tab==='bitacora') refreshEntries();
  if (tab==='inventario') refreshInv();
  if (tab==='usuarios') refreshUsers();
  if (tab==='dashboard') refreshKPIs();
}

async function refreshEntries(){
  await listEntries(entries => {
    const container = $('#entry-list');
    container.innerHTML = '';
    entries.forEach(e => container.appendChild(renderEntryRow(e)));
  });
}

async function refreshInv(){
  await listInventory(items => {
    const container = $('#inv-list');
    container.innerHTML = '';
    items.forEach(i => container.appendChild(renderInvRow(i)));
  });
}

async function refreshUsers(){
  await listUsers(users => {
    const container = $('#user-list');
    container.innerHTML = '';
    users.forEach(u => container.appendChild(renderUserRow(u)));
  });
}

function initTabs(){
  $$('.tab').forEach(b => {
    b.addEventListener('click', ()=> setActiveTab(b.dataset.tab));
  });
}

function initBitacora(){
  $('#btn-new-entry').onclick = ()=> openEntryForm(null);
  document.addEventListener('entries:changed', refreshEntries);
}

function initInv(){
  const chk = document.getElementById('inv-show-form');
  if (chk){
    chk.parentElement.classList.remove('hide');
    chk.addEventListener('change', (e)=>{
      if (e.target.checked) openInvForm(null);
      else document.getElementById('inv-form').classList.add('hide');
    });
  }
  document.addEventListener('inventory:changed', refreshInv);
}

async function ensureDemoProfiles(){
  const curr = await getAll('users');
  if (curr.length===0){
    await set('users', {id:'p-ana', nombre:'Ana', email:'', rol:'Analista', perfil:'Analista'});
    await set('users', {id:'p-raul', nombre:'Raúl', email:'', rol:'Revisor', perfil:'Revisor'});
    await set('users', {id:'p-sofia', nombre:'Sofía', email:'', rol:'Aprobador', perfil:'Aprobador'});
    await set('users', {id:'p-luis', nombre:'Prof. Luis', email:'', rol:'Revisor', perfil:'Catedrático'});
    await set('users', {id:'p-marta', nombre:'Marta', email:'', rol:'Aprobador', perfil:'Encargado de Lab'});
  }
}

async function main(){
  initTabs();
  initBitacora();
  initInv();
  initSettings();
  initDashboard();
  await ensureDemoProfiles();
  setActiveTab('dashboard');
}

document.addEventListener('DOMContentLoaded', main);
