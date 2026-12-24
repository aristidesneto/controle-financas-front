# Controle de Finanças — Frontend

Interface web para controle de finanças pessoais: acompanhamento de receitas e despesas, organização por categorias e visão geral em dashboard. Desenvolvido em Vue 3 + TypeScript, com Vite como bundler.

> **Estado atual:** a aplicação tem a estrutura de telas e formulários pronta. A integração com a API está implementada apenas para **categorias**. Lançamentos (transações), dashboard e login ainda usam dados fixos no código. Detalhes na seção [Status da implementação](#status-da-implementação).

## Funcionalidades

| Área | Rota | O que faz | Situação |
| --- | --- | --- | --- |
| Dashboard | `/` | Cards de receita total, despesas, saldo e "à vencer" (até 7 dias), gráficos e lista de lançamentos | Visual pronto, valores fixos |
| Lançamentos | `/transactions` | Lista de receitas e despesas com filtro (todos / receitas / despesas), totais e formulário de criação, edição e exclusão | Visual e CRUD funcionam em memória; sem API |
| Categorias | `/categories` | Lista, criação, edição e exclusão de categorias (nome, cor e tipo: receita ou despesa) | Integrado à API |
| Login | `/login` | Tela de login (e-mail e senha, login com GitHub) | Visual apenas; não autentica |

### Regras de negócio existentes

- **Tipos de lançamento:** `income` (Receita) e `expense` (Despesa).
- **Categorias de lançamento** (definidas em `src/types/transaction.ts`):
  - Receita: Salário, Freelance, Investimentos, Vendas, Outros.
  - Despesa: Alimentação, Moradia, Transporte, Saúde, Educação, Lazer, Vestuário, Utilidades, Outros.
- **Cálculos** (`src/helpers/money.ts`):
  - Saldo = receita − despesa.
  - Taxa de economia = (receita − despesa) / receita × 100.
  - Variação percentual entre dois períodos.
- **Formatação:** valores em BRL (`pt-BR`) e datas em `DD/MM/AAAA`.
- **Paleta de cores** para gráficos e categorias em `src/helpers/colors.ts`.

## Stack

- [Vue 3](https://vuejs.org/) com `<script setup>` e TypeScript
- [Vite](https://vite.dev/) 7
- [Vue Router](https://router.vuejs.org/) 4 (com rotas lazy-loaded)
- [Tailwind CSS](https://tailwindcss.com/) 4 e componentes no estilo shadcn-vue (`src/components/ui/`), baseados em [Reka UI](https://reka-ui.com/)
- [TanStack Table](https://tanstack.com/table) para as tabelas
- [Chart.js](https://www.chartjs.org/) com [vue-chartjs](https://vue-chartjs.org/) para os gráficos
- [VeeValidate](https://vee-validate.dev/) + [Yup](https://github.com/jquense/yup) para validação de formulários
- [Axios](https://axios-http.com/) para comunicação com a API
- [Lucide](https://lucide.dev/) para ícones

## Estrutura

```
src/
├── main.ts            # Bootstrap: Vue, router e estilos
├── App.vue            # Raiz (apenas <RouterView />)
├── router/            # Definição das rotas e layouts
├── layouts/
│   ├── DashboardLayout.vue  # Sidebar + cabeçalho para as telas internas
│   └── AuthLayout.vue       # Layout simples para login
├── pages/             # Telas: Dashboard, Transactions, Categories, Login
├── components/
│   ├── AppSidebar.vue       # Menu lateral
│   ├── category/            # Tabela, formulário e diálogo de exclusão de categorias
│   ├── transaction/         # Tabela e formulário de lançamentos
│   ├── dashboard/           # Gráficos e lista do dashboard
│   ├── cards/               # Cards de resumo
│   └── ui/                  # Componentes base (shadcn-vue)
├── services/          # Acesso à API (CategoryService)
├── lib/axios.ts       # Instância do Axios com interceptors de token e 401
├── types/             # Tipos de Category, Transaction e formato de resposta da API
└── helpers/           # Formatação de moeda/data, cálculos e paleta de cores
```

## Integração com a API

O frontend espera um backend REST em `VITE_API_URL` (padrão `http://localhost:8080`).

### Endpoints de categoria em uso

| Método | Caminho | Uso |
| --- | --- | --- |
| `GET` | `/category?page&pageSize&search&type` | Listagem paginada (definida no serviço, ainda não usada pela tela) |
| `GET` | `/category/all` | Lista completa, usada na tela de categorias |
| `GET` | `/category/:id` | Busca por ID |
| `POST` | `/category` | Criação |
| `PUT` | `/category/:id` | Atualização |
| `DELETE` | `/category/:id` | Exclusão |

Formato de categoria: `{ id, user_id, name, color, type }`, com `type` igual a `income` ou `expense`.

Respostas de item único vêm em `{ data, message? }`; listagens paginadas em `{ data, total, page, pageSize, totalPages }`.

### Autenticação

`src/lib/axios.ts` anexa `Authorization: Bearer <token>` lido de `localStorage["token"]` em toda requisição. Em resposta `401`, remove o token e redireciona para `/auth/login`.

> Atenção: a rota de login real é `/login`, não `/auth/login`. Nenhuma tela grava o token ainda.

## Configuração

Crie o arquivo `.env` a partir do exemplo:

```bash
cp .env.example .env
```

| Variável | Descrição | Padrão |
| --- | --- | --- |
| `VITE_API_URL` | URL base do backend | `http://localhost:8080` |

## Como executar

Pré-requisitos: Node.js compatível com Vite 7 (Node 20.19+ ou 22.12+) e Yarn 1.

```bash
yarn install
yarn dev        # servidor de desenvolvimento
```

Atalho disponível: `make run` (executa `yarn run dev`).

### Outros scripts

```bash
yarn build      # type-check com vue-tsc e build de produção em dist/
yarn preview    # serve o build de produção localmente
```

## Status da implementação

Pendências conhecidas, para quem for continuar o desenvolvimento:

- **Lançamentos:** `TransactionsPage` usa um array fixo em memória. Não há `transactionService` (o `services/index.ts` já prevê o arquivo) nem chamadas à API.
- **Dashboard:** `DashboardPage` usa `apiResponse` fixo e o valor "À Vencer" é um número literal. Também há um erro de digitação no título ("Dashbdoard") e o componente `DashboardTransactions` aparece duas vezes.
- **Login:** `LoginForm` não possui lógica de envio; os links "Esqueci a senha" e "Cadastre-se" são `#`.
- **Categorias:** `CategoryForm` usa `user_id` fixo no código. Ele deveria vir do usuário autenticado.
- **Layout:** o cabeçalho de breadcrumb e a sidebar (`AppSidebar`, `NavUser`, `TeamSwitcher`) ainda têm dados de exemplo do template shadcn (nomes "Acme Inc", "shadcn", etc.).
- **Paginação de categorias:** `CategoryService.getAll` existe, mas a tela usa `getAllWithoutPagination`.
- **Scripts de teste/lint:** não há testes automatizados nem lint configurado.
