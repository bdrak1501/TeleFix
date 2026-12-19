'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { createEmailSender } = require('../src/services/email');

const env = {
    EMAIL_PROVIDER: 'resend',
    RESEND_API_KEY: 're_test_only',
    EMAIL_FROM: 'TeleFix <test@example.com>'
};
const recipient = 'recipient@example.com';
const successful = { ok: true, status: 200 };

// A deterministic clock tests the shared timeout budget without real delays.
function harness(request) {
    let ms = 0;
    const delays = [];
    const send = createEmailSender(env, request, {
        clock: () => ms,
        wallClock: () => 1700000000000 + ms,
        wait: async delay => { delays.push(delay); ms += delay; }
    });
    return { send, delays, advance: delay => { ms += delay; } };
}

test('retries transient server errors using an identical payload and idempotency key', async () => {
    const calls = [];
    const { send, delays } = harness(async (url, options) => {
        calls.push(options);
        return calls.length === 1 ? { ok: false, status: 503 } : successful;
    });
    assert.equal(await send(recipient, 'Subject', 'Text', '<p>HTML</p>'), true);
    assert.equal(calls.length, 2);
    assert.equal(calls[0].body, calls[1].body);
    assert.equal(calls[0].headers['Idempotency-Key'], calls[1].headers['Idempotency-Key']);
    assert.deepEqual(delays, [300]);
    assert.notEqual(calls[0].signal, calls[1].signal);
});

test('retries a lost response with the same idempotency key', async () => {
    const keys = [];
    const { send } = harness(async (url, options) => {
        keys.push(options.headers['Idempotency-Key']);
        if (keys.length === 1) throw new TypeError('Connection lost');
        return successful;
    });
    assert.equal(await send(recipient, 'Subject', 'Text'), true);
    assert.equal(keys.length, 2);
    assert.equal(keys[0], keys[1]);
});

test('separate emails always get different keys, even with identical content', async () => {
    const keys = [];
    const { send } = harness(async (url, options) => {
        keys.push(options.headers['Idempotency-Key']);
        return successful;
    });
    assert.equal(await send(recipient, 'Subject', 'Text'), true);
    assert.equal(await send(recipient, 'Subject', 'Text'), true);
    assert.equal(keys.length, 2);
    assert.notEqual(keys[0], keys[1]);
});

test('does not retry permanent HTTP errors', async (t) => {
    t.mock.method(console, 'error', () => {});
    for (const status of [400, 401, 403, 409, 422]) {
        let calls = 0;
        const { send, delays } = harness(async () => { calls++; return { ok: false, status }; });
        assert.equal(await send(recipient, 'Subject', 'Text'), false);
        assert.equal(calls, 1);
        assert.deepEqual(delays, []);
    }
});

test('respects a short Retry-After on HTTP 429', async () => {
    let calls = 0;
    const { send, delays } = harness(async () => {
        calls++;
        return calls === 1 ? { ok: false, status: 429, headers: new Headers({ 'Retry-After': '2' }) } : successful;
    });
    assert.equal(await send(recipient, 'Subject', 'Text'), true);
    assert.deepEqual(delays, [2000]);
});

test('does not retry early when Retry-After exceeds the remaining budget', async (t) => {
    t.mock.method(console, 'error', () => {});
    let calls = 0;
    const { send, delays } = harness(async () => {
        calls++;
        return { ok: false, status: 429, headers: new Headers({ 'Retry-After': '60' }) };
    });
    assert.equal(await send(recipient, 'Subject', 'Text'), false);
    assert.equal(calls, 1);
    assert.deepEqual(delays, []);
});

test('stops after three failures and logs no recipient or secret', async (t) => {
    const logs = [];
    t.mock.method(console, 'error', (...args) => logs.push(args.join(' ')));
    let calls = 0;
    const { send, delays } = harness(async () => { calls++; throw new Error(recipient + env.RESEND_API_KEY); });
    assert.equal(await send(recipient, 'Subject', 'Text'), false);
    assert.equal(calls, 3);
    assert.deepEqual(delays, [300, 700]);
    assert.equal(logs.length, 1);
    assert.ok(!logs[0].includes(recipient));
    assert.ok(!logs[0].includes(env.RESEND_API_KEY));
});

test('does not start another attempt when its delay would exhaust the time budget', async (t) => {
    t.mock.method(console, 'error', () => {});
    let calls = 0;
    const h = harness(async () => {
        calls++;
        h.advance(3000);
        return { ok: false, status: 503, headers: new Headers({ 'Retry-After': '3' }) };
    });
    assert.equal(await h.send(recipient, 'Subject', 'Text'), false);
    assert.equal(calls, 2);
    assert.deepEqual(h.delays, [3000]);
});

test('retries only the documented concurrent-idempotency conflict', async (t) => {
    t.mock.method(console, 'error', () => {});
    for (const name of ['concurrent_idempotent_requests', 'invalid_idempotent_request']) {
        const keys = [];
        const { send } = harness(async (url, options) => {
            keys.push(options.headers['Idempotency-Key']);
            return keys.length === 1
                ? new Response(JSON.stringify({ name }), { status: 409 })
                : successful;
        });
        const retryable = name === 'concurrent_idempotent_requests';
        assert.equal(await send(recipient, 'Subject', 'Text'), retryable);
        assert.equal(keys.length, retryable ? 2 : 1);
        if (retryable) assert.equal(keys[0], keys[1]);
    }
});
