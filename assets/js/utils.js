
// Utils
function $(sel, root=document){ return root.querySelector(sel); }
function $all(sel, root=document){ return Array.from(root.querySelectorAll(sel)); }
function notify(msg, type='success'){
  const el = document.createElement('div');
  el.className = `alert alert-${type} position-fixed top-0 end-0 m-3 shadow`;
  el.style.zIndex = 2000;
  el.textContent = msg;
  document.body.appendChild(el);
  setTimeout(()=> el.remove(), 2500);
}
function fmtMoney(v){ return (v ?? 0).toLocaleString('pt-BR',{style:'currency',currency:'BRL'}); }
function fmtDate(d){ return new Date(d).toLocaleDateString('pt-BR'); }
function downloadBlob(filename, blob){
  const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=filename; a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
