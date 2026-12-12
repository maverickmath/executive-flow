# Ferramentas da versão 0.2

Os 14 itens estão implementados. A lista mantém as prioridades originais e as referências que motivaram cada escolha. O [README](README.md) reúne os caminhos, as regras de persistência e as instruções para testar.

## 1. Repetição espaçada de resoluções

- Prioridade: alta
- **Entregue.** Em `/resolucoes`, uma carta por vez convida a lembrar o motivo. Revelar e lembrar avança pelos intervalos de 1, 3, 7, 14 e 30 dias, repetindo 30 depois disso. Rever amanhã retoma o primeiro intervalo. A data parte da revisão efetiva.

No ensaio, o uso que mais interessa no efeito do espaçamento “é seu uso para apoiar a formação de hábitos e a memorização de resoluções”. A dificuldade que ele marca não é o alarme: “existe uma diferença importante entre reconhecer por um instante a necessidade de executar uma determinada ação […] e lembrar ativamente do motivo pelo qual a regra foi criada.” A ferramenta guarda a regra e o motivo, e devolve os dois no espaçamento, não só um sino.

## 2. Calibrar as próprias previsões

- Prioridade: alta
- **Entregue.** Em `/previsoes`, entram os pares completos de `estimateMinutes` e `actualMinutes`. Cada demanda tem duas barras na mesma escala e a diferença média em minutos.

O mesmo ensaio: previsões formais, comparação com o realizado e “acumular o registro de seu desempenho ao longo do tempo, garantindo a repetição de um ciclo de aprendizado sobre a natureza das tarefas e de suas próprias limitações.” Ele separa isso dos sites de previsão pública, “voltados para previsões públicas”, e recomenda o registro pessoal. O texto também lembra a falácia do planejamento e a citação de Gwern: a previsão continua ruim enquanto a pessoa não conta com o próprio atraso.

## 3. Atividades regulares e o próximo passo

- Prioridade: alta
- **Entregue.** Em `/atividades`, a primeira sugestão cabe no dia do cadastro. Cada registro guarda o passo feito e desloca a próxima data pelo ritmo escolhido. Apenas atrasos marcados como importantes recebem lembrete. Hoje também mostra uma possibilidade, se houver energia.

O ensaio descreve um app pequeno para tarefas em base regular: “Basta registrar uma atividade e uma base de regularidade (por exemplo, ‘quero estudar um capítulo a cada 3 dias’) e lembrar de registrar os passos executados. O app irá atualizar seus planos […] vai sugerir qual tarefa deve ser executada no momento e em qual passo […], assim como usar alertas […] para te avisar dos atrasos mais importantes.”

## 4. Uma coisa agora

- Prioridade: alta
- **Entregue.** Em `/agora`, a duração filtra as tarefas antes da regra de energia. Aparece uma única sugestão com o primeiro passo disponível. Sem estimativa, a tarefa continua acessível em Tarefas.

Na nota “AI e função executiva: 1”, entre os apps de baixa carga, aparece “um ‘planejador leve’ que sugere a próxima tarefa com base no tempo disponível” e, na customização, “sequenciamento rígido (uma tarefa por vez, sem distrações)” e “baixa carga cognitiva (pouco texto […])”.

## 5. Modo de poucas colheres

- Prioridade: alta
- **Entregue.** Em `/`, 1 ou 2 colheres recolhem a coleção, inclusive o cartão de contexto e os avisos. Outras ferramentas permite abri-la e recolhê-la de novo.

A mesma nota imagina o diálogo: a pessoa diz que dormiu mal e está distraída, e a resposta é reduzir o número de tarefas. O ensaio põe na mesma família a dificuldade de “ter uma noção funcional do nível de esforço necessário”. Hoje a energia baixa é um aviso. O modo curto tira a decisão da grade de cartões.

## 6. Planos gatilho-ação

- Prioridade: média
- **Entregue.** Em `/planos`, o par quando/então e seu motivo podem gerar uma carta independente ou um arquivo de calendário.

“Mais sobre disfunção executiva” abre os hábitos com “trigger-action planning” e o texto do LessWrong que a nota anexa: um plano em que o gatilho é visível e a ação é a que a pessoa sempre quer naquele caso. O ensaio trata do mesmo problema quando fala em carregar na memória de trabalho “regras sobre como agir em contextos específicos”.

## 7. Ritual de troca de contexto

- Prioridade: média
- **Entregue.** Em `/troca`, a pessoa adapta dois ou três passos, percorre um por vez e pode entrar em um foco de cinco minutos. Um bloco ativo é preservado.

