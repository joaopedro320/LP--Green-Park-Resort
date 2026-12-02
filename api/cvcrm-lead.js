// Proxy server-side para o CV CRM (Vercel Serverless Function).
// O navegador NAO pode chamar o CV CRM direto: os headers "email" e "token"
// disparam preflight CORS, que o CV CRM nao libera, e o token ficava exposto
// no HTML. Aqui o envio sai do servidor, sem CORS, com o token fora do front.
//
// Campos seguem a documentacao oficial "Cadastra Leads":
// https://desenvolvedor.cvcrm.com.br/reference/postlead-1
//   origem             -> codigo de 2 letras da lista do CV (GO, FB, IG, BO, TD, RF, SC, MP, SI...)
//   midia              -> nome da midia, ex.: "Tráfego pago - Google Ads" (o CV cria se nao existir)
//   conversao          -> nome da fonte da entrada (formulario)
//   permitir_alteracao -> true: se o lead ja existe (mesmo telefone/e-mail), o CV
//                         registra a nova conversao em vez de dar erro_ao_alterar_lead
//   interacoes         -> anotacao (tipo 'A') com UTMs, gclid/fbclid e URLs
// Sem "origem", o CV preenche sozinho com "Painel Gestor" (retorno do suporte CV).
//
// Configure na Vercel (Settings > Environment Variables):
//   CVCRM_EMAIL, CVCRM_TOKEN, CVCRM_IDEMPREENDIMENTO (opcional), CVCRM_URL (opcional)
// Enquanto nao configurar, usa os valores abaixo (os mesmos que ja estavam no site).

const CVCRM_URL = process.env.CVCRM_URL || 'https://engeforengenharia.cvcrm.com.br/api/cvio/lead';
const CVCRM_EMAIL = process.env.CVCRM_EMAIL || 'login@qh4.com.br';
const CVCRM_TOKEN = process.env.CVCRM_TOKEN || '0d077e4db2e1a5bc1645f8c9778b5d0f9adc0307';
const ID_EMPREENDIMENTO = Number(process.env.CVCRM_IDEMPREENDIMENTO || 3);

function lerBody(req) {
  // sendBeacon chega como text/plain; fetch chega como JSON.
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) {
    try { return JSON.parse(req.body); } catch (e) {}
  }
  return {};
}

// Codigo de origem do CV a partir de um nome de fonte/rede.
function origemPorFonte(f) {
  f = String(f || '').toLowerCase();
  if (/instagram|^ig$/.test(f)) return 'IG';
  if (/facebook|^fb$|meta/.test(f)) return 'FB';
  if (/google|adwords|gads/.test(f)) return 'GO';
  if (/tiktok/.test(f)) return 'TT';
  if (/linkedin/.test(f)) return 'LK';
  if (/twitter|^x$|x\/twitter/.test(f)) return 'TW';
  if (/pinterest/.test(f)) return 'PR';
  if (/whats/.test(f)) return 'WA';
  if (/e-?mail|newsletter/.test(f)) return 'EM';
  return '';
}

