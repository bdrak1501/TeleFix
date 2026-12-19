'use strict';

const { renderEmail } = require('./layout');

function manualOrderEmail({ name, id, products, total, method }) {
    return renderEmail({
        subject: 'Zamówienie przyjęte - TeleFix Gliwice',
        title: 'Dziękujemy za zamówienie!',
        name, id, products, total,
        totalLabel: 'Wartość zamówienia',
        description: 'Otrzymaliśmy Twoje zamówienie. Skontaktujemy się z Tobą w sprawie dalszej realizacji.',
        fields: [
            ['Status', 'Nowe zgłoszenie'],
            ['Forma realizacji', method === 'odbior' ? 'Odbiór osobisty' : 'Wysyłka za pobraniem']
        ],
        note: 'To potwierdzenie przyjęcia zamówienia, a nie potwierdzenie płatności.'
    });
}

function paidOrderEmail({ name, id, products, total }) {
    return renderEmail({
        subject: 'Otrzymaliśmy Twoje zamówienie – TeleFix Gliwice',
        title: 'Płatność potwierdzona!',
        name, id, products, total,
        totalLabel: 'Zapłacono',
        description: 'Dziękujemy za zakupy! Twoja płatność została potwierdzona, a zamówienie trafiło do realizacji.',
        fields: [['Status płatności', 'Opłacone'], ['Forma realizacji', 'Wysyłka InPost']],
        note: 'Gdy zamówienie zostanie wysłane, otrzymasz kolejne powiadomienie.'
    });
}

function tradeInEmail({ name, id, deviceModel, estimatedPrice, method, memory, condition, battery }) {
    return renderEmail({
        subject: 'Zgłoszenie skupu zostało przyjęte – TeleFix Gliwice',
        title: 'Otrzymaliśmy Twoje zgłoszenie!',
        name, id,
        products: [{ name: deviceModel, memory, condition, battery }],
        total: estimatedPrice,
        totalLabel: 'Szacowana kwota',
        description: 'Dziękujemy za zgłoszenie urządzenia do skupu. Skontaktujemy się z Tobą, aby uzgodnić kolejne kroki.',
        fields: [['Status', 'Nowe zgłoszenie'], ['Forma odbioru', method]],
        note: 'Wycena ma charakter orientacyjny. Ostateczna kwota zależy od weryfikacji urządzenia.'
    });
}

function statusEmail({ id, status }) {
    if (status === 'Wysłane') {
        return renderEmail({
            subject: 'Twoja paczka z TeleFix jest już w drodze!',
            title: 'Twoja paczka jest w drodze!',
            id, fields: [['Status', 'Wysłane']],
            description: 'Dobra wiadomość! Twoje zamówienie zostało wysłane. Dziękujemy za zakupy w TeleFix.'
        });
    }
    if (status !== 'Zakończone') throw new Error('Unsupported email status');
    return renderEmail({
        subject: 'Zamówienie zrealizowane – dziękujemy!',
        title: 'Dziękujemy za zaufanie!',
        id, fields: [['Status', 'Zakończone']],
        description: 'Twoje zgłoszenie zostało zakończone. Mamy nadzieję, że jesteś zadowolony z obsługi. Zapraszamy ponownie!'
    });
}

module.exports = { manualOrderEmail, paidOrderEmail, tradeInEmail, statusEmail };
