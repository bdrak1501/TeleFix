
'use strict';

const nodemailer = require('nodemailer');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');

function createEmailSender(env = process.env, request = globalThis.fetch) {
    const provider = env.EMAIL_PROVIDER || 'smtp';

    const transporter = provider === 'smtp' &&
        env.EMAIL_USER && env.EMAIL_PASS
        ? nodemailer.createTransport({
            host: env.EMAIL_HOST || 'smtp.gmail.com',
            port: Number(env.EMAIL_PORT || 465),
            secure: Number(env.EMAIL_PORT || 465) === 465,
            auth: {
                user: env.EMAIL_USER,
                pass: env.EMAIL_PASS
            },
            tls: { rejectUnauthorized: true },
            connectionTimeout: 8000,
            greetingTimeout: 8000,
            socketTimeout: 10000
        })
        : null;

    async function sendEmail(to, subject, text, html) {
        if (typeof to !== 'string' ||
            !/^[^\s@<>,;]+@[^\s@<>,;]+\.[^\s@<>,;]+$/.test(to)) {
            return false;
        }

        try {
            const hasHtml = typeof html === 'string' && html.length > 0;
            const logo = hasHtml && html.includes('cid:telefix-logo')
                ? readFileSync(join(__dirname, '../templates/emails/telefix-logo.png')) : null;
            if (provider === 'resend') {
                if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
                    console.error('Brak konfiguracji Resend.');
                    return false;
                }

                const response = await request(
                    'https://api.resend.com/emails',
                    {
                        method: 'POST',
                        headers: {
                            Authorization: `Bearer ${env.RESEND_API_KEY}`,
                            'Content-Type': 'application/json'
                        },
                        body: JSON.stringify({
                            from: env.EMAIL_FROM,
                            to: [to],
                            subject,
                            text,
                            ...(hasHtml ? { html } : {}),
                            ...(logo ? { attachments: [{
                                filename: 'telefix-logo.png',
                                content: logo.toString('base64'),
                                content_id: 'telefix-logo',
                                content_type: 'image/png'
                            }] } : {})
                        }),
                        signal: AbortSignal.timeout(8000),
                        redirect: 'error'
                    }
                );

                if (!response.ok) {
                    console.error('Resend HTTP:', response.status);
                    return false;
                }

                return true;
            }

            if (!transporter) return false;

            await transporter.sendMail({
                from: `"TeleFix Gliwice" <${env.EMAIL_USER}>`,
                to,
                subject,
                text,
                ...(hasHtml ? { html } : {}),
                ...(logo ? { attachments: [{
                    filename: 'telefix-logo.png',
                    content: logo,
                    cid: 'telefix-logo',
                    contentType: 'image/png'
                }] } : {})
            });

            return true;
        } catch {
            console.error('Nie udalo sie wyslac wiadomosci e-mail.');
            return false;
        }
    }

    return sendEmail;
}

module.exports = { createEmailSender };

