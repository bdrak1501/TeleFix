'use strict';

const { randomUUID } = require('node:crypto');
const { setTimeout: sleep } = require('node:timers/promises');

const MAX_ATTEMPTS = 3;
const TOTAL_BUDGET_MS = 8000;
const ATTEMPT_TIMEOUT_MS = 3000;
const BACKOFF_MS = [300, 700];
const RETRYABLE_STATUS = new Set([408, 429, 500, 502, 503, 504]);

function retryAfterMs(response, wallClock) {
    const value = response?.headers?.get?.('retry-after');
    if (typeof value !== 'string' || value.trim() === '') return 0;
    const trimmed = value.trim();
    if (/^\d+(?:\.\d+)?$/.test(trimmed)) {
        const ms = Number(trimmed) * 1000;
        return Number.isFinite(ms) ? ms : Infinity;
    }
    const timestamp = Date.parse(trimmed);
    return Number.isFinite(timestamp) ? Math.max(0, timestamp - wallClock()) : 0;
}

/**
 * Retry short, transient Resend API failures only. The same payload and
 * idempotency key are reused even if the previous response was lost.
 * No persistent queue: an outage longer than the budget requires follow-up.
 */
async function sendResendWithRetry({ request, apiKey, body }, {
    wait = sleep,
    clock = () => performance.now(),
    wallClock = Date.now
} = {}) {
    const key = randomUUID();
    const deadline = clock() + TOTAL_BUDGET_MS;
    let lastFailure = 'timeout budget exhausted';

    for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
        const remaining = Math.floor(deadline - clock());
        if (remaining <= 0) break;

        let response;
        try {
            response = await request('https://api.resend.com/emails', {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${apiKey}`,
                    'Content-Type': 'application/json',
                    'Idempotency-Key': key
                },
                body,
                signal: AbortSignal.timeout(Math.min(ATTEMPT_TIMEOUT_MS, remaining)),
                redirect: 'error'
            });
        } catch {
            // Includes transport errors/timeouts where the provider may
            // already have accepted the request. Reuse its idempotency key.
            lastFailure = 'network error or timeout';
        }

        if (response) {
            let retryable = RETRYABLE_STATUS.has(response.status);
            if (response.status === 409) {
                try {
                    const error = await response.json();
                    retryable = error?.name === 'concurrent_idempotent_requests';
                } catch {
                    retryable = false;
                }
            }

            // Release the response stream; no provider body or customer
            // data needs to be logged.
            if (response.body) {
                try { void response.body.cancel().catch(() => {}); } catch {}
            }
            if (response.ok) return true;
            lastFailure = `HTTP ${response.status}`;
            if (!retryable) break;
        }

        if (attempt === MAX_ATTEMPTS - 1) break;
        const delay = Math.ceil(Math.max(BACKOFF_MS[attempt], retryAfterMs(response, wallClock)));
        // A long Retry-After is respected by stopping, not by immediately
        // retrying or holding the customer request open indefinitely.
        if (delay >= deadline - clock()) break;
        await wait(delay);
    }

    console.error('Resend: wysylka nieudana po ograniczonych probach:', lastFailure);
    return false;
}

module.exports = { sendResendWithRetry };
