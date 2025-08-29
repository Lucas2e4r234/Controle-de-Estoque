
# Regras sugeridas (PocketBase Security Rules)

> Ajuste conforme sua necessidade. Estas são regras de exemplo para exigir login e permitir apenas algumas ações por papel.

## users
- Autenticação via `authWithPassword`.
- Campo `role` visível apenas ao próprio usuário e admins.

## Regra base (todas as coleções customizadas)
- **List/Get/Create/Update/Delete**: `@request.auth.id != ""` (obriga autenticação).

## Regras por coleção (exemplos)

### products
- list: `@request.auth.id != ""`
- get: `@request.auth.id != ""`
- create: `@request.auth.model.role = "admin"`
- update: `@request.auth.model.role = "admin"`
- delete: `@request.auth.model.role = "admin"`

### clients
- list/get: `@request.auth.id != ""`
- create/update: `@request.auth.model.role = "admin" || @request.auth.model.role = "vendedor"`
- delete: `@request.auth.model.role = "admin"`

### sales
- list/get/create: `@request.auth.id != ""`
- update/delete: `@request.auth.model.role = "admin"`

### sale_items
- list/get/create: `@request.auth.id != ""`
- update/delete: `@request.auth.model.role = "admin"`

### finance
- list/get/create: `@request.auth.id != ""`
- update/delete: `@request.auth.model.role = "admin" || @request.auth.model.role = "caixa"`

> Você pode refinar por proprietário (ex.: `@request.auth.id = @collection.sales.user.id`) conforme necessidade.
