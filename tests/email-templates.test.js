'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { manualOrderEmail, paidOrderEmail, tradeInEmail, statusEmail } = require('../src/templates/emails');

const data = {
    name: 'Jan', id: '0123456789abcdef01234567',
    products: [{ name: 'iPhone 15', memory: '128 GB', battery: '90–100%', condition: 'Bardzo dobry', color: 'Czarny', unitPrice: 1999 }],
    total: 1999
};

test('manual order includes the order reference, variants and total, not a payment confirmation', () => {
    const message = manualOrderEmail({ ...data, method: 'odbior' });
    for (const body of [message.text, message.html]) {
        assert.match(body, /0123456789abcdef01234567/);
        assert.match(body, /iPhone 15/);
        assert.match(body, /128 GB/);
        assert.match(body, /Czarny/);
        assert.match(body, /1[\s\u00a0]?999,00[\s\u00a0]zł/);
        assert.match(body, /Odbiór osobisty/);
        assert.doesNotMatch(body, /Płatność potwierdzona|Zapłacono/);
    }
    assert.match(manualOrderEmail({ ...data, method: 'pobranie' }).text, /Wysyłka za pobraniem/);
    assert.match(message.html, /cid:telefix-logo/);
});

test('paid checkout includes verified payment details and a plain-text alternative', () => {
    const message = paidOrderEmail(data);
    for (const body of [message.text, message.html]) {
        assert.match(body, /Płatność potwierdzona/);
        assert.match(body, /Zapłacono/);
        assert.match(body, /InPost/);
        assert.match(body, /https:\/\/telefixgliwice\.pl\//);
    }
    assert.doesNotMatch(message.text, /<html|<table|cid:/);
});

test('HTML escapes all customer-controlled and catalog values', () => {
    const malicious = '<img src=x onerror="alert(1)">';
    const message = manualOrderEmail({
        ...data, name: malicious, id: 'X&Y', method: 'odbior',
        products: [{ name: malicious, color: '<script>bad</script>', memory: 'A&B', unitPrice: 1999 }]
    });
    assert.doesNotMatch(message.html, /<img src=x|<script>/);
    assert.match(message.html, /&lt;img src=x onerror=&quot;alert\(1\)&quot;&gt;/);
    assert.match(message.html, /&lt;script&gt;bad&lt;\/script&gt;/);
    assert.match(message.html, /X&amp;Y/);
    assert.match(message.html, /A&amp;B/);
    assert.ok(message.text.includes(malicious));
});

test('trade-in is an estimate, not a paid transaction', () => {
    const message = tradeInEmail({
        name: 'Jan', id: data.id, deviceModel: 'iPhone 13 <Pro>',
        estimatedPrice: 750, method: 'Dojazd & odbiór'
    });
    assert.match(message.html, /iPhone 13 &lt;Pro&gt;/);
    assert.match(message.html, /Dojazd &amp; odbiór/);
    assert.match(message.text, /Szacowana kwota/);
    assert.match(message.text, /orientacyjny/);
    assert.doesNotMatch(message.text, /Zapłacono|Płatność potwierdzona/);
});

test('dispatch and completion preserve the distinct status and order reference', () => {
    const dispatched = statusEmail({ id: data.id, status: 'Wysłane' });
    const completed = statusEmail({ id: data.id, status: 'Zakończone' });
    assert.match(dispatched.html, /Wysłane/);
    assert.match(completed.html, /Zakończone/);
    assert.match(dispatched.text, /wysłane/);
    assert.match(completed.text, /zakończone/);
    assert.ok(dispatched.text.includes(data.id));
    assert.ok(completed.text.includes(data.id));
    assert.throws(() => statusEmail({ id: data.id, status: 'Nowe zgłoszenie' }));
});

test('legacy orders without products still produce payment confirmation', () => {
    const message = paidOrderEmail({ id: data.id, total: 499 });
    assert.match(message.text, /499,00/);
    assert.match(message.html, /499,00/);
    assert.doesNotMatch(message.html, /undefined|NaN/);
    assert.match(message.html, /Dzień dobry/);
});
