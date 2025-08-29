# Gestão de Loja — Frontend (Bootstrap + PocketBase)

Sistema web responsivo para gestão de loja: produtos, estoque, vendas, clientes, financeiro e relatórios.

## 🧱 Stack
- **PocketBase** (backend/BaaS & banco de dados)
- **HTML + Bootstrap 5** (UI)
- **Chart.js** (gráficos)
- **SheetJS (xlsx)** (exportar Excel)
- **jsPDF + autotable** (exportar PDF)

## 🎯 Funcionalidades
- Autenticação (email/senha) via PocketBase.
- CRUD de **produtos** com controle de estoque.
- **Vendas** manuais com baixa automática de estoque.
- **Clientes** com histórico de compras.
- **Financeiro** (a pagar/receber) com saldo e filtros.
- **Relatórios**: vendas por mês e produtos mais vendidos.
- Painel administrativo integrado (via regras do PocketBase).
- Exportar relatórios em **Excel** e **PDF**.
- Base para **NF-e** (placeholder com instruções abaixo).
- **Permissões** por papel (role) no usuário (UI) + regras no PocketBase.

## 📦 Estrutura de Pastas
```
store-manager/
├─ index.html
├─ assets/
│  ├─ css/
│  │  └─ styles.css
│  ├─ img/
│  │  └─ logo.svg
│  └─ js/
│     ├─ app.js
│     ├─ auth.js
│     ├─ utils.js
│     ├─ export.js
│     ├─ nfe.js
│     └─ modules/
│        ├─ products.js
│        ├─ clients.js
│        ├─ sales.js
│        ├─ finance.js
│        └─ reports.js
└─ schema/
   ├─ collections.md
   └─ rules.md
```

## 🚀 Instalação & Execução
1. **Instale o PocketBase** (local).
   - Baixe o binário e rode `./pocketbase serve`.
   - Acesse o painel admin (ex.: `http://127.0.0.1:8090/_/`) e crie o usuário admin.

2. **Crie as coleções** descritas em `schema/collections.md`.
   - Use os campos e tipos conforme especificado.
   - Opcional: habilite *expand* e *indexes* conforme sua necessidade.

3. **Regras de acesso (Security Rules)** em `schema/rules.md`.
   - Aplique as regras sugeridas para proteger as coleções.
   - Ajuste conforme seus papéis/permissões.

4. **Edite o endpoint do PocketBase** em `assets/js/auth.js` (const `PB_URL`).

5. **Sirva o frontend** (qualquer servidor estático ou Live Server do VS Code).
   - Abra `index.html` no navegador.
   - Faça login com um usuário de `users` (coleção padrão do PB).

> Dica: o PocketBase expõe a coleção `users` com autenticação por e-mail/senha. Crie usuários vendedores/caixas/administradores e defina o campo **role** (ex.: `"admin"`, `"vendedor"`, `"caixa"`).

## 🗄️ Coleções (modelo de dados)
Veja `schema/collections.md` para detalhes. Resumo:

- `products`: name (text), sku (text, único), category (text), price (number), stock (number), active (bool).
- `clients`: name (text), email (email), phone (text), doc (text), address (text).
- `sales`: date (date), client (rel -> clients), total (number), user (rel -> users).
- `sale_items`: sale (rel -> sales), product (rel -> products), qty (number), price (number), subtotal (number).
- `finance`: type ('receber' | 'pagar'), date (date), due_date (date), amount (number), description (text), status (text), client (rel -> clients, opcional), sale (rel -> sales, opcional).

## 🔐 Segurança & Papéis
- Na UI, `hasRole('admin')` pode habilitar/ocultar ações (ex.: excluir).
- No backend, use **rules** do PocketBase para garantir a segurança (CRUD apenas para usuários autenticados e, se quiser, por papel).

## 🧾 NF-e (extra)
- Este projeto inclui um **placeholder** (`assets/js/nfe.js`). Para emissão real:
  1. Contrate um provedor (ex.: NFe.io, TecnoSpeed, eNotas).
  2. Configure certificados e dados fiscais.
  3. Implemente a função `emitirNFEPlaceholder()` chamando o REST do provedor com os itens/cliente.
  4. Armazene o número/URL da NF-e como campos extras na `sales`.

> **Atenção:** NF-e requer conformidade legal no Brasil; isso foge do escopo do template.

## 📊 Relatórios
- **Vendas por mês**: agrupamento por mês (Chart.js).
- **Top produtos**: soma de quantidades em `sale_items`.

## 🧪 Teste rápido
1. Cadastre alguns **produtos** (ativos, com estoque).
2. Cadastre **clientes**.
3. Faça uma **venda** com 1–2 itens; o estoque será reduzido automaticamente.
4. Veja **financeiro** e **relatórios**.

## ❓ Dúvidas comuns
- **Posso usar múltiplos usuários/perfis?** Sim. Adicione um campo `role` em `users` e use as rules.
- **Exporta Excel e PDF?** Sim (SheetJS e jsPDF no front).
- **Posso trocar o tema?** Basta editar `assets/css/styles.css` e/ou Bootstrap.

---
Criado em 2025-08-21.
