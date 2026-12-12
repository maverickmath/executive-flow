# Apoio executivo

Coleção de ferramentas para adultos com disfunção executiva — de qualquer origem: TDAH, depressão, burnout, autismo, lesão, ou só um período em que iniciar, planejar e terminar ficou difícil.

O tom é de apoio, não de cobrança. Cada tela pede poucas decisões. Você escolhe se uma atividade merece um lembrete. Não há pontos, sequências ou comparações. Depois do primeiro carregamento da PWA, as ferramentas funcionam offline, sem conta e sem chave de IA.

A interface está em português do Brasil. Os textos moram num dicionário separado, para outros idiomas entrarem depois sem reescrever as telas.

## Como rodar

Use Node.js 22.13 ou mais recente da série 22, ou Node.js 24 LTS.

```bash
npm ci
npm run dev
```

O app sobe em [http://127.0.0.1:43123](http://127.0.0.1:43123). Nenhuma variável de ambiente é obrigatória.

Para ver a versão de produção na máquina, encerre o servidor de desenvolvimento e rode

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

Os testes usam Vitest, Testing Library, jsdom e fake-indexeddb. Cobrem regras de sugestão, revisão e calibração, calendário, cronômetro, navegação por passos, falhas de IA, migração e restauração. As chamadas aos provedores são simuladas.

Para conferir o modo offline, abra o build com `npm run preview`, aguarde a instalação do service worker, desative a rede e recarregue uma rota como `/planos`. O cache inclui a fonte Inter. Em produção, use HTTPS.

## Como publicar

Dá para hospedar como site estático. Na Vercel, o projeto é Vite: o comando de build é `npm run build` e a pasta publicada é `dist`. Não há segredo de servidor. As chaves de IA ficam no navegador de quem usa.

O arquivo `vercel.json` manda rotas como `/tarefas/algum-id` de volta para `index.html`, senão um refresh numa tela interna cai em 404. Este repositório não está ligado a um projeto da Vercel; o deploy fica para quando você quiser.

O GitHub Pages publica `main` em [https://maverickmath.github.io/executive-flow/](https://maverickmath.github.io/executive-flow/). O workflow `.github/workflows/deploy-pages.yml` instala as dependências, roda os testes e o lint, e gera o build com `VITE_BASE_PATH=/executive-flow/`. Sem essa variável, `npm run dev` e um build na raiz continuam em `/`. O `404.html` do build repete o `index.html`, para um refresh em `/executive-flow/hoje` ou `/executive-flow/tarefas/algum-id` abrir o app.

Em outro host estático, sirva `dist` e faça o mesmo fallback para `index.html`. O app também é uma PWA: depois do primeiro acesso, o navegador oferece instalar na tela inicial do celular.

## Como se orientar

Início, Hoje, Tarefas, Foco e Energia continuam na navegação principal. Anotar e Ajustes ficam também no cabeçalho. A coleção tem quatro atalhos cotidianos, uma sugestão individual e grupos que você abre quando quiser. Com 1 ou 2 colheres, fica só o convite ao descanso e o botão **Outras ferramentas**. O último registro de energia vale até você mudá-lo.

| Caminho | O que dá para fazer |
| --- | --- |
| `/` | Abrir a coleção e ver ou ocultar o cartão de contexto escolhido. |
| `/agora` | Informar minutos disponíveis. A sugestão considera a energia e tarefas abertas com previsão que caiba nesse tempo. |
| `/hoje` | Ver o panorama, o bloco ativo, sugestões e um atalho para o fim do dia. |
| `/tarefas` e `/tarefas/:id` | Registrar demanda e estimativa, abrir um passo por vez, exportar um lembrete e registrar a duração ao concluir. |
| `/energia` | Registrar de 1 a 5 colheres e consultar registros recentes. |
| `/foco` | Iniciar, pausar, retomar ou reaproveitar um bloco. Em **Limite para analisar**, encerrar com uma escolha ou guardar a pergunta em Anotar. |
| `/anotar` | Capturar texto e, se útil, incluir quem pediu e o combinado. |
| `/atividades` | Definir o ritmo em dias, registrar o passo feito e indicar o próximo. |
| `/planos` | Criar pares quando/então, registrar o motivo, gerar uma carta de revisão ou baixar um lembrete. |
| `/resolucoes` | Tentar recordar o motivo antes de revelá-lo. A revisão usa intervalos de 1, 3, 7, 14 e 30 dias. |
| `/troca` | Personalizar dois ou três passos de transição e, se quiser, começar um foco de cinco minutos. |
| `/contextos` | Associar um lugar ou situação a uma ação e escolher qual cartão aparece no início. |
| `/rascunho` | Adaptar quatro modelos, copiar e guardar um rascunho local. Guardar de novo substitui o anterior. O app não envia mensagens. |
| `/previsoes` | Comparar as médias dos pares de tempos completos por demanda. |
| `/fim-do-dia` | Guardar ou atualizar duas linhas e uma terceira opcional por data local. |
| `/ajustes` | Mudar a aparência, configurar IA e exportar ou importar um backup. |

O arquivo `.ics` leva o motivo na descrição e um aviso para a hora escolhida. O horário local é convertido em UTC. O evento dura 15 minutos. Importe o arquivo no seu calendário e confira como ele trata os avisos. O Apoio não agenda notificações no sistema.

## Dados e privacidade

O IndexedDB `apoio-executivo` está na versão 2. A atualização cria sete coleções e preserva as quatro existentes. Cada passo antigo continua na raiz. Os filhos apontam para outro passo da mesma tarefa por `parentId`. Se a atualização ficar aguardando, feche as outras abas do Apoio.

Aparência, idioma, provedor e chaves ficam em `localStorage`, na entrada `apoio-preferences`. O JSON v2 inclui as onze coleções e somente as preferências públicas. As chaves já configuradas permanecem no navegador. O backup pode conter textos pessoais e não é criptografado.

**Importar substitui todos os registros após confirmação.** O leitor valida coleções, IDs, datas e relações entre passos antes de iniciar uma única transação. Arquivos v1 são aceitos e deixam vazias as coleções que ainda não existiam. Exporte uma cópia antes de substituir dados ou limpar o navegador.

A IA é opcional. Com uma chave, **Dividir com IA** envia apenas o título da tarefa ou do passo aberto ao provedor escolhido. **Reformular com IA** envia o texto do rascunho e permite revisar a sugestão antes de aceitá-la. As chamadas vão direto do navegador ao Groq ou Google Gemini. Se falharem, o texto e os controles manuais continuam disponíveis.

## Acrescentar uma ferramenta

Cada recurso é um item em `src/modules/registry.ts`.

1. Crie `src/modules/nome/NomePage.tsx`.
2. Acrescente as frases em `src/i18n/pt-BR.ts`. O tipo `MessageKey` obriga o dicionário a ter todas.
3. Registre o módulo com `id`, `path`, ícone e `order`. Para um item secundário, use `nav: false` e escolha um grupo existente em `group` (plan, switch, reflect ou shortcuts). Reserve a navegação principal para os destinos cotidianos.

A coleção usa o registro e `resolvePath` lê essa mesma lista. O detalhe de uma tarefa (`/tarefas/:id`) é a única rota que não é um módulo, porque é parte de Tarefas.

## Acrescentar um idioma

1. Copie `src/i18n/pt-BR.ts` e traduza os valores, sem mudar as chaves.
2. Inclua o código em `Locale` (`src/lib/types.ts`).
3. Registre o dicionário em `dictionaries`, em `src/i18n/index.tsx`.

O tipo do dicionário exige uma string para cada chave. Uma tradução pela metade não compila.

## Origem

Isto recria, em local-first, o Executive Support App que Gladstone Alves publicou no Replit (Today, Tasks, Energy, Focus e Settings), e abre espaço para a coleção de ferramentas simples que ele descreve desde o ensaio de 2018. O que mudou em relação àquele app, e o que não deu para recuperar do bundle, está no relato da primeira versão. As decisões dos 14 recursos da versão 0.2 estão em [ROADMAP.md](ROADMAP.md).
