
// Navegação e inicialização
const views = {};
let currentView = null;

function registerView(name, renderFn){ views[name] = renderFn; }

async function showView(name){
  if(!requireAuth()) return;
  const container = document.getElementById('view-container');
  container.innerHTML = '<div class="text-muted p-3">Carregando...</div>';
  $all('.sidebar .nav-link').forEach(a => a.classList.toggle('active', a.dataset.view === name));
  if(views[name]){
    currentView = name;
    await views[name](container);
  }else{
    container.innerHTML = '<div class="alert alert-warning">View não encontrada.</div>';
  }
}

// Eventos UI
document.addEventListener('click', (e)=>{
  const link = e.target.closest('[data-view]');
  if(link){
    e.preventDefault();
    showView(link.dataset.view);
  }
});

document.getElementById('btn-login').addEventListener('click', async ()=>{
  const email = document.getElementById('login-email').value.trim();
  const pass = document.getElementById('login-password').value;
  const errBox = document.getElementById('login-error');
  errBox.classList.add('d-none');
  try{
    await login(email, pass);
    notify('Bem-vindo!');
    showView('dashboard');
  }catch(err){
    errBox.textContent = err.message;
    errBox.classList.remove('d-none');
  }
});

document.getElementById('btn-logout').addEventListener('click', ()=>{
  logout();
  location.hash = '';
  requireAuth();
});

// Atalho: hash routing
window.addEventListener('hashchange', ()=>{
  const v = location.hash.replace('#','') || 'dashboard';
  showView(v);
});

// Inicial
window.addEventListener('DOMContentLoaded', ()=>{
  if(requireAuth()) showView((location.hash || '#dashboard').replace('#',''));
});
