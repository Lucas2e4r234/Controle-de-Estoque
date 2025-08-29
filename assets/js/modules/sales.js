
registerView('sales', async (root)=>{
  root.innerHTML = `
  <div class="d-flex align-items-center justify-content-between mb-3">
    <h2 class="h4 m-0">Vendas</h2>
    <div>
      <button id="btn-new-sale" class="btn btn-primary">Nova Venda</button>
    </div>
  </div>
  <div class="row g-3 mb-3">
    <div class="col-md-3"><input id="s-date-from" type="date" class="form-control"></div>
    <div class="col-md-3"><input id="s-date-to" type="date" class="form-control"></div>
    <div class="col-md-3"><button id="s-filter" class="btn btn-outline-secondary w-100">Filtrar</button></div>
  </div>
  <div class="table-responsive">
    <table class="table table-sm align-middle">
      <thead><tr><th>Data</th><th>ID</th><th>Cliente</th><th class="text-end">Total</th></tr></thead>
      <tbody id="sale-rows"></tbody>
    </table>
  </div>`;

  async function load(){
    const from = $('#s-date-from').value;
    const to = $('#s-date-to').value;
    const parts = [];
    if(from) parts.push(`date>="${from} 00:00:00"`);
    if(to) parts.push(`date<="${to} 23:59:59"`);
    const filter = parts.join(' && ');
    const res = await pb.collection('sales').getList(1,200,{ filter, sort:'-date', expand:'client' });
    $('#sale-rows').innerHTML = res.items.map(s=>`
      <tr><td>${fmtDate(s.date)}</td><td>${s.id}</td><td>${s.expand?.client?.name||'-'}</td><td class="text-end">${fmtMoney(s.total)}</td></tr>
    `).join('') || '<tr><td colspan="4" class="text-center text-muted">Nenhuma venda</td></tr>';
  }

  $('#s-filter').addEventListener('click', load);

  root.addEventListener('click', async (e)=>{
    if(e.target.id==='btn-new-sale') showSaleEditor();
  });

  async function showSaleEditor(){
    // buscar clientes e produtos
    const clients = (await pb.collection('clients').getFullList({ sort:'name' }));
    const products = (await pb.collection('products').getFullList({ filter:'active=true', sort:'name' }));

    const modal = document.createElement('div');
    modal.className='modal fade';
    modal.innerHTML = `
    <div class="modal-dialog modal-lg"><div class="modal-content">
      <div class="modal-header"><h5 class="modal-title">Registrar Venda</h5>
        <button class="btn-close" data-bs-dismiss="modal"></button></div>
      <div class="modal-body">
        <div class="row g-2 mb-2">
          <div class="col-md-6">
            <label class="form-label">Cliente</label>
            <select id="sale-client" class="form-select">
              <option value="">-- Selecione --</option>
              ${clients.map(c=>`<option value="${c.id}">${c.name}</option>`).join('')}
            </select>
          </div>
          <div class="col-md-3">
            <label class="form-label">Data</label>
            <input id="sale-date" type="date" class="form-control" value="${new Date().toISOString().slice(0,10)}">
          </div>
          <div class="col-md-3 d-flex align-items-end">
            <button id="nfe-emitir" class="btn btn-outline-secondary w-100">Emitir NF-e (extra)</button>
          </div>
        </div>
        <div class="card">
          <div class="card-body">
            <div class="row g-2 align-items-end mb-2">
              <div class="col-md-6">
                <label class="form-label">Produto</label>
                <select id="item-prod" class="form-select">${products.map(p=>`<option value="${p.id}" data-price="${p.price}" data-name="${p.name}" data-stock="${p.stock}">${p.name} — ${fmtMoney(p.price)} (Estoque: ${p.stock})</option>`).join('')}</select>
              </div>
              <div class="col-md-2"><label class="form-label">Qtd</label><input id="item-qty" type="number" value="1" min="1" class="form-control"></div>
              <div class="col-md-2"><label class="form-label">Preço</label><input id="item-price" type="number" step="0.01" class="form-control"></div>
              <div class="col-md-2"><button id="item-add" class="btn btn-primary w-100">Adicionar</button></div>
            </div>
            <div class="table-responsive">
              <table class="table table-sm">
                <thead><tr><th>Produto</th><th class="text-end">Qtd</th><th class="text-end">Preço</th><th class="text-end">Subtotal</th><th></th></tr></thead>
                <tbody id="items-rows"></tbody>
                <tfoot><tr><th colspan="3" class="text-end">Total</th><th id="sale-total" class="text-end">R$ 0,00</th><th></th></tr></tfoot>
              </table>
            </div>
          </div>
        </div>
      </div>
      <div class="modal-footer">
        <button class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
        <button class="btn btn-primary" id="sale-save">Salvar Venda</button>
      </div>
    </div></div>`;
    document.body.appendChild(modal);
    const bsModal=new bootstrap.Modal(modal); bsModal.show();

    const sel = $('#item-prod', modal);
    const priceInput = $('#item-price', modal);
    function syncPrice(){
      const opt = sel.selectedOptions[0];
      priceInput.value = opt?.dataset.price || 0;
    }
    syncPrice();
    sel.addEventListener('change', syncPrice);

    const items = [];
    function renderItems(){
      $('#items-rows', modal).innerHTML = items.map((it, i)=>`
        <tr>
          <td>${it.name}</td><td class="text-end">${it.qty}</td><td class="text-end">${fmtMoney(it.price)}</td><td class="text-end">${fmtMoney(it.subtotal)}</td>
          <td class="text-end"><button class="btn btn-outline-danger btn-sm" data-rm="${i}">Remover</button></td>
        </tr>
      `).join('') || '<tr><td colspan="5" class="text-center text-muted">Sem itens</td></tr>';
      const total = items.reduce((s, it)=> s+it.subtotal, 0);
      $('#sale-total', modal).textContent = fmtMoney(total);
    }

    modal.addEventListener('click', (e)=>{
      if(e.target.id==='item-add'){
        const opt = sel.selectedOptions[0]; if(!opt) return;
        const qty = parseInt($('#item-qty', modal).value)||1;
        const stock = parseInt(opt.dataset.stock)||0;
        if(qty>stock){ alert('Quantidade acima do estoque!'); return; }
        const price = parseFloat($('#item-price', modal).value)||0;
        items.push({ product: opt.value, name: opt.dataset.name, qty, price, subtotal: qty*price });
        renderItems();
      }
      const rm = e.target.dataset.rm;
      if(rm){ items.splice(parseInt(rm),1); renderItems(); }
      if(e.target.id==='sale-save') saveSale();
      if(e.target.id==='nfe-emitir'){ emitirNFEPlaceholder(); }
    });

    async function saveSale(){
      if(items.length===0){ alert('Adicione itens.'); return; }
      const client = $('#sale-client', modal).value || null;
      const date = $('#sale-date', modal).value || new Date().toISOString().slice(0,10);
      const total = items.reduce((s,it)=> s+it.subtotal,0);

      // cria a venda
      const sale = await pb.collection('sales').create({
        date: new Date(date).toISOString(),
        client,
        total,
        user: pb.authStore.model?.id || null
      });

      // cria itens e baixa estoque
      for(const it of items){
        await pb.collection('sale_items').create({
          sale: sale.id, product: it.product, qty: it.qty, price: it.price, subtotal: it.subtotal
        });
        const prod = await pb.collection('products').getOne(it.product);
        await pb.collection('products').update(it.product, { stock: (parseInt(prod.stock)||0) - it.qty });
      }

      notify('Venda registrada!');
      bsModal.hide(); modal.remove(); await load();
    }

    renderItems();
    modal.addEventListener('hidden.bs.modal', ()=> modal.remove());
  }

  await load();
});
