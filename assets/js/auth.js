
// Configure aqui o endereço do seu PocketBase (ex.: http://127.0.0.1:8090)
const PB_URL = localStorage.getItem('PB_URL') || 'http://127.0.0.1:8090';
const pb = new PocketBase(PB_URL);

async function login(email, password){
  try{
    const authData = await pb.collection('users').authWithPassword(email, password);
    return authData;
  }catch(err){
    throw new Error(err?.message || 'Falha no login');
  }
}
function logout(){ pb.authStore.clear(); }

function requireAuth(){
  if(!pb.authStore.isValid){
    document.getElementById('app-shell').classList.add('d-none');
    document.getElementById('login-screen').classList.remove('d-none');
    return false;
  }
  document.getElementById('login-screen').classList.add('d-none');
  document.getElementById('app-shell').classList.remove('d-none');
  return true;
}

// Helper para verificar papel (role) salvo no perfil do usuário (campo "role")
function hasRole(...roles){
  const m = pb.authStore.model || {};
  return roles.includes(m.role);
}
