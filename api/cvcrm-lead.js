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

  try {
    const r = await fetch(CVCRM_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'email': CVCRM_EMAIL,
        'token': CVCRM_TOKEN
      },
      body: JSON.stringify(payload)
    });
    const texto = await r.text();
    let resposta;
    try { resposta = JSON.parse(texto); } catch (e) { resposta = { bruto: texto }; }

    // Aparece em Vercel > Logs: payload enviado e resposta do CV CRM.
    console.log('[CVCRM] origem=%s status=%s payload=%j resposta=%j',
      dados.origem || '-', r.status, payload, resposta);

    return res.status(r.ok ? 200 : 502).json({ enviado: payload, status: r.status, resposta: resposta });
  } catch (err) {
    console.error('[CVCRM] erro de rede', err);
    return res.status(502).json({ enviado: payload, erro: String(err) });
  }
};
