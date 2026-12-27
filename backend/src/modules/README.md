# Módulos do backend

Organize cada funcionalidade em `src/modules/<feature>/`. Crie as pastas à
medida que implementar cada camada. Para o módulo `clients`, por exemplo:

| Diretório                 | Responsabilidade                                                            |
| ------------------------- | --------------------------------------------------------------------------- |
| `clients/domain/`         | Entidade `Client`, invariantes e contrato do repositório.                   |
| `clients/application/`    | Casos de uso e DTOs. Os casos de uso recebem o repositório pelo construtor. |
| `clients/infrastructure/` | Implementação do repositório com Prisma e mapeamento dos dados.             |
| `clients/presentation/`   | Rotas, schemas e controllers que chamam os casos de uso.                    |

## Composição das dependências

O ponto de composição é [`src/app.ts`](../app.ts). `buildApp()` cria a
instância Fastify e suas dependências. Reutilize `dependencies.prisma` nos
repositórios. Ao encerrar a aplicação, execute `await app.close()`. O hook
`onClose` fecha as dependências, inclusive quando fornecidas a `buildApp()`.

Somente [`src/server.ts`](../server.ts) inicia a escuta HTTP. Nos testes,
use `app.inject()` para enviar requisições sem abrir uma porta.

Ao adicionar um fluxo, monte o repositório, o caso de uso e o controller
nessa ordem. Passe a cada construtor apenas a dependência que ele usa.
Mantenha `AppDependencies` no ponto de composição. Assim, um teste unitário
pode instanciar o caso de uso com um repositório em memória sem carregar
o Prisma ou a configuração do banco.
