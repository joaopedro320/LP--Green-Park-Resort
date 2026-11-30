// Proxy server-side para o CV CRM (Vercel Serverless Function).
// O navegador NAO pode chamar o CV CRM direto: os headers "email" e "token"
// disparam preflight CORS, que o CV CRM nao libera, e o token ficava exposto
// no HTML. Aqui o envio sai do servidor, sem CORS, com o token fora do front.
//
// Configure na Vercel (Settings > Environment Variables):
//   CVCRM_EMAIL, CVCRM_TOKEN, CVCRM_IDEMPREENDIMENTO (opcional)
// Enquanto nao configurar, usa os valores abaixo (os mesmos que ja estavam no site).

const CVCRM_URL = 'https://engeforengenharia.cvcrm.com.br/api/cvio/lead';
const CVCRM_EMAIL = process.env.CVCRM_EMAIL || 'login@qh4.com.br';
const CVCRM_TOKEN = process.env.CVCRM_TOKEN || '0d077e4db2e1a5bc1645f8c9778b5d0f9adc0307';
const ID_EMPREENDIMENTO = process.env.CVCRM_IDEMPREENDIMENTO || '3';

function lerBody(req) {
  // sendBeacon chega como text/plain; fetch chega como JSON.
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body) {
    try { return JSON.parse(req.body); } catch (e) {}
  }
  return {};
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ sucesso: false, mensagem: 'Use POST' });
  }

  const dados = lerBody(req);
  const nome = String(dados.nome || '').trim();
  const telefone = String(dados.telefone || '').trim();
  const email = String(dados.email || '').trim();

  if (!nome || !telefone) {
    return res.status(400).json({ sucesso: false, mensagem: 'nome e telefone sao obrigatorios' });
  }

  const payload = {
    idempreendimento: ID_EMPREENDIMENTO,
    nome: nome,
    telefone: telefone
  };
  // So envia email quando existe (o form do hero nao tem email; string vazia pode ser rejeitada).
  if (email) payload.email = email;

  // Origem do lead (atribuicao). Vai junto para o CV CRM; se o CV CRM recusar
  // algum desses campos, o lead e reenviado so com o basico (nunca se perde).
  const txt = (k) => String(dados[k] || '').trim().slice(0, 500);
  const canal = txt('lead_canal'), fonte = txt('lead_fonte');
  const origem = {};
  if (fonte || canal) origem.midia = [canal, fonte].filter(Boolean).join(' - ');
  origem.conversao = ['Site Green Park', txt('origem')].filter(Boolean).join(' - ');
  ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => {
    if (txt(k)) origem[k] = txt(k);
  });
  const resumo = [
    'Origem: ' + ([canal, fonte].filter(Boolean).join(' - ') || 'nao identificada'),
    txt('tipologia') && 'Tipologia: ' + txt('tipologia'),
    txt('utm_campaign') && 'Campanha: ' + txt('utm_campaign'),
    txt('utm_content') && 'Anuncio/conteudo: ' + txt('utm_content'),
    txt('utm_term') && 'Termo: ' + txt('utm_term'),
    txt('gclid') && 'gclid: ' + txt('gclid'),
    txt('fbclid') && 'fbclid: ' + txt('fbclid'),
    txt('referrer') && 'Veio de: ' + txt('referrer'),
    txt('url_entrada') && 'URL de entrada: ' + txt('url_entrada'),
    txt('url_conversao') && 'URL do formulario: ' + txt('url_conversao')
  ].filter(Boolean).join(' | ');
  origem.observacoes = resumo;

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
    let enviado = Object.assign({}, payload, origem);
    let res1 = await enviar(enviado);
    let fallback = false;
    // "erro_ao_alterar_lead": ja existe lead com esse telefone/e-mail no CV CRM e
    // ele nao permitiu atualizar o cadastro. Nao tem a ver com os campos de origem,
    // entao reenviar so o basico nao adianta (falha igual).
    const msg = (r) => String((r && (r.mensagem || r.message || r.bruto)) || '');
    if (!res1.ok && /alterar/i.test(msg(res1.resposta))) {
      console.warn('[CVCRM] LEAD JA EXISTE no CV CRM (mesmo telefone/e-mail) e o CV CRM nao permitiu atualizar. ' +
        'Nao e erro do site. form=%s canal=%s fonte=%s payload=%j resposta=%j',
        dados.origem || '-', canal || '-', fonte || '-', enviado, res1.resposta);
      return res.status(409).json({ enviado, duplicado: true, status: res1.status, resposta: res1.resposta });
    }

    if (!res1.ok) {
      console.warn('[CVCRM] recusou com campos de origem, reenviando so o basico. status=%s resposta=%j',
        res1.status, res1.resposta);
      fallback = true;
      enviado = payload;
      res1 = await enviar(enviado);
    }

    // Aparece em Vercel > Logs: origem do lead, payload enviado e resposta do CV CRM.
    console.log('[CVCRM] form=%s canal=%s fonte=%s status=%s fallback=%s payload=%j resposta=%j',
      dados.origem || '-', canal || '-', fonte || '-', res1.status, fallback, enviado, res1.resposta);

    return res.status(res1.ok ? 200 : 502).json({ enviado, fallback, status: res1.status, resposta: res1.resposta });
  } catch (err) {
    console.error('[CVCRM] erro de rede', err);
    return res.status(502).json({ enviado: payload, erro: String(err) });
  }
};
