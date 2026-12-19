
'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createEmailSender } = require('../src/services/email');
const { paidOrderEmail } = require('../src/templates/emails');
const nodemailer = require('nodemailer');

const env = {
    EMAIL_PROVIDER: 'resend',
    RESEND_API_KEY: 're_test_only',
    EMAIL_FROM: 'TeleFix <zamowienia@telefixgliwice.pl>'
};

test('Resend sends the correct email payload', async () => {
    const send = createEmailSender(env, async (url, options) => {
        assert.equal(url, 'https://api.resend.com/emails');
        assert.equal(options.method, 'POST');
        assert.equal(options.headers.Authorization, 'Bearer re_test_only');
        assert.match(options.headers['Idempotency-Key'], /^[a-f0-9-]{36}$/i);

        const body = JSON.parse(options.body);
        assert.equal(body.from, env.EMAIL_FROM);
        assert.deepEqual(body.to, ['test@example.com']);
        assert.equal(body.subject, 'Test');
        assert.equal(body.text, 'Test message');
        assert.equal(body.html, undefined);
        assert.equal(body.attachments, undefined);

        return { ok: true };
    });

    assert.equal(await send('test@example.com', 'Test', 'Test message'), true);
});

test('Resend handles API rejection', async (t) => {
    t.mock.method(console, 'error', () => {});
    const send = createEmailSender(env, async () => ({
        ok: false,
        status: 429
    }), { wait: async () => {} });

    assert.equal(await send('test@example.com', 'Test', 'Message'), false);
});

test('Resend handles network failure', async (t) => {
    t.mock.method(console, 'error', () => {});
    const send = createEmailSender(env, async () => {
        throw new Error('Network unavailable');
    }, { wait: async () => {} });

    assert.equal(await send('test@example.com', 'Test', 'Message'), false);
});

test('Resend rejects invalid recipient', async () => {
    let calls = 0;
    const send = createEmailSender(env, async () => {
        calls++;
        return { ok: true };
    });

    assert.equal(await send('invalid-email', 'Test', 'Message'), false);
    assert.equal(calls, 0);
});

test('Resend rejects missing configuration', async (t) => {
    t.mock.method(console, 'error', () => {});
    let calls = 0;
    const send = createEmailSender({
        EMAIL_PROVIDER: 'resend'
    }, async () => {
        calls++;
        return { ok: true };
    });

    assert.equal(await send('test@example.com', 'Test', 'Message'), false);
    assert.equal(calls, 0);
});

test('Resend sends HTML, text and the embedded TeleFix PNG in one message', async () => {
    const message = paidOrderEmail({ name: 'Jan', id: 'example', total: 499 });
    const send = createEmailSender(env, async (url, options) => {
        const body = JSON.parse(options.body);
        assert.equal(body.subject, message.subject);
        assert.equal(body.text, message.text);
        assert.equal(body.html, message.html);
        assert.equal(body.attachments.length, 1);
        const logo = body.attachments[0];
        assert.equal(logo.content_id, 'telefix-logo');
        assert.equal(logo.content_type, 'image/png');
        assert.equal(logo.filename, 'telefix-logo.png');
        assert.equal(Buffer.from(logo.content, 'base64').subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
        return { ok: true };
    });
    assert.equal(await send('test@example.com', message.subject, message.text, message.html), true);
});

test('SMTP sends HTML, text and inline logo without making a network request', async (t) => {
    const message = paidOrderEmail({ id: 'example', total: 499 });
    let calls = 0;
    t.mock.method(nodemailer, 'createTransport', () => ({
        async sendMail(payload) {
            calls++;
            assert.equal(payload.text, message.text);
            assert.equal(payload.html, message.html);
            assert.equal(payload.attachments[0].cid, 'telefix-logo');
            assert.ok(Buffer.isBuffer(payload.attachments[0].content));
            assert.equal(payload.attachments[0].contentType, 'image/png');
        }
    }));
    const send = createEmailSender({ EMAIL_PROVIDER: 'smtp', EMAIL_USER: 'test@example.com', EMAIL_PASS: 'fake' });
    assert.equal(await send('recipient@example.com', message.subject, message.text, message.html), true);
    assert.equal(calls, 1);
});
