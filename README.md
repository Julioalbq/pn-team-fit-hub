# PN CLUB

inicia a criaçao do projeto: aplicativo de academia PN TEAM com hub de comunicação integrado para alunos, personal e nutricionista.

# Locked

## Identidade Visual e Branding
- Nome do aplicativo: PN TEAM
- Tema: Dark mode mandatório com fundo preto e grafite profundo (#0B0B10, #13111C, #181524), acentos e botões em roxo profundo (#6B21A8, #6D28D9, #5B21B6), texto de alto contraste (#FFFFFF e #94A3B8) e bordas sutis (#2E1065 / #3B0764).
- Logo Oficial: Utilizar estritamente o arquivo vetorial anexado PN_APP.svg. A logo do urso deve manter as coordenadas vetoriais exatas (traço contínuo de contorno roxo #6B21A8, olhos circulares, contorno de focinho e nariz preenchido), sem qualquer alteração de proporção ou simplificação angular/poligonal. A logo deve ficar solta diretamente sobre o fundo, sem moldura, caixa ou quadrado ao redor.
- Tipografia: Moderna e clean, cabeçalho e saudação menores e elegantes ("Bem-vindo, Júlio!"), visual sóbrio e profissional sem títulos redundantes como "Home do Aluno".

## Regras de Design e Especificações Fixadas (Palavras do Usuário)
- "nome do app PN TEAM"
- "Definir a paleta em preto e roxo"
- "deixar o roxo mais escuro a logo do app e um urso"
- "usar isso como logo" (arquivo PN_APP.svg)
- "ficou muito estranho deixo um pouco maior e tira esse quadrado envolta da logo"
- "porra deixa isso igual a foto ta a porra de um urso pentagonal no app"
- "trocar esse e ai por Bem vindo,"
- "acho que da pra diminuir essa letra do topo deixar mais clean e profissional"
- "ajustar o home do aluno tambem" (sem cabeçalho redundante de título na home)
- "puta que pariu deixa essa porra como eu mandei para de alterar esse caralho claudinho" (logo 100% idêntica às coordenadas vetoriais do arquivo original PN_APP.svg).

## Telas Desenhadas e Navegação
1. Mobile - Home do Aluno (aluno-home-electric):
   - Barra de topo limpa com a logo PN_APP.svg, saudação discreta "Bem-vindo, Júlio!", ícone de notificações e QR code da catraca.
   - Card do Treino do Dia com progresso de séries e botão "Iniciar Treino".
   - Card da Próxima Refeição com macros (proteína, carbo, gordura) e foto do prato.
   - Resumo de Hidratação com adição rápida de água (+250ml).
   - Acesso rápido aos chats com Personal e Nutricionista.
   - Barra de navegação inferior com 5 abas: Início, Treino, Dieta, Chat, Perfil.
2. Mobile - Treino Ativo (aluno-treino-ativo):
   - Execução série a série de cada exercício (séries, repetições, peso/carga).
   - Timer regressivo de descanso entre séries com alertas sonoros/visuais.
   - Botão prioritário "Reportar Dor", que vincula o feedback instantaneamente ao exercício e carga atuais.
3. Mobile - Plano Alimentar e Diário (aluno-plano-alimentar):
   - Visualização das refeições diárias e metas de calorias/macronutrientes.
   - Upload/registro de foto da refeição para validação da nutricionista.
   - Marcador e registro de ingestão hídrica.
4. Mobile - Hub de Comunicação (aluno-hub-comunicacao):
   - Abas de canais dedicados: Personal Trainer, Nutricionista e Trio (Equipe Completa).
   - Mensagens contextuais com tag do exercício/carga no reporte de dor e foto da refeição com horário/meta calórica.
   - Atalhos para gravar vídeo de execução e relatar desconforto.
5. Desktop / Web - Painel do Personal e Nutricionista (staff-dashboard-coach):
   - Sidebar com a logo PN_APP.svg e navegação: Visão Geral, Alertas Críticos, Alunos, Treinos, Dietas, Retenção.
   - Cards de métricas: Alertas de dor ativos, Refeições para validar, Alunos em risco de evasão (ausência > 72h sem catraca), Alunos treinando agora.
   - Fila de triagem prioritária com ações de 1 clique (ajustar carga/exercício, aprovar refeição, chamar aluno no chat).
   - Tabela de alunos com status de frequência e progresso.

## Gatilhos de Automação
- Gatilho 1: Reporte de dor no exercício abre chamado prioritário com contexto automático (exercício, carga, série) com notificação direta ao Personal.
- Gatilho 2: Foto de prato enviada cai na fila de validação da Nutricionista com horário e percentual de macros atingido.
- Gatilho 3: Ausência por 3 dias (sem check-in na catraca física ou app) gera alerta conjunto de evasão para Personal e Nutricionista agirem.

# Open

- Sistema de autenticação e alternância rápida de perfil (Aluno, Personal, Nutricionista) no topo ou rodapé para demonstração e uso imediato.
- Persistência e modelagem em banco de dados Lovable Cloud (Supabase): alunos, profissionais, treinos, exercícios, séries executadas, alertas de dor, planos nutricionais, refeições registradas com validação da nutri, registros de catraca e mensagens em tempo real.
- Interação completa do chat (mensagens de texto, envio de imagens de refeição e cards de contexto de dor).
- Estados de loading, estados vazios e transições polidas entre telas.
- Responsividade fluida entre dispositivos móveis e desktop.

build a real working app, not a clickable prototype; the screen and kit files show layout, content and look (a wireframe's, structure only) and are never code to copy. The screens are the moments the user designed, not the whole product. Before building, walk through each flow as its user would and design what the pictures leave out, as a product designer would for this product: the steps a flow needs to finish and how the app responds to what the user does, including the moments its users will actually run into, like waiting on something or finding nothing yet. Add nothing a user of this product would never meet, and keep an app the user wants simple, simple. Never leave a step the product's core flows need as "coming soon", unless the brief says the user chose to. Where such a step needs an outside service, build every part up to it and say in your reply what's left to connect. Fill product gaps only, never a look the design set: an added step reuses the UI kit's tokens, chrome and parts and the nearest designed screen's layout, with no new visual direction. Look at every screen's picture before writing code; design.md says which picture or sheet holds each screen. Open the UI kit's shells and parts HTML for the header, tab bar, composer and components, not only its tokens. Use each finished screen's copy exactly as design.md lists it; never invent copy for one. A wireframe under design.md's Wireframes gives structure only: build it in the design's look, as design.md says. The screens' photos are placeholders for the mockups only: replace every photo design.md lists with the user's own upload for it, else as design.md says (a photo without people re-composed with imagegen--edit_image from it as a reference, a photo of people generated from its brief and never from the photo), and ship no set photo or its URL. For a design that came with no design.md, every photo on assets.lovable.dev or images.unsplash.com is a set photo: replace it with the user's own upload for it, else a new image generated for its slot, any person in it one who doesn't exist, never from the photo or a picture showing it. Build and check each screen at the canvas it was drawn at: phone 393×764, tablet landscape 1133×744, tablet portrait 744×1133, desktop 1280×832. After building, screenshot the app at those sizes and states, compare each finished screen with its picture, and fix every visual difference you didn't choose; check a wireframe's screen against its structure, never its grey look. End your reply with "Changed from the mockups": each deliberate change and why, and "Added beyond the mockups": each step, state or interaction you built that no screen shows.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://pn-team-fit-hub.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/31cf26b3-ec0f-4352-b1e5-5ad2f8ffa691).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
