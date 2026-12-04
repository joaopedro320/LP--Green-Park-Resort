Green Park Resort — pacote para Vercel

Como subir:
1. Envie o conteúdo desta pasta para um repositório GitHub ou arraste a pasta/ZIP na Vercel.
2. A raiz do deploy deve conter este index.html e a pasta images/.
3. Não precisa configurar build command: é um site estático.

Alterações feitas:
- Imagens separadas da página em /images.
- Logo Green Park trocada: versão empilhada no hero e versão horizontal no header/footer.
- Marcas d'água grandes da logo PARK removidas dos fundos.
- Cores originais preservadas, sem troca de paleta.


Alteração desta versão: logo preta aplicada apenas no menu/header superior.

Rodada de ajustes (Ajustes_LP__2_.pptx):
- Hero: texto reduzido, badges de lazer removidas.
- Lazer: carrossel com 11 itens na ordem solicitada (5 itens ainda sem foto real: beach tennis, salão de jogos, car wash, mercadinho, bicicletário — aparecem com placeholder "foto em breve").
- Implantação: imagem trocada pela versão completa com rosa dos ventos e legenda numerada (extraída da ficha técnica).
- Removido texto redundante da seção de implantação (já coberto na seção de plantas).
- Card lateral renomeado para "O empreendimento" com textos atualizados.
- Plantas: convertidas de abas para carrossel (setas + dots + swipe + autoplay).
- Financiamento: subtítulos removidos, badges de texto trocados pelas logos reais da Caixa e do Minha Casa Minha Vida.
- Adicionado link do site da Engefor na seção "Quem está por trás".
- Corrigida sobrescrita de CSS que deixava o ícone do WhatsApp laranja (agora verde padrão).
- Rodapé: "Segunda à Sábado" (crase) e horário atualizado para 08h às 18h.

Rodada de correções (2):
- Implantação reconstruída: mapa limpo (render 3D em alta resolução, sem foto de piscina nem título "cozidos") + legenda dos 19 itens remontada em HTML real, no estilo tipográfico do site (não é mais um print do PDF).
- Corrigido o bug do carrossel de plantas: removido um script de "acompanhar o scroll" (de uma rodada de ajustes anterior a esta) que estava incompatível com o carrossel novo e fazia a imagem sumir/deslocar. Carrossel também foi aumentado (mais largura e altura).
- Reduzido o excesso de sombra decorativa (folhas desfocadas) no fundo da seção "Quem está por trás" (Engefor).
- Substituídas as 6 imagens de plantas pelas versões em alta resolução do render 3D.
- Preenchidas as 5 fotos de lazer que faltavam (beach tennis, salão de jogos, car wash, mercadinho, bicicletário) com as imagens reais do render 3D — os placeholders "foto em breve" foram removidos.

Rodada de correções (3):
- Implantação: recorte do mapa refeito com margem generosa — agora mostra a rosa dos ventos e as setas de acesso (pedestres/veículos/torres) completas, sem cortar nada nas bordas.
- Plantas: corrigido o espaço em branco em volta da imagem (bug de min-height conflitando com aspect-ratio, que sobrava "letterbox" cor creme acima/abaixo da planta). Agora a imagem preenche o quadro por completo, sem cortar a planta.
- Plantas: aumentada a proporção da coluna da imagem em relação ao card "O empreendimento" (de 1.35fr para 1.6fr), pra imagem ganhar mais destaque visual.

Rodada de correções (4):
- Corrigido bug crítico: card "O empreendimento" e carrossel de plantas estavam invertidos (imagem pequena à esquerda, card grande à direita) porque o CSS de reordenação (order) mirava um elemento que não era mais filho direto do grid depois da reestruturação em carrossel. Corrigido reordenando o próprio HTML: card de informações agora vem primeiro (esquerda, estreito) e a planta depois (direita, larga) — sem depender de "order".
- Card da planta redesenhado: fundo branco com respiro ao redor da imagem (a imagem não fica mais colada na borda), barra de legenda ocupando a largura total, no estilo da referência enviada.
- Adicionado selo com o nome da planta atual acima do carrossel (ex: "PLANTA — PAV. TIPO GARDEN"), sincronizado via JS conforme o usuário navega.

Rodada de correções (5):
- Adicionado "sticky" no card da planta (só CSS, position:sticky) para ele acompanhar visualmente o card de texto "O empreendimento" enquanto a página rola — já que o texto é mais alto que a imagem, a planta agora fica visível na tela até o texto terminar de rolar, em vez de sumir antes.

Rodada de correções (6):
- Corrigido o motivo do sticky não funcionar: a seção #plantas tinha um "overflow: hidden" no CSS (sobra de uma versão anterior, sem nenhuma decoração usando mais isso). Esse overflow:hidden é uma causa clássica de position:sticky não funcionar em elementos filhos. Removido — agora o card da planta acompanha o scroll de verdade.

