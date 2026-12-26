# AGENTS.md

## Visão geral

O Client Manager é uma API REST para gerenciamento de clientes. Estas
diretrizes se aplicam a todo o backend. Priorize legibilidade, simplicidade,
testabilidade, facilidade de manutenção e baixo acoplamento.

## Stack definida

- Node.js LTS e TypeScript com `strict` habilitado.
- Fastify para HTTP e Zod para validação.
- PostgreSQL e Prisma ORM para persistência e migrations.
- Vitest para testes automatizados.
- ESLint e Prettier para análise estática e formatação.
- Docker Compose para o ambiente de desenvolvimento.
- OpenAPI e Swagger para documentação da API.

## Arquitetura

Siga Clean Architecture e organize o código por funcionalidade em
`src/modules/<feature>/`. O módulo de clientes fica em `src/modules/clients/`.
Crie diretórios e abstrações conforme a necessidade da implementação.

### Domínio (`domain/`)

- Defina entidades, regras de negócio, erros de domínio e contratos de repositórios.
- Garanta as invariantes das entidades na criação e nas alterações de estado.
- Mantenha o domínio independente das demais camadas, de frameworks, de HTTP,
  do Prisma e do banco de dados.

### Aplicação (`application/`)

- Organize os casos de uso e seus DTOs. Cada caso de uso deve representar
  uma operação da aplicação com uma responsabilidade bem definida.
- Dependa do domínio e receba as dependências externas por meio de contratos.
- Mantenha detalhes de HTTP e de persistência fora dos casos de uso.

### Infraestrutura (`infrastructure/`)

- Implemente os contratos das camadas internas, incluindo repositórios e
  integrações com serviços externos.
- Encapsule o Prisma e as consultas ao banco de dados.
- Use mappers quando necessário para converter modelos de persistência em
  objetos de domínio. Mantenha os tipos gerados pelo Prisma nessa camada.

### Apresentação (`presentation/`)

- Organize rotas, controllers e schemas de validação.
- Valide as entradas HTTP e converta os dados recebidos em entradas dos casos de uso.
- Converta os resultados dos casos de uso em respostas HTTP.
- Mantenha as regras de negócio nas camadas internas. Não acesse o banco
  diretamente em rotas ou controllers.

### Dependências e composição

- As dependências de código apontam para as camadas internas. Evite ciclos
  entre módulos e entre camadas.
- A apresentação chama a aplicação. A aplicação depende do domínio.
  A infraestrutura implementa os contratos internos.
- Prefira injeção de dependências via construtor. Instancie implementações
  concretas no ponto de composição da aplicação, fora dos casos de uso.
- Use factories quando ajudarem na composição. Evite adicionar um container
  de injeção de dependências sem necessidade concreta.
- Reserve `src/shared/` para código compartilhado entre módulos. Preserve
  os limites das camadas também ao importar código compartilhado.

## SOLID

- **Responsabilidade única (SRP):** dê a cada classe, função ou módulo uma
  responsabilidade clara e um motivo bem definido para mudar.
- **Aberto/fechado (OCP):** favoreça extensões que preservem o comportamento
  existente, especialmente onde já houver variações conhecidas.
- **Substituição de Liskov (LSP):** garanta que todas as implementações de um
  contrato respeitem o comportamento esperado, inclusive em cenários de erro.
- **Segregação de interfaces (ISP):** defina contratos pequenos com as operações
  necessárias para cada consumidor.
- **Inversão de dependência (DIP):** mantenha os contratos nas camadas internas
  e faça os detalhes de infraestrutura dependerem deles.

## Clean Code

- Use nomes descritivos e consistentes. Escreva funções pequenas e coesas.
- Evite duplicação de regras de negócio, números mágicos e efeitos colaterais
  inesperados.
- Prefira retornos antecipados quando reduzirem o aninhamento de condicionais.
- Remova código morto e imports não utilizados nas alterações que fizer.
- Use comentários para explicar decisões, restrições e intenções relevantes.
- Aplique DRY, KISS e YAGNI. Evite repositórios genéricos, classes-base e
  interfaces redundantes sem um caso de uso concreto.

## TypeScript

- Mantenha `strict` habilitado. Evite `any` e use `unknown` para dados de
  tipo desconhecido até validá-los.
- Defina tipos explícitos nos contratos públicos. Use `readonly` quando aplicável.
- Evite asserções de tipo desnecessárias. Não suprima erros do compilador sem
  justificativa documentada.
- Prefira exportações nomeadas e use `import type` para importar apenas tipos.

## Convenções de nomenclatura

Escreva código e identificadores em inglês.

| Elemento | Convenção | Exemplo |
| --- | --- | --- |
| Arquivos e diretórios | `kebab-case` | `create-client-use-case.ts` |
| Classes e interfaces | `PascalCase` | `ClientRepository` |
| Funções e variáveis | `camelCase` | `findById` |
| Constantes globais | `UPPER_SNAKE_CASE` | `MAX_PAGE_SIZE` |
| Tabelas e colunas | `snake_case` | `created_at` |
| Recursos REST | Substantivos no plural | `/api/v1/clients` |

Exemplos de arquivos do módulo de clientes:

- `domain/entities/client.ts`
- `domain/repositories/client-repository.ts`
- `application/use-cases/create-client-use-case.ts`
- `application/use-cases/create-client-use-case.spec.ts`
- `infrastructure/repositories/prisma-client-repository.ts`
- `infrastructure/mappers/client-mapper.ts`
- `presentation/controllers/create-client-controller.ts`
- `presentation/routes/client-routes.ts`
- `presentation/schemas/create-client-schema.ts`

