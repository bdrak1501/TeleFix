'use strict';

const SHOP_URL = 'https://telefixgliwice.pl/';
const money = new Intl.NumberFormat('pl-PL', { style: 'currency', currency: 'PLN' });

function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, char => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[char]));
}

function formatMoney(value) {
    return typeof value === 'number' && Number.isFinite(value) && value >= 0
        ? money.format(value) : '—';
}

function productDetails(product) {
    const variants = [
        product.memory, product.color, product.condition,
        product.battery ? `Bateria: ${product.battery}` : ''
    ];
    return variants.filter(value => typeof value === 'string' && value.trim()).join(' · ');
}

function renderEmail({ subject, title, name, description, id, fields = [], products = [], total, totalLabel, note }) {
    const e = escapeHtml;
    const greeting = name ? `Cześć, ${name}!` : 'Dzień dobry!';
    const reference = id == null ? '' : String(id);
    const items = Array.isArray(products) ? products.filter(p => p && typeof p === 'object') : [];
    const detailRows = [
        ...(reference ? [['Numer zgłoszenia', reference]] : []),
        ...fields
    ];

    const text = [
        'TeleFix Gliwice', title, greeting, description,
        ...detailRows.map(([label, value]) => `${label}: ${value}`),
        ...items.map(p => [p.name || 'Urządzenie', productDetails(p), typeof p.unitPrice === 'number' ? formatMoney(p.unitPrice) : ''].filter(Boolean).join(' — ')),
        totalLabel ? `${totalLabel}: ${formatMoney(total)}` : '',
        note, `Odwiedź TeleFix: ${SHOP_URL}`, 'Zespół TeleFix Gliwice'
    ].filter(Boolean).join('\n\n');

    const detailsHtml = detailRows.map(([label, value]) =>
        `<tr><td style="padding:9px 16px;font-size:13px;color:#526174;vertical-align:top;">${e(label)}</td><td align="right" style="padding:9px 16px;font-size:13px;font-weight:bold;color:#18212f;word-break:break-word;">${e(value)}</td></tr>`).join('');

    const itemsHtml = items.map(p => {
        const description = productDetails(p);
        return `<tr><td style="padding:14px 0;border-bottom:1px solid #e5e9ef;vertical-align:top;"><strong style="font-size:15px;color:#18212f;">${e(p.name || 'Urządzenie')}</strong>${description ? `<br><span style="font-size:13px;line-height:1.6;color:#526174;">${e(description)}</span>` : ''}</td><td align="right" style="padding:14px 0 14px 8px;border-bottom:1px solid #e5e9ef;vertical-align:top;color:#18212f;font-weight:bold;font-size:15px;white-space:nowrap;">${typeof p.unitPrice === 'number' ? e(formatMoney(p.unitPrice)) : ''}</td></tr>`;
    }).join('');

    const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${e(subject)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f3f6;color:#18212f;font-family:Arial,Helvetica,sans-serif;-webkit-text-size-adjust:100%;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f1f3f6;">
<tr><td align="center" style="padding:24px 12px;">
<!--[if mso]><table role="presentation" width="600" cellspacing="0" cellpadding="0"><tr><td><![endif]-->
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #e1e6ec;border-radius:16px;">
<tr><td align="center" bgcolor="#141820" style="background:#141820;border-radius:15px 15px 0 0;padding:10px 24px;">
<a href="${SHOP_URL}" style="color:#ffffff;text-decoration:none;"><img src="cid:telefix-logo" width="166" alt="TeleFix Gliwice" style="display:block;width:166px;max-width:100%;height:auto;margin:0 auto;border:0;color:#ffffff;font-weight:bold;"></a>
</td></tr>
<tr><td style="padding:30px 24px 26px;">
<h1 style="font-size:26px;line-height:1.22;color:#18212f;margin:0 0 22px;">${e(title)}</h1>
<p style="margin:0 0 12px;font-size:16px;line-height:1.6;font-weight:bold;">${e(greeting)}</p>
<p style="margin:0 0 24px;font-size:15px;line-height:1.7;color:#455266;">${e(description)}</p>
${detailsHtml ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f5f8;border-radius:10px;">${detailsHtml}</table>` : ''}
${itemsHtml ? `<h2 style="margin:26px 0 0;font-size:15px;color:#18212f;">Szczegóły urządzenia / zamówienia</h2><table role="presentation" width="100%" cellspacing="0" cellpadding="0">${itemsHtml}</table>` : ''}
${totalLabel ? `<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-top:20px;background:#eaf7ef;border-radius:10px;"><tr><td style="padding:16px;font-size:14px;font-weight:bold;color:#175c3b;">${e(totalLabel)}</td><td align="right" style="padding:16px;font-weight:bold;font-size:21px;color:#175c3b;white-space:nowrap;">${e(formatMoney(total))}</td></tr></table>` : ''}
${note ? `<p style="font-size:13px;line-height:1.65;color:#526174;margin:18px 0 0;">${e(note)}</p>` : ''}
<table role="presentation" cellspacing="0" cellpadding="0" style="margin-top:26px;"><tr><td bgcolor="#141820" style="border-radius:8px;"><a href="${SHOP_URL}" style="background:#141820;border:1px solid #141820;border-radius:8px;color:#ffffff;display:inline-block;font-size:14px;font-weight:bold;padding:14px 22px;text-decoration:none;">Odwiedź TeleFix</a></td></tr></table>
<p style="font-size:15px;line-height:1.55;margin:26px 0 0;color:#455266;">Pozdrawiamy,<br><strong style="color:#18212f;">Zespół TeleFix Gliwice</strong></p>
</td></tr>
<tr><td align="center" style="padding:22px 24px;background:#f8f9fb;border-top:1px solid #e5e9ef;border-radius:0 0 15px 15px;font-size:12px;line-height:1.6;color:#526174;">
Wiadomość dotycząca Twojego zgłoszenia w TeleFix.<br>
<a href="${SHOP_URL}" style="color:#344256;text-decoration:underline;">telefixgliwice.pl</a>
</td></tr></table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body></html>`;

    return { subject, text, html };
}

module.exports = { renderEmail };