========================================================
Rodada de correções (7) — ajuste de tipologia + performance
========================================================

AJUSTE PEDIDO PELA CLIENTE
- Adicionada a opção "2 dorms com garden" no seletor de Tipologia dos DOIS
  formulários (o do hero e o do "Seu momento é agora").
- No formulário final, "Ver as duas opções" virou "Ver todas as opções",
  já que agora são três tipologias.
- ATENÇÃO: o mesmo ajuste precisa ser replicado no site da Engefor
  (WordPress / Turbo Cloud), que não faz parte deste pacote.

OTIMIZAÇÃO DE PESO E VELOCIDADE
Peso do primeiro carregamento: ~9,8 MB  ->  ~529 KB  (95% menor)
Pasta de imagens:              20 MB    ->  3,9 MB
index.html:                    709 KB   ->  160 KB

O que foi feito:
1. As 5 máscaras decorativas de folha estavam embutidas em base64 dentro do
   CSS (565 KB dentro do próprio HTML, baixados antes de qualquer pixel
   aparecer na tela). Foram extraídas para images/decor/*.webp.
2. Causa principal da lentidão: as folhas decorativas (form-final-leaf-left,
   form-final-leaf-right, palm-leaf, palm-leaf-new) somavam 7,9 MB em PNG e
   estavam SEM loading="lazy", ou seja, o navegador baixava tudo isso já no
   carregamento inicial, antes de mostrar a página. Agora estão em WebP
   redimensionado (211 KB as maiores) e com lazy load.
3. Todas as imagens convertidas para WebP, redimensionadas para o tamanho em
   que realmente aparecem na tela. Plantas e mapa de implantação mantidos em
   alta resolução (o lightbox continua nítido).
4. Todas as <img> agora têm width/height reais (evita o layout "pulando"
   enquanto carrega, que conta como CLS no PageSpeed), loading="lazy" e
   decoding="async".
5. Adicionado preconnect/dns-prefetch para googletagmanager e connect.facebook.net
   e preload da imagem de fundo do hero.
6. Vídeos agora com preload="none" nos dois (antes o decorado estava em
   "metadata" e já puxava dados sem o usuário pedir). Os arquivos em si foram
   mantidos: já estão bem compactados e com faststart, e por serem preload="none"
   não pesam no carregamento da página.
7. Removidos 90 arquivos de imagem que não eram usados em lugar nenhum
   (duplicatas em images/condicoes/, images/plantas/, images/decorative/, etc.)
   e o arquivo park-residence-index.html (4,4 MB, versão antiga).
8. Criada images/fachada.jpg (1200x630). A og:image e a twitter:image
   apontavam para esse arquivo, mas ele não existia no pacote — ou seja, o
   link compartilhado no WhatsApp/Facebook saía sem imagem de preview.

PENDÊNCIA IMPORTANTE (fora do meu alcance neste pacote)
- O CSS carrega a fonte Nexa de fonts/Nexa-*.otf, mas a pasta fonts/ não veio
  no ZIP. São 5 requisições que dão 404. Se a pasta existir no servidor, é só
  ignorar. Se não existir, a página está renderizando na fonte padrão do
  sistema, não na Nexa. Vale conferir no deploy.
- Sugestão: converter as fontes de .otf para .woff2 (costuma ficar 60-70%
  menor e é o formato que os navegadores realmente preferem).

========================================================
Rodada de correções (8) — reversão das plantas + mobile
========================================================

PLANTAS — REVERTIDO
Na rodada 7 eu tinha adicionado width/height/decoding nas <img> das plantas
junto com todas as outras imagens. Isso brigou com o "aspect-ratio: 16/9" que
já existia no CSS de .pt-panel img e desalinhou o carrossel.
As 6 <img> das plantas voltaram a ter EXATAMENTE os atributos originais
(só o src mudou de .jpg para .webp). Comparei o carrossel renderizado antes e
depois, em 390px e em 1280px: está idêntico ao original.

MOBILE — BOTÃO FORA DO LUGAR (corrigido)
Causa: a classe .btn tem "white-space: nowrap" com letter-spacing de .14em.
Rótulos longos ficavam mais largos que a própria tela e vazavam para fora do
container. Os casos encontrados:

  "VISITE O DECORADO E CONHEÇA A MAQUETE"  -> 407px de largura numa tela de
      360px. Sobrava para fora dos dois lados e o texto ficava cortado.
  "FALAR SOBRE A OBRA NO WHATSAPP"         -> passava da borda direita.
  "GARANTIR CONDIÇÕES DE LANÇAMENTO"       -> texto estourava o próprio botão
      no formulário do hero.

Correção: bloco novo de CSS no fim da folha de estilo, só em @media.
Abaixo de 900px os .btn passam a quebrar linha, ficam centralizados e
respeitam max-width:100%. Abaixo de 480px a fonte, o padding e o
letter-spacing diminuem um pouco e os CTAs dos formulários ocupam a largura
útil. Desktop não foi tocado (as regras são todas max-width).

Testado em 320, 360, 375, 390, 414, 430 e 768px: nenhum elemento passa da
borda e não há mais rolagem lateral em nenhuma dessas larguras.

========================================================
Rodada de correções (9) — relatório LIA & IVO (nota 67)
========================================================
- Travessões: removidos todos do index (texto, alt, title, meta, JSON-LD e comentários).
- robots.txt, sitemap.xml e site.webmanifest criados na raiz.
- obrigado.html (noindex) e 404.html criados com o visual da LP.
  Fluxo do formulário: salva o lead (Sheets via sendBeacon + CVCRM com keepalive)
  -> /obrigado.html?origem=hero|final -> WhatsApp em 4s.
- Corrigido bug: o formulário final usava a variável "email" sem declarar, o que
  derrubava o envio para o CVCRM desse formulário.
- assets/js/tracking.js: whatsapp_click, form_start, generate_lead, thank_you_view.
- Slots [QH4 SLOT 1 a 8] em index, obrigado e 404.
- Rodapé "Desenvolvido por QH4 Growth" (link do Instagram: CONFERIR o @ correto).
- Title, meta description, og/twitter e H1 com nicho + cidade.
- Canonical/og:url/JSON-LD agora apontam para https://www.greenparkresort.com.br/
  (antes apontavam para parkresidence.com.br).
- Imagens recomprimidas (lazer 1200px, plantas 1600px, folhas 720px): ~3,2 MB -> ~2,3 MB.
  Favicons redimensionados para o tamanho real (eram 350x350).
- width/height reais em todas as <img>, inclusive plantas (com .pt-panel img{height:auto}
  para não repetir o problema da rodada 8).
- Removidos os 5 @font-face da Nexa: a pasta fonts/ não existe e eram 5 requisições 404.

========================================================
Rodada de correções (10): relatório LIA & IVO (nota 89)
========================================================
- Peso: imagens recodificadas a partir dos originais .jpg/.png (lazer 1200px q62,
  plantas e implantação 1400px, folhas decorativas 540px). Removidas 5 <img> que
  estavam escondidas por CSS (marcas d'água e folhas com display:none) mas eram baixadas.
- dataLayer: pushes literais window.dataLayer.push({ event: '...' }); código inline
  no index (SLOT 6) e thank_you_view inline no SLOT 8 do obrigado.html.
- Alts de logos com cidade; lightboxes com src real (mesmo arquivo da 1ª imagem, já em cache).
- Requisições: removidos dns-prefetch duplicados e o tracking.js externo do index.

========================================================
Rodada de correções (11): lead no CV CRM + frase do WhatsApp
========================================================
- CV CRM: o site chamava https://engeforengenharia.cvcrm.com.br/api/cvio/lead
  DIRETO do navegador, com os headers "email" e "token". Headers customizados
  disparam preflight CORS; sem liberação do lado do CV CRM o navegador bloqueia
  a requisição (o lead não chega) e o token ficava exposto no HTML público.
- Novo proxy server-side: api/cvcrm-lead.js (Vercel Function). O front envia
  para /api/cvcrm-lead (mesma origem, sem CORS) via sendBeacon/keepalive, e o
  servidor repassa ao CV CRM. Payload e resposta do CV CRM ficam em Vercel > Logs.
- Envio movido para dentro dos handlers de submit já validados (antes disparava
  mesmo com nome/telefone vazios). E-mail vazio não é mais enviado.
- Variáveis na Vercel (recomendado): CVCRM_EMAIL, CVCRM_TOKEN,
  CVCRM_IDEMPREENDIMENTO. Sem elas, usa os valores antigos como fallback.
  Como o token já esteve público no HTML, vale gerar um novo no CV CRM.
- WhatsApp pós-formulário: "Olá! Vi o anúncio do Green Park Resort e tenho
  interesse em saber mais." (obrigado.html e waMsg do index).

========================================================
Rodada de correções (12): identificação da origem do lead
========================================================
- Script de atribuição no início do <body> (SLOT 5): lê utm_source, utm_medium,
  utm_campaign, utm_content, utm_term, gclid/gbraid/wbraid, fbclid, o referrer e a
  URL completa de entrada, e classifica o canal:
    Tráfego pago   -> Google Ads (gclid ou utm google + cpc), Meta Ads (utm
                      facebook/instagram/ig/fb + mídia paga) ou outra fonte paga
    Campanha (UTM) -> tem UTM mas a mídia não é paga (ex.: link da bio, e-mail)
    Orgânico       -> veio da busca (Google, Bing, Yahoo, DuckDuckGo) sem UTM
    Social orgânico-> veio de Instagram, Facebook, YouTube, TikTok, LinkedIn etc.
    Referência     -> veio de outro site (mostra o domínio)
    Direto         -> sem UTM e sem referrer
- Guarda por 30 dias o último toque não direto (localStorage): quem entrou por
  anúncio e voltou depois digitando a URL continua atribuído ao anúncio.
- Div oculta <div class="lead-origem"> dentro dos dois formulários, com os campos
  lead_canal, lead_fonte, utm_*, gclid, fbclid, referrer, url_entrada, url_conversao.
- Os campos vão para: planilha (novas colunas, ver abaixo), CV CRM (via proxy) e
  dataLayer (generate_lead com lead_canal, lead_fonte, utm_source/medium/campaign).
- CV CRM: o proxy envia midia ("Canal - Fonte"), conversao, utm_* e observacoes
  (resumo legível com campanha, anúncio, tipologia e URLs). Se o CV CRM recusar
  algum desses campos, o lead é reenviado só com nome/telefone/e-mail (não se
  perde) e o log da Vercel mostra "recusou com campos de origem".
- PLANILHA: o Apps Script recebe os novos parâmetros (lead_canal, lead_fonte,
  utm_source, utm_medium, utm_campaign, utm_content, utm_term, gclid, fbclid,
  referrer, url_entrada, url_conversao). Se o script grava por nome de coluna,
  basta criar essas colunas no cabeçalho; se grava em ordem fixa, precisa
  ajustar o appendRow do script.

========================================================
Rodada de correções (13): campo "origem" do CV CRM (retorno do suporte CV)
========================================================
Problema: no teste com UTM (lead 46862) a mídia chegou certa, mas o campo
"origem" não era enviado e o CV preencheu sozinho com "Painel Gestor".
Documentação: https://desenvolvedor.cvcrm.com.br/reference/postlead-1

- api/cvcrm-lead.js agora envia "origem" com a sigla da lista do CV:
    Tráfego pago Google Ads ............ GO (Google)
    Tráfego pago Meta Ads .............. FB (Facebook) ou IG (Instagram)
    Tráfego pago outra fonte ........... MP (Mídia Paga)
    Campanha (UTM) ..................... sigla da rede (IG, FB, GO, EM, TT, LK...) ou OP
    Orgânico (busca) ................... BO (Busca Orgânica)
    Social orgânico .................... sigla da rede ou SC (Social)
    Referência (outro site) ............ RF (Referência)
    Direto ............................. TD (Tráfego Direto)
    Sem classificação .................. SI (WebSite)
- "midia" e "conversao" mantidos no formato que o suporte confirmou como certo
  (ex.: "Tráfego pago - Google Ads" / "Site Green Park - Formulário Hero").
  Acesso direto agora vai como "Tráfego direto" (limite de 45 caracteres).
- permitir_alteracao: true. Sem ele, lead com telefone/e-mail já cadastrado
  dava "erro_ao_alterar_lead". Com ele, o CV registra a nova conversão no lead
  existente (a origem do lead nunca muda; vira a origem da conversão).
- interacoes: anotação (tipo "A") no lead com tipologia, UTMs, gclid/fbclid e
  URLs, já que a API não tem campos próprios de UTM.
- Se o CV recusar o envio: tenta de novo sem a anotação (mantendo origem e
  mídia) e, por último, só com o básico. O lead nunca se perde.
- idempreendimento enviado como número (o tipo da documentação).

AUTOMAÇÃO — "ENTRADA EM ATÉ Nx"
- O número de parcelas da entrada (faixa abaixo do hero e bloco de condições)
  cai 1 automaticamente no ÚLTIMO DIA de cada mês, à meia-noite (Brasília).
  Base: 62x em dez/2026 -> 61x em 31/12/2026 -> 60x em 31/01/2027 ->
  59x em 28/02/2027 -> 58x em 31/03/2027... (fevereiro bissexto: dia 29).
- O cálculo roda no navegador (script logo após a faixa #strip no index.html),
  então não precisa de deploy nem de ajuste manual todo mês.
- Para mudar, edite só o CONFIG no script:
  base/anoBase/mesBase = ponto de partida (vale até o último dia desse mês); minimo = piso (nunca desce abaixo);
  fixo = número para congelar o valor manualmente (null = automático).
- Os elementos atualizados têm o atributo data-entrada-parcelas.