## Banco de dados

- Registre alterações estruturais em migrations do Prisma. Nunca altere
  migrations já aplicadas em ambientes compartilhados.
- Garanta a integridade dos dados com constraints adequadas às regras de negócio.
- Use transações quando várias operações precisarem ser atômicas.
- Crie índices conforme os padrões de consulta e evite consultas N+1.
- Implemente paginação nas listagens com uma ordenação determinística.

## API e tratamento de erros

- Siga as convenções REST, use o prefixo `/api/v1` e adote JSON como formato
  padrão para corpos de requisições e respostas.
- Valide as entradas com Zod e documente os endpoints com OpenAPI.
- Mantenha formatos consistentes de resposta, inclusive para erros.
- Use erros específicos de domínio e aplicação sem associá-los a códigos HTTP.
- Centralize a tradução dos erros para HTTP na camada de apresentação.
- Não capture exceções sem tratá-las ou propagá-las. Nunca exponha stack traces
  ou detalhes internos em respostas de produção.

| Código HTTP | Uso |
| --- | --- |
| `200 OK` | Operação concluída com corpo de resposta |
| `201 Created` | Recurso criado |
| `204 No Content` | Operação concluída sem corpo de resposta |
| `400 Bad Request` | Requisição malformada |
| `401 Unauthorized` | Autenticação ausente ou inválida |
| `403 Forbidden` | Acesso negado |
| `404 Not Found` | Recurso não encontrado |
| `409 Conflict` | Conflito com o estado atual do recurso |
| `422 Unprocessable Content` | Conteúdo bem formado, mas semanticamente inválido |
| `500 Internal Server Error` | Falha interna inesperada |

## Testes

- Use Vitest e organize os testes seguindo Arrange, Act, Assert.
- Cubra regras de negócio e casos de uso com testes unitários. Use repositórios
  em memória para isolar os casos de uso do banco de dados.
- Teste os repositórios com PostgreSQL em um banco isolado para integração.
- Cubra os principais fluxos HTTP com testes de ponta a ponta (E2E).
- Teste comportamentos observáveis nos cenários de sucesso e falha.
- Garanta que os testes sejam independentes, determinísticos e executáveis
  em qualquer ordem.

## Segurança

- Nunca versione credenciais ou arquivos `.env`. Mantenha `.env.example`
  atualizado com valores de exemplo seguros.
- Valide as variáveis de ambiente na inicialização e os dados externos nas
  respectivas fronteiras de entrada.
- Use consultas parametrizadas e configure o CORS conforme o ambiente.
- Evite registrar dados pessoais ou sensíveis em logs. Retorne apenas os
  dados necessários em cada resposta.

## Git

Use Conventional Commits: `feat` para funcionalidades, `fix` para correções,
`refactor` para refatorações, `test` para testes, `docs` para documentação,
`chore` para manutenção, `perf` para desempenho, `build` para configuração
de build e `ci` para integração contínua.

## Fluxo de trabalho obrigatório

O desenvolvimento deve ser incremental, com entregas pequenas e frequentes,
facilitando o code review e o entendimento das decisões técnicas pelo desenvolvedor.

Todo agente deve seguir rigorosamente este processo:

1. Planejar uma pequena alteração.
2. Implementar poucos arquivos por vez.
3. Explicar as decisões técnicas e suas justificativas.
4. Realizar as verificações disponíveis.
5. Aguardar o code review e a aprovação do desenvolvedor antes de avançar.

### Regras de execução

- Priorizar alterações pequenas, coesas e independentes.
- Informar previamente quais arquivos serão criados ou alterados.
- Dividir etapas grandes em subetapas menores.
- Evitar implementar múltiplas funcionalidades simultaneamente.
- Explicar a responsabilidade de cada arquivo criado ou alterado.
- Apresentar os resultados das verificações realizadas.
- Respeitar o tempo de revisão do desenvolvedor.
- Não avançar automaticamente para a próxima etapa ou subetapa.
- Não realizar commits sem autorização explícita.

A aprovação do desenvolvedor após o code review é obrigatória para iniciar
a próxima entrega.

## Instruções para agentes de IA

Antes de implementar:

1. Leia este arquivo e examine a estrutura, os padrões e os scripts do projeto.
2. Identifique implementações existentes que possam ser reutilizadas.
3. Confirme o escopo e esclareça dúvidas que afetem regras de negócio.
   Não invente requisitos.
4. Preserve as alterações do usuário. Evite mudanças fora do escopo,
   funcionalidades não solicitadas e dependências desnecessárias.

Antes de concluir:

1. Revise as alterações e confira os limites entre as camadas.
2. Execute a verificação de tipos, o lint, os testes relevantes e o build
   usando os scripts disponíveis no projeto.
3. Atualize a documentação, os contratos OpenAPI e as migrations quando aplicável.
4. Informe o que mudou, os resultados das verificações e o motivo de qualquer
   verificação que não tenha sido executada.

## Critérios de conclusão

- Os requisitos solicitados foram atendidos sem complexidade desnecessária.
- A implementação respeita Clean Architecture, SOLID e as convenções do projeto.
- Os comportamentos alterados têm cobertura de testes adequada.
- A verificação de tipos, o lint, os testes e o build passam.
- A documentação e as migrations estão atualizadas quando aplicável.
