
registerView('dashboard', async (root)=>{
  const now = new Date();
  const from = new Date(now.getFullYear(), 0, 1).toISOString();
  const sales = await pb.collection('sales').getFullList({ filter:`date>="${from}"` });
  const total = sales.reduce((s,r)=> s+(r.total||0), 0);
  const prodCount = (await pb.collection('products').getList(1,1)).totalItems;
  const cliCount = (await pb.collection('clients').getList(1,1)).totalItems;

  root.innerHTML = `
  <div class="row g-3 mb-3">
    <div class="col-md-4"><div class="card card-kpi p-3"><div class="text-muted">Vendas no ano</div><div class="fs-3 fw-bold">${fmtMoney(total)}</div></div></div>
    <div class="col-md-4"><div class="card card-kpi p-3"><div class="text-muted">Produtos</div><div class="fs-3 fw-bold">${prodCount}</div></div></div>
    <div class="col-md-4"><div class="card card-kpi p-3"><div class="text-muted">Clientes</div><div class="fs-3 fw-bold">${cliCount}</div></div></div>
  </div>
  <div class="row g-3">
    <div class="col-md-8"><canvas id="chart-sales"></canvas></div>
    <div class="col-md-4"><canvas id="chart-top"></canvas></div>
  </div>`;

  await renderSalesByMonthChart('chart-sales');
  await renderTopProductsChart('chart-top');
});

registerView('reports', async (root)=>{
  root.innerHTML = `
  <div class="d-flex align-items-center justify-content-between mb-3">
    <h2 class="h4 m-0">Relatórios</h2>
    <div>
      <button id="btn-exp-sales" class="btn btn-outline-secondary me-2">Exportar Vendas</button>
      <button id="btn-exp-top" class="btn btn-outline-secondary">Exportar Produtos</button>
    </div>
  </div>
  <div class="row g-3">
    <div class="col-md-8"><canvas id="chart-sales"></canvas></div>
    <div class="col-md-4"><canvas id="chart-top"></canvas></div>
  </div>`;

  await renderSalesByMonthChart('chart-sales');
  await renderTopProductsChart('chart-top');

  root.addEventListener('click', async (e)=>{
    if(e.target.id==='btn-exp-sales'){
      const data = await getSalesByMonth();
      exportJSONToXLSX(data, 'vendas_por_mes.xlsx');
    }
    if(e.target.id==='btn-exp-top'){
      const data = await getTopProducts();
      exportJSONToXLSX(data, 'produtos_mais_vendidos.xlsx');
    }
  });
});

async function getSalesByMonth(){
  const year = new Date().getFullYear();
  const from = `${year}-01-01 00:00:00`;
  const to = `${year}-12-31 23:59:59`;
  const sales = await pb.collection('sales').getFullList({ filter:`date>="${from}" && date<="${to}"` });
  const agg = {};
  for(const s of sales){
    const m = new Date(s.date).toISOString().slice(0,7);
    agg[m] = (agg[m]||0) + (s.total||0);
  }
  return Object.entries(agg).sort().map(([month, total])=>({month, total}));
}

async function renderSalesByMonthChart(canvasId){
  const data = await getSalesByMonth();
  const labels = data.map(d=> d.month);
  const values = data.map(d=> d.total);
  new Chart(document.getElementById(canvasId), {
    type: 'bar',
    data: { labels, datasets: [{ label: 'Vendas por mês', data: values }]},
    options: { responsive:true, scales:{ y:{ beginAtZero:true } } }
  });
}

async function getTopProducts(limit=10){
  const items = await pb.collection('sale_items').getFullList();
  const map = {};
  for(const it of items){
    map[it.product] = (map[it.product]||0) + (it.qty||0);
  }
  // resolve nomes
  const ids = Object.keys(map);
  const result = [];
  for(const id of ids){
    try{
      const p = await pb.collection('products').getOne(id);
      result.push({ product: p.name, qty: map[id] });
    }catch{}
  }
  result.sort((a,b)=> b.qty - a.qty);
  return result.slice(0, limit);
}

async function renderTopProductsChart(canvasId){
  const data = await getTopProducts();
  new Chart(document.getElementById(canvasId), {
    type: 'doughnut',
    data: { labels: data.map(d=>d.product), datasets: [{ label: 'Qtd', data: data.map(d=>d.qty) }]},
    options: { responsive:true }
  });
}
