# Apoio executivo

Apoio executivo (Executive Flow) é um web app gratuito, em português, para adultos que têm dificuldade de iniciar, planejar e terminar coisas. Vale para TDAH, autismo, depressão, burnout, ou só uma fase em que isso ficou pesado.

O tom é de apoio. Cada tela pede poucas decisões. Não há pontos, sequências nem comparação com outras pessoas. Hoje conta as suas tarefas só para mostrar o panorama do dia.

**App:** [https://maverickmath.github.io/executive-flow/](https://maverickmath.github.io/executive-flow/)

Não precisa de conta nem de servidor. O que você escreve fica neste navegador. Na primeira visita, deixe a página carregar com internet. Depois disso as telas abrem offline, e dá para instalar na tela inicial do celular.

![Tela inicial do Apoio executivo, com o atalho Uma coisa agora e as ferramentas do dia a dia.](docs/tela-inicial.png)

## Como usar

Abra o app. Se quiser um ponto de partida, registre a energia: de 1 a 5 colheres. Com 1 ou 2, o início sugere uma pausa e esconde o resto atrás de **Outras ferramentas**. Esse registro vale até você mudá-lo.

**Uma coisa agora** pergunta quantos minutos você tem. Se ainda não houver energia registrada, pede isso antes. A sugestão é uma tarefa aberta cuja estimativa cabe nesse tempo, filtrada também pela energia. Tarefa sem estimativa continua em Tarefas.

O ícone de anotação no topo é a captura rápida. No celular, a barra de baixo leva a Início, Hoje, Tarefas, Foco e Energia. No computador, esses destinos ficam na lateral. Anotar e Ajustes também ficam no cabeçalho.

O restante da coleção fica em grupos que você abre quando quiser: criar um ritmo, mudar de contexto, olhar para o dia.

### Instalar no celular

O app é uma PWA. O atalho abre em tela cheia, sem a barra do site.

- No Android, no Chrome: menu do navegador, **Instalar app** ou **Adicionar à tela inicial**.
- No iPhone, no Safari: Compartilhar, **Adicionar à Tela de Início**.

Os dados não passam de um aparelho para outro. Para levar o que está num navegador para outro, exporte o arquivo em Ajustes e importe no destino.

O app não pede permissão de notificação. Um lembrete é um arquivo `.ics` que você importa no seu calendário. O aviso depende de como esse calendário trata alarmes.

## Ferramentas

- **Uma coisa agora.** Sugere uma tarefa para o tempo e a energia que você tem agora.
- **Hoje.** Um panorama curto: energia, bloco de foco ativo, sugestões e um atalho para o fim do dia.
- **Tarefas.** Anota a demanda (baixa, média ou alta) e uma estimativa opcional, abre um passo de cada vez e, ao concluir, guarda quanto tempo levou.
- **Foco.** Um bloco de tempo, com pausa e retomada. No limite para analisar, o bloco começa em dez minutos e, ao terminar, dá para escolher ou guardar a pergunta em Anotar.
- **Energia.** Um check-in de 1 a 5 colheres. Com 1 ou 2, a sugestão é descansar.
- **Anotar agora.** Tira um pensamento da cabeça na hora, e pode guardar quem pediu e o que ficou combinado.
- **Atividades regulares.** Define um ritmo em dias, registra o passo feito e atualiza a próxima data. Se você marcar como importante, um atraso aparece dentro do app.
- **Planos gatilho-ação.** Guarda um par quando/então e o motivo, e deixa levar isso para as resoluções ou baixar um lembrete de calendário.
- **Revisar resoluções.** Mostra uma carta por vez para você tentar lembrar o motivo antes de revelá-lo. Depois de lembrar, a carta volta em 1, 3, 7, 14 e em seguida a cada 30 dias. Dá para escolher rever amanhã.
- **Ritual de troca.** Percorre dois ou três passos para sair de uma atividade e entrar em outra, e pode começar um foco de cinco minutos.
- **Cartões de contexto.** Liga um lugar ou situação a uma ação. Um cartão escolhido pode aparecer no início, e dá para ocultá-lo sem apagá-lo.
- **Rascunho de mensagem.** Quatro modelos para adaptar: pedir, recusar, avisar atraso e alinhar prazo. Você edita, copia ou guarda. O app não envia a mensagem.
- **Calibrar previsões.** Para cada tipo de demanda, compara a média do tempo previsto com a média do tempo real e mostra o desvio, só nas tarefas em que os dois tempos foram anotados.
- **Fim do dia.** Por data local, guarda o que ficou de pé, o que pode esperar e uma linha opcional.

No detalhe de uma tarefa e em Planos, **Baixar .ics** gera um evento de 15 minutos. O motivo vai na descrição e no alarme, e o horário local é convertido para UTC. Importe o arquivo no calendário e confira se ele honra o aviso.

Dividir uma tarefa com IA e reformular um rascunho são opcionais. Sem chave, os passos e o texto se escrevem na mão. Com chave, **Dividir com IA** acrescenta os passos assim que a resposta chega. **Reformular com IA** mostra a sugestão e só troca o rascunho se você aceitar.

## Privacidade

Não há conta, login nem servidor deste projeto. Duas coisas ficam neste navegador, só neste site:

- Os registros (tarefas, energia, notas, blocos de foco, resoluções, atividades, planos, ritual, fim do dia, contextos e rascunho) estão no IndexedDB `apoio-executivo`.
- Aparência, idioma, provedor de IA e chaves de API estão no `localStorage`, na entrada `apoio-preferences`.

Em **Ajustes → Exportar** o app baixa um JSON (`apoio-executivo-AAAA-MM-DD.json`) com os registros e as preferências públicas: aparência, provedor e idioma. As chaves de API não entram nesse arquivo. O JSON não é criptografado e pode conter texto pessoal. Guarde com o mesmo cuidado de um caderno.

**Importar** pede confirmação e substitui todos os registros deste navegador. As chaves de IA que já estavam salvas permanecem. Um arquivo antigo (versão 1), com tarefas, energia, notas e blocos de foco, também entra. As coleções que ele não tinha ficam vazias.

Dá para apagar uma tarefa (com confirmação; os passos vão junto), uma atividade, um plano, uma resolução, um contexto, o rascunho ou o registro de um dia. Uma anotação sai da lista com **Já usei**, mas continua no arquivo exportado. Energia e blocos de foco não têm botão de apagar um registro. Não há um botão para esvaziar o app. Para limpar tudo, apague os dados do site nas configurações do navegador: isso remove o IndexedDB e o `localStorage` desta origem. Exporte antes, se quiser uma cópia. Esquecer a chave de IA é um botão à parte, em Ajustes, e só apaga a chave do provedor escolhido.

A IA é opcional. **Dividir com IA** envia apenas o título da tarefa ou do passo aberto. **Reformular com IA** envia o texto do rascunho. A chamada sai do seu navegador direto para a Groq ou para o Google Gemini, com a chave que você colou. Se a chamada falhar, o que você já escreveu continua na tela.

## Como rodar localmente

Use Node.js 22.13 ou mais recente da série 22, ou Node.js 24 ou mais recente. Nenhuma variável de ambiente é obrigatória.

```bash
npm ci
npm run dev
```

O app sobe em [http://127.0.0.1:43123](http://127.0.0.1:43123).

Para ver o build de produção na máquina, encerre o servidor de desenvolvimento e rode:

```bash
npm run build
npm run preview
```

Testes, lint e build:

```bash
npm test
npm run lint
npm run build
```

Os testes usam Vitest, Testing Library, jsdom e fake-indexeddb. As chamadas aos provedores de IA são simuladas.

Para conferir o modo offline, abra o build com `npm run preview`, aguarde o service worker instalar, desative a rede e recarregue uma rota como `/planos`. Em produção o site precisa de HTTPS, que o GitHub Pages já fornece.

## Como o projeto está organizado

```
src/shell/          moldura, início e rotas
src/modules/        uma pasta por ferramenta
src/i18n/pt-BR.ts   todos os textos da interface
src/lib/            IndexedDB, backup, calendário, sugestões, IA
src/components/     peças de interface
public/             ícones da PWA
```

Cada ferramenta é um item de `src/modules/registry.ts`. O início, a navegação e o roteador leem essa lista. A única rota fora dela é o detalhe de uma tarefa (`/tarefas/:id`), que faz parte de Tarefas.

Para acrescentar uma ferramenta: crie a página em `src/modules/nome/`, coloque as frases em `src/i18n/pt-BR.ts` (o tipo exige todas as chaves) e registre `id`, `path`, ícone e `order`. Itens do dia a dia usam `nav: true`. O restante usa `nav: false` e um grupo: `plan`, `switch`, `reflect` ou `shortcuts`.

A interface está só em português. Outro idioma seria um dicionário novo, com as mesmas chaves, registrado em `src/i18n/index.tsx`. Uma tradução pela metade não compila.

O GitHub Pages publica `main` pelo workflow `.github/workflows/deploy-pages.yml`, com `VITE_BASE_PATH=/executive-flow/`. Sem essa variável, o dev server e um build na raiz continuam em `/`. O build copia `index.html` para `404.html`, para um refresh em uma rota interna não cair em 404. O `vercel.json` faz o mesmo fallback, se alguém publicar a pasta `dist` na Vercel. Este repositório não está ligado a um projeto da Vercel.

As decisões da versão 0.2 estão em [ROADMAP.md](ROADMAP.md).

## Stack

React 19, TypeScript, Vite, Tailwind CSS e componentes Radix. Os dados usam IndexedDB (pela biblioteca `idb`) e `localStorage`. A validação do backup usa Valibot. A PWA usa `vite-plugin-pwa` (Workbox): manifest instalável, ícones e cache dos arquivos do app, inclusive a fonte Inter. Testes com Vitest.

## Status

Versão 0.2, pequena de propósito. Dá para usar no dia a dia, e ainda tem arestas: a interface só existe em português, não há sincronização entre aparelhos, e o lembrete só avisa se o calendário em que você importou o arquivo respeitar o alarme. Não é um tratamento nem um treino de função executiva.

## Feedback

Algo quebrou, ficou confuso ou faltou? Abra uma [issue](https://github.com/maverickmath/executive-flow/issues). Não precisa de formato especial.

## Origem

As ideias vêm de um ensaio de Gladstone Alves, de 2018, sobre ferramentas simples para a função executiva: anotar, espaçar uma resolução, comparar a previsão com o que aconteceu, sugerir o próximo passo. Uma versão anterior, publicada no Replit, reunia Hoje, Tarefas, Energia, Foco e Ajustes. Esta versão, com os dados só no navegador e a coleção maior, foi feita num fim de semana testando o GPT-6.3 Astra no Codex.

## Licença

Apoio executivo — ferramentas no navegador para iniciar, planejar e terminar.
Copyright (C) 2026 Gladstone Alves

Licenciado sob a GNU Affero General Public License, versão 3 ou qualquer versão posterior, à escolha de quem recebe o programa. O texto oficial e completo está em [LICENSE](LICENSE).

Na prática, você pode usar, estudar, modificar e redistribuir. Quem publicar uma versão modificada, inclusive como site ou serviço, precisa disponibilizar o código dessa versão sob a mesma licença.

---

Executive Flow (Apoio executivo) is a free Portuguese web app for adults who have trouble starting, planning, and finishing things. It stores data only in the browser, works offline after the first visit, and can be installed as a PWA. There are no points, streaks, or comparisons with other people. You may use, study, modify, and share it under the GNU Affero General Public License v3 or any later version; a modified version published as a website or service must make its source available under the same license. Copyright (C) 2026 Gladstone Alves. The published app is at https://maverickmath.github.io/executive-flow/ .
