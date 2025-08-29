
# Coleções PocketBase (proposta)

## users (padrão do PB)
- **email** (padrão)
- **password** (padrão)
- **role** (text) — ex.: "admin", "vendedor", "caixa"

## products
- **name** (text, required)
- **sku** (text, unique)
- **category** (text)
- **price** (number, default 0)
- **stock** (number, default 0)
- **active** (bool, default true)

## clients
- **name** (text, required)
- **email** (email, optional)
- **phone** (text, optional)
- **doc** (text, optional) — CPF/CNPJ
- **address** (text, optional)

## sales
- **date** (date, required)
- **client** (relation -> clients, optional)
- **total** (number, required, default 0)
- **user** (relation -> users, optional)

## sale_items
- **sale** (relation -> sales, required)
- **product** (relation -> products, required)
- **qty** (number, required)
- **price** (number, required)
- **subtotal** (number, required)

## finance
- **type** (text, required) — "receber" | "pagar"
- **date** (date, required)
- **due_date** (date, optional)
- **amount** (number, required)
- **description** (text, optional)
- **status** (text, default "pendente")
- **client** (relation -> clients, optional)
- **sale** (relation -> sales, optional)