// Traduz a classificacao feita no site (lead_canal / lead_fonte) para o codigo de origem do CV.
function mapearOrigem(d) {
  const canal = String(d.lead_canal || '');
  const fonte = String(d.lead_fonte || '');
  const src = String(d.utm_source || '');

  if (canal === 'Tráfego pago') {
    if (/google ads/i.test(fonte)) return 'GO';                       // Google
    if (/meta ads/i.test(fonte)) return origemPorFonte(src) === 'IG' ? 'IG' : 'FB';
    return origemPorFonte(src) || 'MP';                                // Midia Paga
  }
  if (canal === 'Campanha (UTM)') return origemPorFonte(src) || 'OP';  // Outras publicidades
  if (canal === 'Orgânico') return 'BO';                               // Busca Organica
  if (canal === 'Social orgânico') return origemPorFonte(fonte) || 'SC';
  if (canal === 'Social') return 'SC';                                 // Social
  if (canal === 'Referência') return 'RF';                             // Referencia
  if (canal === 'Direto') return 'TD';                                 // Trafego Direto
  return 'SI';                                                         // WebSite
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ sucesso: false, mensagem: 'Use POST' });
  }

  const dados = lerBody(req);
  const txt = (k) => String(dados[k] || '').trim().slice(0, 500);
  const nome = txt('nome');
  const telefone = txt('telefone');
  const email = txt('email');

  if (!nome || !telefone) {
    return res.status(400).json({ sucesso: false, mensagem: 'nome e telefone sao obrigatorios' });
  }

  // Basico + permitir_alteracao: lead que ja existe recebe a nova conversao.
  const payload = {
    idempreendimento: ID_EMPREENDIMENTO,
    nome: nome,
    telefone: telefone,
    permitir_alteracao: true
  };
  // So envia email quando existe (o form do hero nao tem email).
  if (email) payload.email = email;

  const canal = txt('lead_canal'), fonte = txt('lead_fonte');
  const origem = mapearOrigem(dados);
  // Nome da midia no CV (max. 45 caracteres). Ex.: "Tráfego pago - Google Ads".
  const midia = (canal === 'Direto' ? 'Tráfego direto'
    : ([canal, fonte].filter(Boolean).join(' - ') || 'Site Green Park')).slice(0, 45);
  const campanha = txt('utm_campaign');
  const extras = {
    origem: origem,
    midia: midia,
    conversao: ('Site Green Park - ' + (txt('origem') || 'Formulário')).slice(0, 100)
  };
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => {
    if (txt(k)) extras[k] = txt(k);
  });

  const resumo = [
    'Lead da LP Green Park Resort (' + (txt('origem') || 'formulario') + ')',
    'Origem identificada no site: ' + ([canal, fonte].filter(Boolean).join(' - ') || 'nao identificada'),
    txt('tipologia') && 'Tipologia de interesse: ' + txt('tipologia'),
    txt('utm_source') && 'utm_source: ' + txt('utm_source'),
    txt('utm_medium') && 'utm_medium: ' + txt('utm_medium'),
    campanha && 'utm_campaign: ' + campanha,
    txt('utm_content') && 'utm_content: ' + txt('utm_content'),
    txt('utm_term') && 'utm_term: ' + txt('utm_term'),
    txt('gclid') && 'gclid: ' + txt('gclid'),
    txt('fbclid') && 'fbclid: ' + txt('fbclid'),
    txt('referrer') && 'Veio de: ' + txt('referrer'),
    txt('url_entrada') && 'URL de entrada: ' + txt('url_entrada'),
    txt('url_conversao') && 'URL do formulario: ' + txt('url_conversao')
  ].filter(Boolean).join('\n');
  extras.interacoes = [{ tipo: 'A', descricao: resumo }];

  async function enviar(body) {
    const r = await fetch(CVCRM_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'email': CVCRM_EMAIL,
        'token': CVCRM_TOKEN
      },
      body: JSON.stringify(body)
    });
    const texto = await r.text();
    let resposta;
    try { resposta = JSON.parse(texto); } catch (e) { resposta = { bruto: texto }; }
    const ok = r.ok && !(resposta && (resposta.sucesso === false || resposta.sucesso === 'false'));
    return { ok, status: r.status, resposta };
  }

  try {
    let enviado = Object.assign({}, payload, extras);
    let res1 = await enviar(enviado);
    let fallback = false;

    // Se o CV recusar, tenta de novo sem a anotacao (mantendo origem/midia) e,
    // em ultimo caso, so com o basico. O lead nunca se perde.
    if (!res1.ok) {
      console.warn('[CVCRM] recusou o envio completo, tentando sem interacoes. status=%s resposta=%j',
        res1.status, res1.resposta);
      fallback = 'sem_interacoes';
      enviado = Object.assign({}, enviado); delete enviado.interacoes;
      res1 = await enviar(enviado);
    }
    if (!res1.ok) {
      console.warn('[CVCRM] recusou com campos de origem, reenviando so o basico. status=%s resposta=%j',
        res1.status, res1.resposta);
      fallback = 'basico';
      enviado = payload;
      res1 = await enviar(enviado);
    }

    // Aparece em Vercel > Logs: origem do lead, payload enviado e resposta do CV CRM.
    console.log('[CVCRM] form=%s canal=%s fonte=%s origem=%s midia=%s status=%s fallback=%s payload=%j resposta=%j',
      dados.origem || '-', canal || '-', fonte || '-', origem, midia, res1.status, fallback, enviado, res1.resposta);

    return res.status(res1.ok ? 200 : 502).json({ enviado, fallback, status: res1.status, resposta: res1.resposta });
  } catch (err) {
    console.error('[CVCRM] erro de rede', err);
    return res.status(502).json({ enviado: payload, erro: String(err) });
  }
};
