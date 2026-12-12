# Apoio executivo

Coleção pequena de ferramentas para adultos com disfunção executiva — de qualquer origem: TDAH, depressão, burnout, autismo, lesão, ou só um período em que iniciar, planejar e terminar ficou difícil.

O tom é de apoio, não de cobrança. Cada tela pede poucas decisões. Não há pontos, sequências nem recados de atraso. Tudo funciona sem conta e sem inteligência artificial. A IA, se você quiser, usa uma chave sua e só entra para dividir uma tarefa em passos.

A interface está em português do Brasil. Os textos moram num dicionário separado, para outros idiomas entrarem depois sem reescrever as telas.

## Como rodar

É preciso Node.js 22 ou mais recente.

```bash
npm install
npm run dev
```

O app sobe em [http://127.0.0.1:43123](http://127.0.0.1:43123). No Cursor, o terminal integrado basta: não há variável de ambiente obrigatória.

Para ver a versão de produção na máquina:

```bash
npm run build
npm run preview
```

## Como testar

```bash
npm test
npm run lint
npm run build
```

`npm test` cobre a sugestão por nível de energia, o relógio de foco, a leitura da resposta da IA, a ida e volta do arquivo JSON e a criação de uma tarefa na tela, sem rede.

## Como publicar

Dá para hospedar como site estático. Na Vercel, o projeto é Vite: o comando de build é `npm run build` e a pasta publicada é `dist`. Não há segredo de servidor. As chaves de IA ficam no navegador de quem usa.

O arquivo `vercel.json` manda rotas como `/tarefas/algum-id` de volta para `index.html`, senão um refresh numa tela interna cai em 404. Este repositório não está ligado a um projeto da Vercel; o deploy fica para quando você quiser.

Em outro host estático, sirva `dist` e faça o mesmo fallback para `index.html`. O app também é uma PWA: depois do primeiro acesso, o navegador oferece instalar na tela inicial do celular.

## O que tem hoje

| Caminho | Ferramenta |
| --- | --- |
| `/` | Coleção. Um cartão por ferramenta. |
| `/hoje` | Panorama: totais, bloco de foco ativo, sugestões conforme a energia. |
| `/tarefas` | Tarefas com demanda baixa, média ou alta, e o detalhe em passos. |
| `/energia` | Check-in em colheres, de 1 a 5, com histórico. |
| `/foco` | Bloco de tempo, pausa, zerar, encerrar e reaproveitar um bloco recente. |
| `/anotar` | Anotação rápida, para não guardar instrução na cabeça. |
| `/ajustes` | Aparência, chave opcional da IA, exportar e importar. |

Os dados ficam no IndexedDB deste navegador. Aparência e chaves ficam no `localStorage`, na chave `apoio-preferences`. Exportar gera um JSON e deixa as chaves de fora. Importar substitui tarefas, energia, blocos e anotações, e pede confirmação antes.

Sem chave, “dividir em passos” é manual: um passo de cada vez. Com chave, o botão **Dividir com IA** chama o provedor escolhido (Groq ou Google Gemini) direto do navegador. A chave não passa por um servidor nosso. O app continua inteiro se a chamada falhar.

## Acrescentar uma ferramenta

Cada recurso é um item em `src/modules/registry.ts`.

1. Crie `src/modules/nome/NomePage.tsx`.
2. Acrescente as frases em `src/i18n/pt-BR.ts`. O tipo `MessageKey` obriga o dicionário a ter todas.
3. Registre o módulo: `id`, `path`, ícone, `order`, e se ele entra na barra de baixo (`nav`).

A página inicial lista o que estiver no registro. Não precisa de rota nova em outro arquivo: `resolvePath` lê essa lista. O detalhe de uma tarefa (`/tarefas/:id`) é a única rota que não é um módulo, porque é parte de Tarefas.

## Acrescentar um idioma

1. Copie `src/i18n/pt-BR.ts` e traduza os valores, sem mudar as chaves.
2. Inclua o código em `Locale` (`src/lib/types.ts`).
3. Registre o dicionário em `dictionaries`, em `src/i18n/index.tsx`.

O tipo do dicionário exige uma string para cada chave. Uma tradução pela metade não compila.

## Origem

Isto recria, em local-first, o Executive Support App que Gladstone Alves publicou no Replit (Today, Tasks, Energy, Focus e Settings), e abre espaço para a coleção de ferramentas simples que ele descreve desde o ensaio de 2018. O que mudou em relação àquele app, e o que não deu para recuperar do bundle, está no relato da primeira versão. Os próximos recursos estão em [ROADMAP.md](ROADMAP.md).
