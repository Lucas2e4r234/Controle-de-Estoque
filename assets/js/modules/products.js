
registerView('products', async (root)=>{
  root.innerHTML = `
  <div class="d-flex align-items-center justify-content-between mb-3">
    <h2 class="h4 m-0">Produtos</h2>
    <div>
      <button id="btn-export-products" class="btn btn-outline-secondary me-2">Exportar</button>
      <button id="btn-new-product" class="btn btn-primary">Novo</button>
    </div>
  </div>
  <div class="row g-3 mb-3">
    <div class="col-md-4"><input id="prod-q" class="form-control" placeholder="Buscar por nome, SKU..."></div>
    <div class="col-md-3">
      <select id="prod-active" class="form-select">
        <option value="">Todos</option>
        <option value="true">Ativos</option>
        <option value="false">Inativos</option>
      </select>
    </div>
  </div>
  <div class="table-responsive">
    <table class="table table-sm align-middle">
      <thead><tr>
        <th>Nome</th><th>SKU</th><th>Categoria</th><th class="text-end">Preço</th><th class="text-end">Estoque</th><th></th>
      </tr></thead>
      <tbody id="prod-rows"></tbody>
    </table>
  </div>
  `;

  async function load(){
    const q = $('#prod-q').value.trim();
    const active = $('#prod-active').value;
    const filter = [
      q ? `(name~"${q}" || sku~"${q}")` : '',
      active !== '' ? `active=${active}` : ''
    ].filter(Boolean).join(' && ');
    const res = await pb.collection('products').getList(1, 200, { filter, sort: 'name' });
    const rows = res.items.map(p => `
      <tr>
        <td>${p.name}</td>
        <td>${p.sku || '-'}</td>
        <td>${p.category || '-'}</td>
        <td class="text-end">${fmtMoney(p.price)}</td>
        <td class="text-end ${p.stock<=0?'text-danger':''}">${p.stock ?? 0}</td>
        <td class="text-end table-actions">
          <button class="btn btn-outline-secondary btn-sm" data-edit="${p.id}">Editar</button>
          <button class="btn btn-outline-danger btn-sm" data-del="${p.id}">Excluir</button>
        </td>
      </tr>
    `).join('');
    $('#prod-rows').innerHTML = rows || '<tr><td colspan="6" class="text-center text-muted">Nenhum produto</td></tr>';
  }

  root.addEventListener('input', (e)=>{
    if(['prod-q','prod-active'].includes(e.target.id)) load();
  });

  // Novo/Editar
  root.addEventListener('click', async (e)=>{
    if(e.target.id === 'btn-new-product'){
      showEditor();
    }
    const id = e.target.dataset.edit;
    if(id){ const p = await pb.collection('products').getOne(id); showEditor(p); }

    const del = e.target.dataset.del;
    if(del){
      if(confirm('Excluir produto?')){
        await pb.collection('products').delete(del);
        notify('Excluído');
        load();
      }
    }
    if(e.target.id === 'btn-export-products'){
      exportTableToExcel('prod-rows', 'produtos.xlsx');
    }
  });

  function showEditor(prod={}){
    const modal = document.createElement('div');
    modal.className = 'modal fade';
    modal.innerHTML = `
    <div class="modal-dialog">
      <div class="modal-content">
        <div class="modal-header"><h5 class="modal-title">${prod.id?'Editar':'Novo'} produto</h5>
          <button class="btn-close" data-bs-dismiss="modal"></button>
        </div>
        <div class="modal-body">
          <div class="row g-2">
            <div class="col-8"><label class="form-label">Nome</label><input class="form-control" id="p-name" value="${prod.name||''}"></div>
            <div class="col-4"><label class="form-label">SKU</label><input class="form-control" id="p-sku" value="${prod.sku||''}"></div>
            <div class="col-6"><label class="form-label">Categoria</label><input class="form-control" id="p-cat" value="${prod.category||''}"></div>
            <div class="col-3"><label class="form-label">Preço</label><input type="number" step="0.01" class="form-control" id="p-price" value="${prod.price||0}"></div>
            <div class="col-3"><label class="form-label">Estoque</label><input type="number" class="form-control" id="p-stock" value="${prod.stock||0}"></div>
            <div class="col-12 form-check mt-2">
              <input id="p-active" class="form-check-input" type="checkbox" ${prod.active?'checked':''}>
              <label class="form-check-label">Ativo</label>
            </div>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
          <button class="btn btn-primary" id="p-save">Salvar</button>
        </div>
      </div>
    </div>`;
    document.body.appendChild(modal);
    const bsModal = new bootstrap.Modal(modal);
    bsModal.show();

    modal.addEventListener('click', async (e)=>{
      if(e.target.id === 'p-save'){
        const data = {
          name: $('#p-name', modal).value.trim(),
          sku: $('#p-sku', modal).value.trim(),
          category: $('#p-cat', modal).value.trim(),
          price: parseFloat($('#p-price', modal).value)||0,
          stock: parseInt($('#p-stock', modal).value)||0,
          active: $('#p-active', modal).checked
        };
        if(prod.id) await pb.collection('products').update(prod.id, data);
        else await pb.collection('products').create(data);
        notify('Salvo');
        bsModal.hide();
        modal.remove();
        load();
      }
    });
    modal.addEventListener('hidden.bs.modal', ()=> modal.remove());
  }

  await load();
});