O ensaio cita a Wikipedia: “Impairments in set shifting ability are a notable feature of executive dysfunction; set shifting is the cognitive ability to dynamically change focus between points of fixation”. No mesmo texto, a inércia vem de “décadas de execução impensada e automática”. O ritual é um apoio externo para a troca, não um treino de flexibilidade.

## 8. Limite para analisar

- Prioridade: média
- **Entregue.** Em `/foco`, o limite começa em dez minutos e pode ser alterado. A pergunta e o valor de obter mais informação acompanham o bloco. Ao encerrar, dá para escolher ou guardar a pergunta em Anotar.

Na nota “Mais sobre”, ao comentar o excesso de fatos irrelevantes: “algo como analysis paralysis, impõe limite de tempo pra analisar qualquer questão; mas precisa de um pouco mais de nuance/método: há decisões mais importantes que as outras, com VoI maior”.

## 9. Instrução recebida

- Prioridade: média
- **Entregue.** Em `/anotar`, os campos de autoria e combinado são opcionais e ficam recolhidos até serem úteis.

Ainda em “Mais sobre”: “forgets instructions (precisa anotar, mesmo as simples)”. A anotação atual guarda o texto. Falta o mínimo de contexto para a instrução ainda fazer sentido uma hora depois.

## 10. Uma pergunta no fim do dia

- Prioridade: média
- **Entregue.** Em `/fim-do-dia`, duas respostas curtas e um complemento opcional formam um registro por data local. O histórico mostra apenas os dias anotados.

“Mais sobre” junta “journaling, plan everything, strategic planning (complete cycle), performance evaluation systems […] being explicit about everything”, “having a sense of purpose” e “being ok with vagueness, uncertainty”. O ensaio define planejamento como processo que inclui “monitoramento do desempenho, reavaliação e atualização”. Uma pergunta só (“o que ficou de pé, e o que pode esperar”) é o ciclo curto, sem virar diário infinito.

## 11. Lembrete com o motivo, em arquivo de calendário

- Prioridade: média
- **Entregue.** No detalhe da tarefa e em Planos, um arquivo RFC 5545 leva título, motivo e alarme ao calendário. A data local é convertida em UTC e as linhas são dobradas por octetos UTF-8.

A nota de IA explica o limite de um chat que não dispara alarme e aponta o arquivo `.ics` importado no calendário. O ensaio já tinha separado o alarme do motivo da regra. O arquivo leva os dois para o lugar que já avisa a pessoa.

## 12. Rascunho de mensagem

- Prioridade: baixa
- **Entregue.** Em `/rascunho`, há modelos para pedir, recusar, avisar atraso e alinhar prazo. A pessoa edita, guarda ou copia. A reformulação opcional aguarda aceite.

“AI e função executiva: 1” lista “suporte na comunicação”: ajudar a “elaborar mensagens, e-mails e até mesmo praticar conversas”. Fica atrás das ferramentas de iniciar e estimar, que o ensaio trata como o núcleo.

## 13. Cartão de contexto

- Prioridade: baixa
- **Entregue.** Em `/contextos`, a pessoa escolhe um cartão por vez para o início e pode ocultá-lo sem apagá-lo.

“Mais sobre” cola o texto de Alexey Guzey: “Identity is what causes us to behave consistently accross space and time. […] New contexts present us with environments where the identity is highly malleable”. O comentário do Gladstone logo abaixo é que o problema dele é o oposto, e mesmo assim anota a ideia de “brincar um pouco com possibilidades”. O cartão é local e reversível: vale neste lugar, não como rótulo.

## 14. Descomprimir um plano, um nó de cada vez

- Prioridade: baixa
- **Entregue.** Em `/tarefas/:id`, a raiz reúne os passos antigos. Cada passo permite entrar em um nível, acrescentar filhos manualmente ou com IA e voltar. A conclusão de cada passo é independente.

O ensaio trata planejamento como “uma sequência de ações, sua execução, monitoramento, reavaliação e atualização”, e nota que “mesmo uma pequena variação em uma tarefa rotineira pode conduzir a erros graves de avaliação” quando o esforço está comprimido demais. A nota de IA dá o exemplo extremo de granularidade: “me ajude a tomar banho” virando passos como ligar a água. A ferramenta deixa a pessoa abrir um nível, não o plano todo.

## Fora desta lista de propósito

Treino de memória de trabalho (a nota cita dual n-back e logo diz que não aumenta g), testes formais de função executiva, e qualquer placar comparando pessoas. O ensaio e as notas voltam o tempo todo a apoios externos simples — anotar, espaçar, prever, sugerir o próximo passo — e não a um programa de correção.
