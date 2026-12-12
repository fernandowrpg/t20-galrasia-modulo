# Changelog

## 1.5.1

- **Mapa de Lysianassa alinhado**: ao criar ou recriar a cena, a névoa de cada local, a cartela com o nome da cidade e os pins ficavam deslocados para cima e para a esquerda, e o mapa aparecia por trás. Agora eles levam em conta a margem da cena e cobrem o mapa certinho.

## 1.5.0

- **Painel do Campo de Energia Positiva**, a regra sempre ativa em Galrasia (Atlas de Arton, p. 352), na vigília junto da Expedição e das Ameaças. Ele arrasta, minimiza num ícone de broto e pode ser preso num canto. Começa minimizado.
- Cada regra é uma seção que mostra só o título e o resumo (descanso +1 PV e +1 PM por nível, cura mágica ×2, +5 em Fortitude contra doenças e venenos, energia negativa com Misticismo CD 20 + PM, mortos-vivos); um clique abre o texto completo. O botão de setas duplas fecha todas. As seções abertas ficam salvas por usuário.
- **Noite de descanso**: tabela com quanto cada personagem conectado recupera de PV e PM em condições ruins, normais, confortáveis e luxuosas, já com o bônus da ilha.
- O mestre tem um botão de olho que abre o painel na tela de todos os jogadores conectados. Cada usuário pode desligar o painel em *Configurações → Galrasia*. Macro *Galrasia: Campo de Energia Positiva* e API `api.campoEnergia()` para abri-lo.

## 1.4.0

- **A Expedição mostra só os personagens de quem está conectado.** Quando um jogador entra ou sai, o personagem aparece ou some do painel na hora. Vale o jogador que tem o personagem atribuído; se ninguém tiver, qualquer dono dele conectado. Se nenhum jogador estiver conectado, o painel não aparece.
- **O mestre pode fixar personagens na Expedição** (para quem não consegue abrir o Foundry): botão com o ícone de pessoa no topo do painel, visível só para o mestre. Ele abre a lista de todos os personagens, com quem está conectado ou não; os marcados aparecem mesmo com o jogador fora. Um alfinete ao lado do nome do jogador indica que ele está desconectado.

## 1.3.0

- **Painel da Expedição mais compacto, para caber o grupo todo**: PV e PM ficam lado a lado na mesma linha, com os números dentro das barras; a Defesa virou um selo no canto do retrato e as condições passaram para a linha do nome. Cada personagem ocupa cerca de 40% menos altura; um grupo de 8 cabe inteiro sem rolar.

## 1.2.0

- **Mapa de Lysianassa: cada local é uma região própria.** Os 26 locais podem ser revelados um a um; os 12 distritos viram grupos. No painel de revelação, a caixa do distrito marca ou desmarca todos os locais dele de uma vez.
- **O nome da cidade fica sempre visível**: a cartela *Lysianassa* é desenhada por cima da névoa.
- Cenas criadas em versões anteriores (uma região por distrito) são detectadas: ao criar a cena ou abrir o painel de revelação, o módulo oferece recriar a cena e o diário no formato novo. Pelo console: `game.modules.get("t20-galrasia-modulo").api.lysianassa.recriarCena()`.

## 1.1.2

- Pintura rupestre da tela de entrada: as mãos estampadas tinham seis dedos (uma curva na lateral da palma parecia mais um dedo). Agora cada mão tem quatro dedos e o polegar. Se você já aplicou a imagem no mundo, não precisa mudar nada no Setup: o caminho é o mesmo, basta atualizar o módulo.

## 1.1.1

- Janela *Tela de entrada*: o conteúdo agora rola dentro da janela, com barra de rolagem âmbar. Antes ele era cortado embaixo e o botão *Copiar o HTML da descrição* e o passo a passo ficavam inalcançáveis, mesmo com a janela maximizada.
- O caminho da imagem encolhe com reticências em vez de empurrar o botão *Copiar caminho* para fora da janela; a prévia da imagem ficou mais baixa.

## 1.1.0

- **Tema Galrasia para o Foundry**, a selva à noite: cabeçalho das janelas em copa esmeralda com faixa de âmbar e título em Cinzel; corpo das janelas, barra lateral, menus e dicas em folhagem escura; mensagens do chat em cartões de folha com marca âmbar (sussurros em esmeralda, críticos em verde e falhas em brasa); botões dos controles de cena, da barra lateral e da barra de macros em verde, com âmbar quando ativos.
- Nova configuração *Tema Galrasia*, por navegador: Foundry inteiro (padrão), só as janelas do módulo ou desligado. Fichas que usam o tema claro do Foundry ganham só a moldura e o cabeçalho, para não ficarem ilegíveis.

## 1.0.0

- **Vigília de Galrasia**: painéis flutuantes de personagens (Expedição) e ameaças no tema de Galrasia, iguais aos do Academia Arcana: arrastar, recolher, clique duplo para voltar à posição padrão e minimizar num ícone redondo que pode ser preso num canto da tela.
- Painel da Expedição: retrato, jogador, PV, PM, Defesa e condições de cada personagem; perícias treinadas sob demanda; destaque do personagem da vez em combate; clique no nome centraliza no token.
- Painel de ameaças: iniciativa, ND, Defesa, condições, de quem é a vez e quem caiu, com rodapé de ameaças de pé e PV total. O ícone minimizado mostra quantas estão de pé. O mestre define o que os jogadores veem (nada, estado aproximado ou valores).
- **Tela de entrada**: pintura rupestre de Galrasia como imagem de fundo e descrição do mundo com os lembretes da ilha, com uma janela nas configurações para copiar os dois e o passo a passo.
- **Mapa de Lysianassa**: cena com 12 regiões reveláveis e 26 locais em pins coloridos, diário de locais e painel de revelação nas ferramentas de Notas (vindo do vault da campanha).
