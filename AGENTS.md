# AGENTS.md

Instruções para agentes e colaboradores neste repositório.

## Escopo

- Este repositório é o **frontend** (SPA em Vue 3 + TypeScript). Todas as alterações solicitadas devem ser feitas somente aqui.
- **Nunca altere o backend** (`../controle-financas-back`) nem qualquer outro diretório do workspace, mesmo que a correção pareça ser do servidor. Se o problema estiver no contrato da API, descreva a causa e a mudança necessária na resposta e não a implemente.
- Não gere README, changelog ou documentação de outros projetos sem pedido explícito.

## Stack

- Vue 3 com `<script setup lang="ts">`, Vue Router 4, TypeScript 5.8.
- Vite 7 (`yarn dev`, `yarn build`, `yarn preview`). Gerenciador: **Yarn 1**. Não criar lockfile de outro gerenciador; o projeto tem `yarn.lock` e `package-lock.json` coexistindo, não adicione um terceiro.
- Tailwind CSS 4, componentes em `src/components/ui/` no estilo shadcn-vue (Reka UI).
- Validação: VeeValidate + Yup nos formulários existentes.
- HTTP: Axios via a instância única de `src/lib/axios.ts`.
- API: `VITE_API_URL` (padrão `http://localhost:8080`). A API roda no backend e não é alterada aqui.

## Arquitetura

Fluxo obrigatório: `pages/layouts -> components -> services -> lib/axios -> API`.

