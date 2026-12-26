/**
 * Envio do código de acesso dos apps de campo (Povoamento e Despesca) — Google Apps Script, publicado como app da web.
 *
 * O banco chama este endereço só com o número de um pedido. O script busca no banco, UMA única vez, para quem é e qual é o código,
 * e envia o e-mail. Sem pedido válido e recente no banco ele não envia nada, então não serve para mandar e-mail a mais ninguém.
 * O endereço publicado (…/exec) fica guardado só no banco (tabela app_segredos, chave mail_url), nunca neste repositório.
 * A chave abaixo é a pública do projeto (a mesma que já vai dentro dos apps).
 */
var SB = 'https://qdyapwteqgbpvmawmxry.supabase.co/rest/v1/rpc/', K = 'sb_publishable_mquPmxRNnfd2bZJAjtv9wQ_ZLWrC-bB';

function doPost(e) {
  var out = function (o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); };
  try {
    var id = String((JSON.parse((e && e.postData && e.postData.contents) || '{}')).id || '');
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)) return out({ erro: 'invalido' });
    var r = UrlFetchApp.fetch(SB + 'acesso_mail', { method: 'post', contentType: 'application/json', headers: { apikey: K }, payload: JSON.stringify({ p_id: id }), muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) return out({ erro: 'banco' });
    var d = JSON.parse(r.getContentText() || '{}'), cod = String(d.codigo || '');
    if (!d.para || !/^\d{6}$/.test(cod)) return out({ erro: 'sem pedido' });
    var app = d.app === 'desp' ? 'Despesca' : 'Povoamento e Transferência', oi = 'Olá' + (d.nome ? ', ' + d.nome : '') + '.';
    MailApp.sendEmail({
      to: d.para, name: 'Apps de campo', subject: cod + ' é o seu código do app ' + app,
      body: oi + '\n\nSeu código de acesso ao app ' + app + ' é: ' + cod + '\n\nEle vale 15 minutos e libera um único celular.\nSe você não pediu este código, ignore este e-mail.',
      htmlBody: '<div style="font-family:Arial,sans-serif;font-size:16px;color:#0A2340"><p>' + oi + '</p><p>Seu código de acesso ao app <b>' + app + '</b> é:</p>'
        + '<p style="font-size:34px;font-weight:800;letter-spacing:6px;background:#e2f0f5;border-radius:12px;padding:14px 18px;display:inline-block;margin:4px 0">' + cod + '</p>'
        + '<p>Ele vale 15 minutos e libera um único celular.</p><p style="color:#5b6b7a;font-size:13px">Se você não pediu este código, ignore este e-mail.</p></div>'
    });
    return out({ ok: true });
  } catch (err) { return out({ erro: String(err) }); }
}

function doGet() { return ContentService.createTextOutput('ok'); }
