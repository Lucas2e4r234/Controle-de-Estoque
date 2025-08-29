
registerView('clients', async (root)=>{
  root.innerHTML = `
  <div class="d-flex align-items-center justify-content-between mb-3">
    <h2 class="h4 m-0">Clientes</h2>
    <div>
      <button id="btn-export-clients" class="btn btn-outline-secondary me-2">Exportar</button>
      <button id="btn-new-client" class="btn btn-primary">Novo</button>
    </div>
  </div>
  <div class="row g-3 mb-3">
    <div class="col-md-5"><input id="cli-q" class="form-control" placeholder="Buscar por nome, email, CPF/CNPJ..."></div>
  </div>
  <div class="table-responsive">
    <table class="table table-sm align-middle">
      <thead><tr><th>Nome</th><th>Email</th><th>Telefone</th><th>Documento</th><th></th></tr></thead>
      <tbody id="cli-rows"></tbody>
    </table>
  </div>`;

  async function load(){
    const q = $('#cli-q').value.trim();
    const filter = q ? `(name~"${q}" || email~"${q}" || doc~"${q}")` : '';
    const res = await pb.collection('clients').getList(1,200,{ filter, sort:'name' });
    $('#cli-rows').innerHTML = res.items.map(c=>`
      <tr>
        <td>${c.name}</td><td>${c.email||'-'}</td><td>${c.phone||'-'}</td><td>${c.doc||'-'}</td>
        <td class="text-end table-actions">
          <button class="btn btn-outline-secondary btn-sm" data-edit="${c.id}">Editar</button>
          <button class="btn btn-outline-danger btn-sm" data-del="${c.id}">Excluir</button>
          <button class="btn btn-outline-primary btn-sm" data-history="${c.id}">Histórico</button>
        </td>
      </tr>
    `).join('') || '<tr><td colspan="5" class="text-center text-muted">Nenhum cliente</td></tr>';
  }

  root.addEventListener('click', async (e)=>{
    if(e.target.id==='btn-new-client') showEditor();
    const id = e.target.dataset.edit;
    const del = e.target.dataset.del;
    const hist = e.target.dataset.history;
    if(id){ const c = await pb.collection('clients').getOne(id); showEditor(c); }
    if(del && confirm('Excluir cliente?')){ await pb.collection('clients').delete(del); notify('Excluído'); load(); }
    if(hist){ showHistory(hist); }
    if(e.target.id==='btn-export-clients'){ exportTableToExcel('cli-rows','clientes.xlsx'); }
  });

  function showEditor(cli={}){
    const modal = document.createElement('div');
    modal.className='modal fade';
    modal.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header"><h5 class="modal-title">${cli.id?'Editar':'Novo'} cliente</h5>
          <button class="btn-close" data-bs-dismiss="modal"></button></div>
        <div class="modal-body">
          <div class="row g-2">
            <div class="col-8"><label class="form-label">Nome</label><input class="form-control" id="c-name" value="${cli.name||''}"></div>
            <div class="col-4"><label class="form-label">Documento</label><input class="form-control" id="c-doc" value="${cli.doc||''}"></div>
            <div class="col-6"><label class="form-label">Email</label><input type="email" class="form-control" id="c-email" value="${cli.email||''}"></div>
            <div class="col-6"><label class="form-label">Telefone</label><input class="form-control" id="c-phone" value="${cli.phone||''}"></div>
            <div class="col-12"><label class="form-label">Endereço</label><input class="form-control" id="c-address" value="${cli.address||''}"></div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
          <button class="btn btn-primary" id="c-save">Salvar</button>
        </div>
      </div>
    </div>`;
    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal); bsModal.show();
    modal.addEventListener('click', async (e)=>{
      if(e.target.id==='c-save'){
        const data = {
          name: $('#c-name', modal).value.trim(),
          doc: $('#c-doc', modal).value.trim(),
          email: $('#c-email', modal).value.trim(),
          phone: $('#c-phone', modal).value.trim(),
          address: $('#c-address', modal).value.trim(),
        };
        if(cli.id) await pb.collection('clients').update(cli.id, data);
        else await pb.collection('clients').create(data);
        notify('Salvo'); bsModal.hide(); modal.remove(); load();
      }
    });
    modal.addEventListener('hidden.bs.modal', ()=> modal.remove());
  }

  async function showHistory(clientId){
    const sales = await pb.collection('sales').getList(1,200,{ filter:`client="${clientId}"`, sort:'-date' });
    const modal = document.createElement('div');
    modal.className='modal fade';
    modal.innerHTML = `
    <div class="modal-dialog modal-lg"><div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">Histórico de Compras</h5>
        <button class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body">
        <table class="table table-sm">
          <thead><tr><th>Data</th><th>Nº</th><th class="text-end">Total</th></tr></thead>
          <tbody>${sales.items.map(s=>`<tr><td>${fmtDate(s.date)}</td><td>${s.id}</td><td class="text-end">${fmtMoney(s.total)}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div></div>`;
    document.body.appendChild(modal);
    new bootstrap.Modal(modal).show();
    modal.addEventListener('hidden.bs.modal', ()=> modal.remove());
  }

  await load();
});