- **pages/**: telas roteadas. Orquestram estado e chamadas aos services; não contêm markup de formulário ou tabela extensos.
- **components/**: componentes reutilizáveis por feature (`category/`, `transaction/`, `dashboard/`, `cards/`). Recebem dados por props e emitem eventos; não chamam a API diretamente.
- **components/ui/**: componentes base gerados. Não ajustar comportamento ali para resolver um caso de uma feature; compor a partir deles.
- **services/**: única camada que chama a API. Uma classe estática por recurso (`CategoryService`), exportada por `services/index.ts`.
- **lib/axios.ts**: instância única. Não criar outra instância nem usar `fetch` direto para a API.
- **types/**: tipos de domínio e formato de resposta. Os tipos devem refletir o contrato real do backend (campos em snake_case, como `user_id`).
- **helpers/**: funções puras (formatação, cálculo). Sem efeitos colaterais, sem acesso a API ou DOM.
- **router/**: apenas definição de rotas e layouts.

Padrões:
- Usar o alias `@/` para imports de `src/`. Não criar um segundo padrão de caminhos relativos profundos em código novo.
- Um recurso = `types/x.ts` + `services/xService.ts` + `components/x/` + `pages/XPage.vue`. Seguir a nomenclatura já existente (`CategoryForm`, `CategoryTable`, `CategoryDeleteDialog`).
- Não criar abstrações genéricas (ex.: "CRUD base" ou store global) sem necessidade concreta em pelo menos dois recursos.
- Estado local com `ref`/`computed`. Não introduzir Pinia ou outra biblioteca de estado sem justificativa.

## Vue e TypeScript

- Props e emits tipados com `defineProps<...>()` e `defineEmits<...>()`. Nomes de eventos em camelCase no script e kebab-case no template.
- Sem `any`. Se o tipo de retorno da API não for conhecido, tipar a resposta no service (`ApiResponse<T>`, `PaginatedResponse<T>`).
- Não usar `as` para silenciar erro de tipo; corrigir o tipo.
- `computed` para valor derivado; `watch` só para efeito colateral (ex.: repopular formulário). Não duplicar estado derivável.
- Não deixar variáveis, imports, componentes ou funções não usados. O `vue-tsc` do `yarn build` já reclama disso e não deve ganhar novos erros.
- Chaves `:key` estáveis (`id`), nunca índice de array para listas editáveis.
- Formulários: campos com `<label>` associado, mensagens de erro vindas do VeeValidate.
- Ao reabrir um modal/formulário, o estado deve refletir a ação atual (novo ou edição). Componentes que ficam montados entre aberturas precisam repopular os campos a cada abertura.

## Dados e chamadas à API

- Toda chamada passa por um service. Erros são tratados na tela que dispara a ação: mostrar feedback ao usuário e não deixar promise rejeitada sem `catch`.
- Não fechar modal nem limpar a tela antes de confirmar sucesso da requisição.
- Após mutação (criar, editar, excluir), recarregar ou atualizar o estado a partir da resposta da API. Não manter cópia divergente local.
- Não chamar endpoints que o backend não registra. Antes de usar uma rota, confirmar no código do backend (`src/routers/router.go`) e, se faltar, descrever a necessidade na resposta.
- Dados fixos em páginas (ex.: `TransactionsPage`, `DashboardPage`) são pendências conhecidas; ao tocar nessas telas, ligar à API somente se a tarefa pedir.

## Segurança

- Nunca commitar segredos. `.env` é local e está no `.gitignore`. Mudanças de configuração vão para `.env.example` sem valores reais.
- Variáveis `VITE_*` são públicas: vão para o bundle. Nunca colocar chave privada, senha ou token de serviço nelas.
- Não usar `v-html` com conteúdo vindo da API ou do usuário. Se for inevitável, sanitizar antes e justificar no código.
- Não usar `eval`, `new Function`, nem injetar HTML/scripts dinamicamente.
- Não registrar no console tokens, senhas, cabeçalhos de autorização ou corpo completo de resposta. `console.error` com o erro é aceitável apenas em borda de tela, sem dados sensíveis.
- Token JWT está em `localStorage` (`src/lib/axios.ts`). Essa escolha é vulnerável a XSS; não ampliar seu uso e não o expor em URL, query string ou log.
- Não confiar em identidade vinda do front. `user_id` hardcoded em `CategoryForm.vue` é pendência: não replicar esse padrão em código novo; a identidade deve vir da sessão autenticada.
- Validar entrada no formulário (Yup/VeeValidate) e não confiar só nela: o backend valida de novo.
- Links externos com `target="_blank"` devem usar `rel="noopener noreferrer"`.
- Dependências: não adicionar pacote sem justificativa. Preferir o que já está no `package.json`.

## Boas práticas de UI

- Ações destrutivas (excluir) sempre com confirmação, como em `CategoryDeleteDialog`.
- Estados de carregamento e erro visíveis em listas e formulários.
- Textos de interface em português, consistentes com o restante da aplicação.
- Não deixar código comentado, `TODO` sem contexto, `console.log` de depuração ou dados mockados em código novo.
- Antes de renomear símbolo exportado, localizar todas as referências (`lsp` references).

## Verificação

- Checks obrigatórios antes de entregar: `yarn build` (roda `vue-tsc -b` e `vite build`).
- Estado atual: `yarn build` já falha com `TS6133` (variáveis não usadas) em `NavUser.vue`, `DashboardChartCategory.vue`, `ConfirmDialog.vue` e `DashboardPage.vue`. Não introduzir novos erros; se a tarefa tocar nesses arquivos, corrigir os avisos deles também.
- Mudança de comportamento de UI: verificar no navegador (`yarn dev`) o fluxo afetado, incluindo abrir, fechar e reabrir modais.
- Mudança de service ou tipo: checar as telas que o consomem.
- Não rodar a suíte inteira ou builds desnecessários a cada edição; rodar ao final.

## Commits

Seguir **Conventional Commits** com descrição em português.

Formato:

```
<tipo>(<escopo>): <descrição no imperativo>

<corpo opcional: o que mudou e por quê, em frases curtas>

<rodapé opcional: BREAKING CHANGE, referências>
```

Tipos:

- `feat`: nova funcionalidade visível ao usuário.
- `fix`: correção de bug.
- `refactor`: mudança interna sem alteração de comportamento.
- `style`: formatação ou classes visuais sem mudança de lógica.
- `perf`: melhoria de desempenho mensurável.
- `docs`: documentação (README, AGENTS.md).
- `test`: testes.
- `build`: build, dependências, configuração do Vite/TS/Tailwind.
- `chore`: manutenção sem impacto no código de produção.
- `revert`: reverte commit anterior.

Escopos sugeridos: `category`, `transaction`, `dashboard`, `auth`, `layout`, `router`, `services`, `ui`, `types`, `helpers`, `deps`. Usar escopo novo só se nenhum existente couber.

Regras:
- Assunto com até 72 caracteres, sem ponto final, no imperativo ("adiciona", "corrige", "remove").
- Um commit = uma mudança lógica. Não misturar refactor com feature ou correção.
- Proibido: `wip`, `ajustes`, `teste`, `commit` ou mensagens sem tipo. O histórico atual tem vários `wip`; não repetir.
- Corpo quando a mudança não for óbvia: explicar o motivo, não repetir o diff.
- Mudança que quebra contrato de API ou de rota: `feat(scope)!:` ou rodapé `BREAKING CHANGE:`.
- Referências a issues no rodapé: `Refs: #123`.
- Nunca incluir arquivos `.env`, credenciais ou `node_modules` no commit.

Exemplos:

```
fix(category): repopula formulário ao reabrir o modal

O CategoryForm só reagia à mudança de categoria selecionada. Ao abrir
"Nova" depois de um cadastro, os valores do envio anterior permaneciam.
```

```
feat(transaction): liga listagem de lançamentos à API
```

```
refactor(services): remove getAll e getById sem uso em CategoryService
```

```
fix(category)!: troca user_id fixo pelo usuário da sessão

BREAKING CHANGE: CategoryForm deixa de enviar user_id hardcoded; a
autenticação passa a ser obrigatória para criar categorias.
```

## Entrega

- Responder em português.
- Listar os comandos de verificação executados e seus resultados.
- Se algo não puder ser verificado no ambiente, dizer explicitamente.
- Não criar commit sem pedido explícito.
