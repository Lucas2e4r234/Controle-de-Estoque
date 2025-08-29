
registerView('finance', async (root)=>{
  root.innerHTML = `
  <div class="d-flex align-items-center justify-content-between mb-3">
    <h2 class="h4 m-0">Financeiro</h2>
    <button id="btn-new-fin" class="btn btn-primary">Novo Lançamento</button>
  </div>
  <div class="row g-3 mb-3">
    <div class="col-md-3">
      <select id="f-type" class="form-select">
        <option value="">Todos</option>
        <option value="receber">A Receber</option>
        <option value="pagar">A Pagar</option>
      </select>
    </div>
    <div class="col-md-3"><input id="f-from" type="date" class="form-control"></div>
    <div class="col-md-3"><input id="f-to" type="date" class="form-control"></div>
    <div class="col-md-3"><button id="f-filter" class="btn btn-outline-secondary w-100">Filtrar</button></div>
  </div>
  <div class="table-responsive">
    <table class="table table-sm align-middle">
      <thead><tr><th>Tipo</th><th>Data</th><th>Vencimento</th><th>Descrição</th><th class="text-end">Valor</th><th>Status</th><th></th></tr></thead>
      <tbody id="fin-rows"></tbody>
      <tfoot><tr><th colspan="4" class="text-end">Saldo (Receb - Pag)</th><th id="fin-balance" class="text-end">R$ 0,00</th><th colspan="2"></th></tr></tfoot>
    </table>
  </div>`;

  async function load(){
    const t = $('#f-type').value;
    const f = $('#f-from').value;
    const to = $('#f-to').value;
    const parts = [];
    if(t) parts.push(`type="${t}"`);
    if(f) parts.push(`date>="${f} 00:00:00"`);
    if(to) parts.push(`date<="${to} 23:59:59"`);
    const filter = parts.join(' && ');
    const res = await pb.collection('finance').getList(1,200,{ filter, sort:'-date' });
    let balance = 0;
    $('#fin-rows').innerHTML = res.items.map(x=>{
      const mult = x.type==='receber' ? 1 : -1;
      balance += mult*(x.amount||0);
      return `<tr>
        <td>${x.type}</td><td>${fmtDate(x.date)}</td><td>${x.due_date?fmtDate(x.due_date):'-'}</td>
        <td>${x.description||'-'}</td><td class="text-end">${fmtMoney(x.amount)}</td>
        <td>${x.status||'pendente'}</td>
        <td class="text-end table-actions">
          <button class="btn btn-outline-secondary btn-sm" data-edit="${x.id}">Editar</button>
          <button class="btn btn-outline-danger btn-sm" data-del="${x.id}">Excluir</button>
        </td>
      </tr>`;
    }).join('') || '<tr><td colspan="7" class="text-center text-muted">Sem lançamentos</td></tr>';
    $('#fin-balance').textContent = fmtMoney(balance);
  }

  $('#f-filter').addEventListener('click', load);
  root.addEventListener('click', async (e)=>{
    if(e.target.id==='btn-new-fin') showEditor();
    const id = e.target.dataset.edit;
    const del = e.target.dataset.del;
    if(id){ const x = await pb.collection('finance').getOne(id); showEditor(x); }
    if(del && confirm('Excluir lançamento?')){ await pb.collection('finance').delete(del); notify('Excluído'); load(); }
  });

  function showEditor(x={}){
    const modal = document.createElement('div');
    modal.className='modal fade';
    modal.innerHTML = `
    <div class="modal-dialog"><div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">${x.id?'Editar':'Novo'} lançamento</h5><button class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body">
        <div class="row g-2">
          <div class="col-md-4">
            <label class="form-label">Tipo</label>
            <select id="fi-type" class="form-select">
              <option value="receber" ${x.type==='receber'?'selected':''}>A Receber</option>
              <option value="pagar" ${x.type==='pagar'?'selected':''}>A Pagar</option>
            </select>
          </div>
          <div class="col-md-4"><label class="form-label">Data</label><input id="fi-date" type="date" class="form-control" value="${x.date?x.date.slice(0,10):new Date().toISOString().slice(0,10)}"></div>
          <div class="col-md-4"><label class="form-label">Vencimento</label><input id="fi-due" type="date" class="form-control" value="${x.due_date?x.due_date.slice(0,10):''}"></div>
          <div class="col-md-8"><label class="form-label">Descrição</label><input id="fi-desc" class="form-control" value="${x.description||''}"></div>
          <div class="col-md-4"><label class="form-label">Valor</label><input id="fi-amount" type="number" step="0.01" class="form-control" value="${x.amount||0}"></div>
          <div class="col-md-6"><label class="form-label">Cliente (opcional)</label><input id="fi-client" class="form-control" value="${x.client||''}" placeholder="ID do cliente"></div>
          <div class="col-md-6"><label class="form-label">Venda (opcional)</label><input id="fi-sale" class="form-control" value="${x.sale||''}" placeholder="ID da venda"></div>
          <div class="col-md-12"><label class="form-label">Status</label>
            <select id="fi-status" class="form-select">
              <option value="pendente" ${x.status==='pendente'?'selected':''}>Pendente</option>
              <option value="pago" ${x.status==='pago'?'selected':''}>Pago</option>
              <option value="recebido" ${x.status==='recebido'?'selected':''}>Recebido</option>
            </select>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
        <button class="btn btn-primary" id="fi-save">Salvar</button>
      </div>
    </div></div>`;
    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal); bsModal.show();
    modal.addEventListener('click', async (e)=>{
      if(e.target.id==='fi-save'){
        const data = {
          type: $('#fi-type', modal).value,
          date: new Date($('#fi-date', modal).value).toISOString(),
          due_date: $('#fi-due', modal).value ? new Date($('#fi-due', modal).value).toISOString() : null,
          description: $('#fi-desc', modal).value.trim(),
          amount: parseFloat($('#fi-amount', modal).value)||0,
          client: $('#fi-client', modal).value.trim() || null,
          sale: $('#fi-sale', modal).value.trim() || null,
          status: $('#fi-status', modal).value
        };
        if(x.id) await pb.collection('finance').update(x.id, data);
        else await pb.collection('finance').create(data);
        notify('Salvo'); bsModal.hide(); modal.remove(); load();
      }
    });
    modal.addEventListener('hidden.bs.modal', ()=> modal.remove());
  }

  await load();
});
