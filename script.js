'use strict';

/* =========================================================
   DukaanBuddy - shared logic (localStorage frontend module)
   ========================================================= */

const $ = (id) => document.getElementById(id);
const KEYS = {
    customers: 'customers',
    transactions: 'transactions',
    purchases: 'purchases',
    prefs: 'dukaan_prefs'
};

/* ---------- storage helpers ---------- */
function getData(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key) || '[]');
        return Array.isArray(value) ? value : [];
    } catch (error) {
        console.warn(`Could not read ${key}:`, error);
        return [];
    }
}

function saveData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch (error) {
        console.error(`Could not save ${key}:`, error);
        alert('Your browser could not save this data. Check storage space or browser settings.');
        return false;
    }
}

function getPrefs() {
    try {
        const value = JSON.parse(localStorage.getItem(KEYS.prefs) || '{}');
        return value && typeof value === 'object' && !Array.isArray(value) ? value : {};
    } catch (error) {
        return {};
    }
}

function setPref(name, value) {
    const prefs = getPrefs();
    prefs[name] = value;
    try { localStorage.setItem(KEYS.prefs, JSON.stringify(prefs)); } catch (error) { /* ignore */ }
}

/* ---------- small utilities ---------- */
const round2 = (n) => Math.round(Number(n || 0) * 100) / 100;
const money = (amount) => '₹' + Number(amount || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });
const localDateKey = (date = new Date()) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
};
const newId = () => (window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(16).slice(2)}`);

/* =========================================================
   LANGUAGE (English / Tamil responses)
   ========================================================= */
const MSG = {
    en: {
        empty: () => 'Please type or speak a command first.',
        notFound: () => 'Customer not found. Add the customer on the Dashboard, or say “Add customer Suresh”.',
        balance: (n, b) => `${n}'s pending balance is ${money(b)}.`,
        summary: (c, p, tc, tp) => `You have ${c} customers. Total pending is ${money(p)}. Today: credit ${money(tc)}, payments ${money(tp)}.`,
        noAmount: () => 'Please mention a valid amount greater than zero.',
        unclear: () => 'I could not understand. Try “Add customer”, “Add 250 credit to Ramesh”, “Ramesh paid 100” or “Ramesh balance”.',
        askConfirm: (t, n, a) => t === 'credit' ? `Add credit of ${money(a)} for ${n}?` : `Record payment of ${money(a)} from ${n}?`,
        pleaseConfirm: () => 'Please confirm. Say “yes” or “no”, or tap a button.',
        overpay: (n, b) => `${n} only owes ${money(b)}. A payment can't be more than the pending balance.`,
        saved: (n, b) => `Saved. ${n}'s new pending balance is ${money(b)}.`,
        cancelled: () => 'Cancelled. No changes were saved.',
        custAdded: (n) => `Customer ${n} added.`,
        custExists: (n) => `${n} already exists.`,
        purAdded: (i) => `${i} added to your purchase list.`,
        purList: (items) => items.length ? `You need to buy: ${items.join(', ')}.` : 'Your purchase list is empty.',
        noSpeech: () => 'Speech output is not supported in this browser.',
        noVoice: () => 'No Tamil voice is installed on this device, so the default voice is used.',
        hello: () => 'Hello! I am ready to help manage your shop.',
        askName: () => 'What is the customer’s name?',
        askCustomer: (type) => type === 'balance' ? 'Whose balance do you want?' : 'Which customer?',
        askAmount: (type, n) => type === 'credit' ? `How much credit for ${n}?` : `How much did ${n} pay?`,
        noAmountAsk: () => 'I did not catch an amount. Say a number like 250, or say cancel.',
        notFoundAsk: () => 'I could not find that customer. Say the name again, or say cancel.',
        confirmCustomer: (n) => `Add new customer ${n}?`,
        pendingTail: () => 'Say yes or no.'
    },
    ta: {
        empty: () => 'முதலில் கட்டளையை டைப் செய்யவும் அல்லது பேசவும்.',
        notFound: () => 'வாடிக்கையாளர் கிடைக்கவில்லை. டாஷ்போர்டில் சேர்க்கவும் அல்லது “Add customer Suresh” என்று சொல்லவும்.',
        balance: (n, b) => `${n} அவர்களின் பாக்கி ${money(b)}.`,
        summary: (c, p, tc, tp) => `மொத்தம் ${c} வாடிக்கையாளர்கள். மொத்த பாக்கி ${money(p)}. இன்று கடன் ${money(tc)}, வசூல் ${money(tp)}.`,
        noAmount: () => 'சரியான தொகையை சொல்லவும்.',
        unclear: () => 'புரியவில்லை. “Add 250 credit to Ramesh”, “Ramesh paid 100” அல்லது “Ramesh balance” என்று முயற்சிக்கவும்.',
        askConfirm: (t, n, a) => t === 'credit' ? `${n} கணக்கில் ${money(a)} கடன் சேர்க்கலாமா?` : `${n} செலுத்திய ${money(a)} பதிவு செய்யலாமா?`,
        pleaseConfirm: () => 'உறுதிசெய்யவும். “சரி” அல்லது “வேண்டாம்” என்று சொல்லவும், அல்லது பட்டனை அழுத்தவும்.',
        overpay: (n, b) => `${n} அவர்களின் பாக்கி ${money(b)} மட்டுமே. அதைவிட அதிகமாக பதிவு செய்ய முடியாது.`,
        saved: (n, b) => `பதிவு செய்யப்பட்டது. ${n} அவர்களின் புதிய பாக்கி ${money(b)}.`,
        cancelled: () => 'ரத்து செய்யப்பட்டது. மாற்றம் எதுவும் சேமிக்கப்படவில்லை.',
        custAdded: (n) => `வாடிக்கையாளர் ${n} சேர்க்கப்பட்டார்.`,
        custExists: (n) => `${n} ஏற்கனவே உள்ளார்.`,
        purAdded: (i) => `${i} வாங்கும் பட்டியலில் சேர்க்கப்பட்டது.`,
        purList: (items) => items.length ? `வாங்க வேண்டியவை: ${items.join(', ')}.` : 'வாங்கும் பட்டியல் காலியாக உள்ளது.',
        noSpeech: () => 'இந்த பிரவுசரில் குரல் வெளியீடு இல்லை.',
        noVoice: () => 'இந்த சாதனத்தில் தமிழ் குரல் இல்லை, இயல்புநிலை குரல் பயன்படுத்தப்படுகிறது.',
        hello: () => 'வணக்கம்! உங்கள் கடையை நிர்வகிக்க நான் தயார்.',
        askName: () => 'வாடிக்கையாளர் பெயர் என்ன?',
        askCustomer: (type) => type === 'balance' ? 'யாருடைய பாக்கி வேண்டும்?' : 'எந்த வாடிக்கையாளர்?',
        askAmount: (type, n) => type === 'credit' ? `${n} கணக்கில் எவ்வளவு கடன்?` : `${n} எவ்வளவு செலுத்தினார்?`,
        noAmountAsk: () => 'தொகை புரியவில்லை. 250 போல ஒரு எண்ணைச் சொல்லவும், அல்லது “வேண்டாம்” என்று சொல்லவும்.',
        notFoundAsk: () => 'அந்த வாடிக்கையாளர் கிடைக்கவில்லை. பெயரை மீண்டும் சொல்லவும், அல்லது “வேண்டாம்” என்று சொல்லவும்.',
        confirmCustomer: (n) => `புதிய வாடிக்கையாளர் ${n} சேர்க்கலாமா?`,
        pendingTail: () => '“சரி” அல்லது “வேண்டாம்” என்று சொல்லவும்.'
    }
};

function currentLang() {
    return $('language')?.value || getPrefs().lang || 'en-IN';
}
function t(key, ...args) {
    const table = currentLang().startsWith('ta') ? MSG.ta : MSG.en;
    return table[key](...args);
}

/* =========================================================
   DATA OPERATIONS (shared by dashboard + assistant)
   ========================================================= */
function cleanPhone(raw) {
    const text = String(raw || '').trim();
    if (!text) return { ok: true, value: '' };
    const digits = text.replace(/\D/g, '');
    if (/[^\d+\-\s()]/.test(text) || digits.length < 7 || digits.length > 15) return { ok: false };
    return { ok: true, value: text.replace(/\s+/g, ' ') };
}

function addCustomerRecord(rawName, rawPhone = '') {
    const name = String(rawName || '').trim().replace(/\s+/g, ' ');
    if (!name) return { ok: false, reason: 'empty' };
    const phone = cleanPhone(rawPhone);
    if (!phone.ok) return { ok: false, reason: 'phone' };

    const customers = getData(KEYS.customers);
    const exists = customers.some((c) => String(c.name).toLowerCase() === name.toLowerCase());
    if (exists) return { ok: false, reason: 'exists', name };

    customers.push({ id: Date.now(), name, phone: phone.value, balance: 0 });
    if (!saveData(KEYS.customers, customers)) return { ok: false, reason: 'storage' };
    return { ok: true, name };
}

function addPurchaseItem(rawName) {
    const name = String(rawName || '').trim().replace(/\s+/g, ' ');
    if (!name) return false;
    const items = getData(KEYS.purchases);
    items.push({ id: Date.now(), name, done: false });
    return saveData(KEYS.purchases, items);
}

/** Applies a transaction and saves both records. Returns {ok, customer} or {ok:false, reason, balance}. */
function applyTransaction(customerId, type, amount) {
    const customers = getData(KEYS.customers);
    const customer = customers.find((c) => c.id === customerId);
    if (!customer) return { ok: false, reason: 'missing' };

    const current = round2(customer.balance);
    amount = round2(amount);
    if (type === 'payment' && amount > current) return { ok: false, reason: 'overpay', balance: current, customer };

    customer.balance = round2(type === 'credit' ? current + amount : current - amount);
    const transactions = getData(KEYS.transactions);
    transactions.push({
        id: newId(),
        customerId: customer.id,
        customer: customer.name,
        amount,
        type,
        date: localDateKey(),
        createdAt: new Date().toISOString()
    });
    if (!saveData(KEYS.customers, customers)) return { ok: false, reason: 'storage' };
    if (!saveData(KEYS.transactions, transactions)) return { ok: false, reason: 'storage' };
    return { ok: true, customer };
}

/* =========================================================
   COMMAND UNDERSTANDING  (pure function - no DOM access)
   ========================================================= */
const TAMIL_AMOUNTS = [
    ['இரண்டாயிரம்', 2000], ['தொள்ளாயிரம்', 900], ['இருபத்தைந்து', 25], ['எழுபத்தைந்து', 75],
    ['இருநூறு', 200], ['முந்நூறு', 300], ['நானூறு', 400], ['ஐநூறு', 500], ['அறுநூறு', 600],
    ['எழுநூறு', 700], ['எண்ணூறு', 800], ['ஆயிரம்', 1000], ['நூறு', 100],
    ['பத்து', 10], ['இருபது', 20], ['முப்பது', 30], ['நாற்பது', 40], ['ஐம்பது', 50],
    ['அறுபது', 60], ['எழுபது', 70], ['எண்பது', 80], ['தொண்ணூறு', 90]
].sort((a, b) => b[0].length - a[0].length);

const NUM_WORDS = {
    zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
    eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17,
    eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60,
    seventy: 70, eighty: 80, ninety: 90
};

/** "two hundred and fifty rupees" -> 250. Returns 0 if no number words found. */
function parseEnglishNumberWords(lower) {
    const tokens = lower.replace(/-/g, ' ').split(/[^a-z]+/).filter(Boolean);
    let total = 0, current = 0, found = false;
    for (const w of tokens) {
        if (w in NUM_WORDS) { current += NUM_WORDS[w]; found = true; }
        else if (w === 'hundred') { current = (current || 1) * 100; found = true; }
        else if (w === 'thousand') { total += (current || 1) * 1000; current = 0; found = true; }
        else if (w === 'lakh' || w === 'lac') { total += (current || 1) * 100000; current = 0; found = true; }
        else if (w === 'and' && found) continue;
        else if (found) break;
    }
    return found ? total + current : 0;
}

function normalizeText(raw) {
    return String(raw || '')
        .replace(/[\u0BE6-\u0BEF]/g, (d) => String(d.charCodeAt(0) - 0x0BE6)) // Tamil digits -> 0-9
        .replace(/(\d),(?=\d)/g, '$1')                                        // 1,000 -> 1000
        .replace(/\s+/g, ' ')
        .trim();
}

function parseAmount(text) {
    const m = text.match(/\d+(?:\.\d{1,2})?/);
    if (m) return Number(m[0]);
    const lower = text.toLocaleLowerCase();
    const english = parseEnglishNumberWords(lower);
    if (english > 0) return english;
    for (const [word, value] of TAMIL_AMOUNTS) if (lower.includes(word)) return value;
    return 0;
}

function findCustomer(lower, customers) {
    let best = null;
    let bestLen = 0;
    customers.forEach((c) => {
        [c.name, c.alias].forEach((candidate) => {
            const key = String(candidate || '').trim().toLocaleLowerCase();
            if (key && lower.includes(key) && key.length > bestLen) {
                best = c;
                bestLen = key.length;
            }
        });
    });
    if (best) return best;
    // fallback: the person said only the first name ("Ramesh" for "Ramesh Kumar") - accept if unambiguous
    const words = lower.split(/[^\p{L}\p{M}\p{N}]+/u).filter(Boolean);
    const matches = customers.filter((c) => {
        const first = String(c.name || '').trim().toLocaleLowerCase().split(' ')[0];
        return first.length >= 3 && words.includes(first);
    });
    return matches.length === 1 ? matches[0] : null;
}

const RE = {
    addCustomer: /^(?:add|create|new)\s+(?:a\s+)?(?:new\s+)?customer\s+(?:named\s+|called\s+)?(.+)$/i,
    addCustomerTa: /^(?:புதிய வாடிக்கையாளர்|வாடிக்கையாளர் சேர்)\s+(.+)$/i,
    addCustomerBare: /^(?:(?:add|create|new)\s+(?:a\s+)?(?:new\s+)?customer|புதிய வாடிக்கையாளர்(?:\s+சேர்)?|வாடிக்கையாளர் சேர்)\s*[.!]?$/i,
    startCredit: /^(?:(?:add|new|record|give)\s+)?(?:a\s+)?(?:new\s+)?(?:credit|udhaar|udhar)(?:\s+entry)?\s*[.!]?$|^கடன்(?:\s+சேர்)?\s*[.!]?$/i,
    startPayment: /^(?:(?:add|new|record|receive|take)\s+)?(?:a\s+)?(?:new\s+)?(?:payment|collection)(?:\s+entry)?\s*[.!]?$|^(?:பணம் )?வசூல்\s*[.!]?$/i,
    yes: /^(?:yes|yeah|yep|yup|confirm|confirmed|ok|okay|sure|correct|right|go ahead|do it|ஆம்|ஆமாம்|சரி|உறுதி|ஓகே)(?:[\s.,!]|$)/i,
    no: /^(?:no|nope|cancel|stop|never mind|nevermind|வேண்டாம்|இல்லை|ரத்து)(?:[\s.,!]|$)/i,
    addPurchase: /^(?:add|buy|need|get)\s+(.+?)\s+(?:to|in|into|on)\s+(?:the\s+|my\s+)?(?:purchase|shopping)(?:\s+list)?$/i,
    listPurchase: /(?:purchase|shopping)\s+list|வாங்கும் பட்டியல்/i,
    summary: /summary|report|total|today|சுருக்கம்|இன்றைய|மொத்தம்/i,
    payment: /\b(?:paid|pay|payment|received|collect|collected|returned|settled)\b|செலுத்த|கட்டினார்|கொடுத்தார்|வாங்கினேன்|திருப்பி/i,
    credit: /\b(?:add|credit|udhaar|udhar|borrow|borrowed|took)\b|கடன்|சேர்|பாக்கி|எழுது/i,
    balance: /\b(?:balance|pending|due|owe|owes)\b|how much|பாக்கி|எவ்வளவு|கணக்கு/i
};

function interpret(raw, customers) {
    const text = normalizeText(raw);
    if (!text) return { intent: 'empty' };
    const lower = text.toLocaleLowerCase();
    let m;

    if (RE.addCustomerBare.test(text)) return { intent: 'startAddCustomer' };
    if ((m = text.match(RE.addCustomer)) || (m = text.match(RE.addCustomerTa))) return { intent: 'addCustomer', name: m[1] };
    if (RE.startCredit.test(text)) return { intent: 'startTransaction', type: 'credit' };
    if (RE.startPayment.test(text)) return { intent: 'startTransaction', type: 'payment' };
    if ((m = text.match(RE.addPurchase))) return { intent: 'addPurchase', item: m[1] };

    const customer = findCustomer(lower, customers);
    if (!customer) {
        if (RE.listPurchase.test(lower)) return { intent: 'listPurchases' };
        if (RE.summary.test(lower)) return { intent: 'summary' };
        // only blame the customer name if the sentence looked like a ledger command
        const amt = parseAmount(text);
        const pay = RE.payment.test(lower);
        const cred = RE.credit.test(lower);
        if (amt > 0 && (pay || cred)) return { intent: 'noCustomer', type: pay ? 'payment' : 'credit', amount: amt };
        if (amt === 0 && RE.balance.test(lower)) return { intent: 'startBalance' };
        const looksLikeCommand = amt > 0 || pay || cred || RE.balance.test(lower);
        return { intent: looksLikeCommand ? 'noCustomer' : 'unclear' };
    }

    const amount = parseAmount(text);
    const isPayment = RE.payment.test(lower);
    const isCredit = RE.credit.test(lower);
    const isBalance = RE.balance.test(lower);

    if (amount > 0 && isPayment) return { intent: 'transaction', type: 'payment', amount, customer };
    if (amount > 0 && isCredit) return { intent: 'transaction', type: 'credit', amount, customer };
    if (isBalance) return { intent: 'balance', customer };
    if (isPayment || isCredit) return { intent: 'needAmount', type: isPayment ? 'payment' : 'credit', customer };
    return { intent: 'unclear' };
}

/* =========================================================
   ASSISTANT PAGE  (typed + fully voice-operated)
   ---------------------------------------------------------
   Guided voice flows:
     "Add customer"        -> asks name  -> asks yes/no
     "Add credit"          -> asks customer -> asks amount -> asks yes/no
     "Ramesh paid"         -> asks amount -> asks yes/no
   After every question the mic re-opens by itself (hands-free).
   ========================================================= */
let pending = null;        // waiting for yes/no: {kind:'customer',name} | {kind:'transaction',customerId,type,amount}
let flow = null;           // waiting for an answer: {step:'name'} | {step:'customer',type,amount?} | {step:'amount',type,customer}
let lastResponse = '';
let recognition = null;
let isListening = false;
let lastInputWasVoice = false;

const awaitingAnswer = () => Boolean(pending || flow);

function respond(message) {
    lastResponse = message;
    const el = $('responseText');
    if (el) el.textContent = message;

    const spoken = lastInputWasVoice || $('autoSpeak')?.checked;
    const keepListening = lastInputWasVoice && awaitingAnswer() && $('handsFree')?.checked !== false;
    if (spoken) speakResponse(true, keepListening ? () => startListening() : null);
    else if (keepListening) startListening();
}

function speakResponse(silentIfUnsupported = false, onDone = null) {
    const finish = () => { if (onDone) { const f = onDone; onDone = null; f(); } };
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
        if (!silentIfUnsupported) { lastInputWasVoice = false; respond(t('noSpeech')); }
        finish();
        return;
    }
    const lang = currentLang();
    const utterance = new SpeechSynthesisUtterance(lastResponse);
    utterance.lang = lang;
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang === lang) || voices.find((v) => v.lang.startsWith(lang.slice(0, 2)));
    if (voice) {
        utterance.voice = voice;
    } else if (lang.startsWith('ta') && voices.length) {
        const note = $('responseNote');
        if (note) note.textContent = t('noVoice');
    }
    utterance.onend = finish;
    utterance.onerror = finish;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
}

function showConfirmation(show) {
    $('confirmation')?.classList.toggle('hidden', !show);
}

function clearAll() {
    pending = null;
    flow = null;
    showConfirmation(false);
}

function askConfirmation(newPending, detailsText) {
    flow = null;
    pending = newPending;
    $('transactionDetails').textContent = detailsText;
    showConfirmation(true);
    respond(`${detailsText} ${t('pendingTail')}`);
}

/** Tidies a spoken name: removes punctuation/lead-in words and capitalises Latin names. */
function cleanSpokenName(raw) {
    let name = normalizeText(raw).replace(/[.!?,;:]+$/g, '').trim();
    let m;
    if ((m = name.match(RE.addCustomer)) || (m = name.match(RE.addCustomerTa))) name = m[1];
    name = name.replace(/^(?:the\s+)?(?:name\s+is|it'?s|it\s+is|his\s+name\s+is|her\s+name\s+is|call\s+(?:him|her)|named|called)\s+/i, '').trim();
    if (/^[\x00-\x7F]+$/.test(name)) name = name.toLowerCase().replace(/(^|\s)([a-z])/g, (x, a, b) => a + b.toUpperCase());
    return name;
}

function startTransactionConfirm(customer, type, amount) {
    if (type === 'payment' && amount > round2(customer.balance)) {
        // stay in the flow so the person can say a smaller amount
        flow = { step: 'amount', type, customer };
        respond(`${t('overpay', customer.name, round2(customer.balance))} ${t('askAmount', type, customer.name)}`);
        return;
    }
    askConfirmation({ kind: 'transaction', customerId: customer.id, amount, type }, t('askConfirm', type, customer.name, amount));
}

function startAddCustomerConfirm(rawName) {
    const name = cleanSpokenName(rawName);
    if (!name) { flow = { step: 'name' }; respond(t('askName')); return; }
    const exists = getData(KEYS.customers).some((c) => String(c.name).toLowerCase() === name.toLowerCase());
    if (exists) { clearAll(); respond(t('custExists', name)); return; }
    askConfirmation({ kind: 'customer', name }, t('confirmCustomer', name));
}

/** Handles an answer while a guided question is open. Returns true if it handled the text. */
function handleFlowAnswer(text) {
    const lower = text.toLocaleLowerCase();

    if (RE.no.test(text)) { clearAll(); respond(t('cancelled')); return true; }

    if (flow.step === 'name') { startAddCustomerConfirm(text); return true; }

    if (flow.step === 'customer') {
        const customer = findCustomer(lower, getData(KEYS.customers));
        if (!customer) { respond(t('notFoundAsk')); return true; }
        if (flow.type === 'balance') { clearAll(); respond(t('balance', customer.name, customer.balance)); return true; }
        const { type, amount } = flow;
        if (amount > 0) { startTransactionConfirm(customer, type, amount); return true; }
        flow = { step: 'amount', type, customer };
        respond(t('askAmount', type, customer.name));
        return true;
    }

    if (flow.step === 'amount') {
        const amount = parseAmount(text);
        if (!(amount > 0)) { respond(t('noAmountAsk')); return true; }
        startTransactionConfirm(flow.customer, flow.type, amount);
        return true;
    }
    return false;
}

function processCommand(rawText, fromVoice = false) {
    lastInputWasVoice = fromVoice;
    const text = normalizeText(rawText);
    if ($('responseNote')) $('responseNote').textContent = '';
    if (!text) { respond(t('empty')); return; }
    if ($('transcript')) $('transcript').textContent = `You said: ${text}`;

    // 1) waiting for yes / no
    if (pending) {
        if (RE.yes.test(text)) { confirmPending(); return; }
        if (RE.no.test(text)) { cancelPending(); return; }
        clearAll(); // anything else is treated as a brand-new command
    }
    // 2) waiting for a spoken answer (name / customer / amount)
    else if (flow && handleFlowAnswer(text)) {
        return;
    }
    flow = null;

    const customers = getData(KEYS.customers);
    const result = interpret(text, customers);

    switch (result.intent) {
        case 'empty': respond(t('empty')); break;
        case 'noAmount': respond(t('noAmount')); break;
        case 'unclear': respond(t('unclear')); break;
        case 'balance': respond(t('balance', result.customer.name, result.customer.balance)); break;

        case 'noCustomer':
            if (result.amount > 0) {
                flow = { step: 'customer', type: result.type, amount: result.amount };
                respond(t('notFoundAsk'));
            } else {
                respond(t('notFound'));
            }
            break;

        case 'startBalance':
            flow = { step: 'customer', type: 'balance' };
            respond(t('askCustomer', 'balance'));
            break;

        case 'startAddCustomer':
            flow = { step: 'name' };
            respond(t('askName'));
            break;

        case 'startTransaction':
            flow = { step: 'customer', type: result.type };
            respond(t('askCustomer', result.type));
            break;

        case 'needAmount':
            flow = { step: 'amount', type: result.type, customer: result.customer };
            respond(t('askAmount', result.type, result.customer.name));
            break;

        case 'summary': {
            const today = localDateKey();
            const tx = getData(KEYS.transactions).filter((x) => x.date === today);
            const sum = (type) => tx.filter((x) => x.type === type).reduce((s, x) => s + Number(x.amount || 0), 0);
            const pendingTotal = customers.reduce((s, c) => s + Number(c.balance || 0), 0);
            respond(t('summary', customers.length, pendingTotal, sum('credit'), sum('payment')));
            break;
        }

        case 'addCustomer':
            startAddCustomerConfirm(result.name);
            break;

        case 'addPurchase':
            if (addPurchaseItem(result.item)) respond(t('purAdded', result.item.trim()));
            break;

        case 'listPurchases':
            respond(t('purList', getData(KEYS.purchases).filter((i) => !i.done).map((i) => i.name)));
            break;

        case 'transaction':
            startTransactionConfirm(result.customer, result.type, result.amount);
            break;

        default: respond(t('unclear'));
    }
}

function confirmPending() {
    if (!pending) return;
    const current = pending;

    if (current.kind === 'customer') {
        const r = addCustomerRecord(current.name);
        clearAll();
        if ($('commandInput')) $('commandInput').value = '';
        if (r.ok) respond(t('custAdded', r.name));
        else if (r.reason === 'exists') respond(t('custExists', r.name));
        return;
    }

    const result = applyTransaction(current.customerId, current.type, current.amount);
    if (!result.ok) {
        if (result.reason === 'overpay') {
            clearAll();
            respond(t('overpay', result.customer.name, result.balance));
        } else if (result.reason === 'missing') {
            clearAll();
            respond(t('notFound'));
        }
        return; // storage errors already alerted
    }
    clearAll();
    if ($('commandInput')) $('commandInput').value = '';
    respond(t('saved', result.customer.name, result.customer.balance));
}

function cancelPending() {
    clearAll();
    respond(t('cancelled'));
}

/* ---------- microphone ---------- */
function startListening() {
    const status = $('micStatus');
    if (!recognition || isListening) return;
    recognition.lang = currentLang();
    setTimeout(() => {
        if (isListening) return;
        try {
            if (status) status.textContent = 'Starting microphone…';
            recognition.start();
        } catch (error) {
            if (status) status.textContent = 'Tap the microphone to answer.';
        }
    }, 350);
}

function setupMicrophone() {
    const micButton = $('micButton');
    const status = $('micStatus');
    const language = $('language');
    if (!micButton || !status || !language) return;

    if (location.protocol === 'file:') {
        status.textContent = 'Open this page with Live Server (http://localhost) for the microphone to work. You can still type.';
    }

    const API = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!API) {
        status.textContent = 'Voice input is not supported in this browser. Use Chrome or Edge, or type your command.';
        micButton.disabled = true;
        return;
    }

    recognition = new API();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.lang = language.value;

    recognition.onstart = () => {
        isListening = true;
        status.textContent = awaitingAnswer() ? 'Listening for your answer…' : 'Listening… Speak now';
        micButton.classList.add('listening');
    };
    recognition.onresult = (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        $('commandInput').value = spoken;
        processCommand(spoken, true);
    };
    recognition.onerror = (event) => {
        const messages = {
            'not-allowed': 'Microphone permission denied. Allow microphone access in your browser settings.',
            'service-not-allowed': 'Speech recognition is blocked. Try Chrome or Edge on http://localhost.',
            'no-speech': 'I did not hear anything. Tap the microphone and try again.',
            'audio-capture': 'No microphone found. Check your microphone connection.',
            'network': 'Speech recognition needs an internet connection.',
            'language-not-supported': 'This language is not supported for voice input here. Type your command instead.'
        };
        if (event.error === 'aborted') return;
        status.textContent = messages[event.error] || `Microphone error: ${event.error}. You can type instead.`;
    };
    recognition.onend = () => {
        isListening = false;
        micButton.classList.remove('listening');
        if (status.textContent.startsWith('Listening') || status.textContent.startsWith('Starting')) {
            status.textContent = awaitingAnswer() ? 'Tap the microphone to answer' : 'Tap the microphone to start speaking';
        }
    };

    micButton.addEventListener('click', () => {
        if (isListening) { recognition.stop(); return; }
        window.speechSynthesis?.cancel();
        recognition.lang = language.value;
        status.textContent = 'Starting microphone…';
        try {
            recognition.start();
        } catch (error) {
            status.textContent = 'Microphone is busy. Wait a moment and try again.';
        }
    });
}

function setupAssistantPage() {
    const language = $('language');
    const prefs = getPrefs();
    if (language && prefs.lang) language.value = prefs.lang;
    if ($('autoSpeak')) $('autoSpeak').checked = Boolean(prefs.autoSpeak);
    if ($('handsFree')) $('handsFree').checked = prefs.handsFree !== false;

    language?.addEventListener('change', () => {
        setPref('lang', language.value);
        if (recognition) recognition.lang = language.value;
        if ($('micStatus')) $('micStatus').textContent = `Language set to ${language.options[language.selectedIndex].text}.`;
    });
    $('autoSpeak')?.addEventListener('change', (e) => setPref('autoSpeak', e.target.checked));
    $('handsFree')?.addEventListener('change', (e) => setPref('handsFree', e.target.checked));

    setupMicrophone();
    lastResponse = t('hello');            // greet without auto-speaking on page load
    if ($('responseText')) $('responseText').textContent = lastResponse;

    const run = () => processCommand($('commandInput').value, false);
    $('sendButton')?.addEventListener('click', run);
    $('commandInput')?.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.isComposing) run();
    });
    $('confirmButton')?.addEventListener('click', () => { lastInputWasVoice = false; confirmPending(); });
    $('cancelButton')?.addEventListener('click', () => { lastInputWasVoice = false; cancelPending(); });
    $('speakButton')?.addEventListener('click', () => speakResponse());
    document.querySelectorAll('.chip').forEach((chip) => {
        chip.addEventListener('click', () => {
            $('commandInput').value = chip.dataset.text || '';
            $('commandInput').focus();
        });
    });
    if ('speechSynthesis' in window) window.speechSynthesis.getVoices(); // warm up voice list
}

/* =========================================================
   DASHBOARD PAGE
   ========================================================= */
let dialogCustomerId = null;

function cell(text) {
    const td = document.createElement('td');
    td.textContent = text;
    return td;
}

function nameCell(c) {
    const td = document.createElement('td');
    td.textContent = c.alias ? `${c.name} (${c.alias})` : c.name;   // alias kept for older saved data
    if (c.phone) {
        const small = document.createElement('small');
        small.className = 'phone-line';
        small.textContent = c.phone;
        td.appendChild(small);
    }
    return td;
}

function typeLabel(type) {
    return type === 'credit' ? 'Credit given' : 'Payment received';
}

function renderDashboard() {
    const table = $('customerTable');
    if (!table) return;

    const customers = getData(KEYS.customers);
    const query = ($('customerSearch')?.value || '').trim().toLocaleLowerCase();
    const visible = query
        ? customers.filter((c) => `${c.name} ${c.alias || ''} ${c.phone || ''}`.toLocaleLowerCase().includes(query))
        : customers;
    const transactions = getData(KEYS.transactions);
    const today = localDateKey();
    const todaySum = (type) => transactions
        .filter((x) => x.date === today && x.type === type)
        .reduce((s, x) => s + Number(x.amount || 0), 0);

    $('totalCustomers').textContent = customers.length;
    $('totalPending').textContent = money(customers.reduce((s, c) => s + Number(c.balance || 0), 0));
    $('todayCredit').textContent = money(todaySum('credit'));
    $('todayPayments').textContent = money(todaySum('payment'));

    table.replaceChildren();
    const emptyEl = $('customerEmpty');
    if (emptyEl) {
        emptyEl.textContent = customers.length ? 'No customer matches your search.' : 'No customers added yet.';
        emptyEl.classList.toggle('hidden', visible.length > 0);
    }
    visible.forEach((c) => {
        const row = document.createElement('tr');
        const action = document.createElement('td');
        const view = document.createElement('button');
        view.type = 'button';
        view.textContent = 'View';
        view.addEventListener('click', () => openCustomerDialog(c.id));
        action.appendChild(view);
        row.append(nameCell(c), cell(money(c.balance)), action);
        table.appendChild(row);
    });

    const recent = $('recentTable');
    if (recent) {
        recent.replaceChildren();
        const last = transactions.slice(-10).reverse();
        $('recentEmpty')?.classList.toggle('hidden', last.length > 0);
        last.forEach((x) => {
            const row = document.createElement('tr');
            row.append(cell(x.date), cell(x.customer), cell(typeLabel(x.type)), cell(money(x.amount)));
            recent.appendChild(row);
        });
    }
}

function openCustomerDialog(id) {
    const dialog = $('customerDialog');
    const customer = getData(KEYS.customers).find((c) => c.id === id);
    if (!dialog || !customer) return;
    dialogCustomerId = id;

    $('dialogName').textContent = customer.name;
    const call = $('callLink');
    if (call) {
        call.classList.toggle('hidden', !customer.phone);
        call.textContent = customer.phone ? `📞 ${customer.phone}` : '';
        call.href = customer.phone ? `tel:${customer.phone.replace(/[^\d+]/g, '')}` : '#';
    }
    if ($('dialogPhoneInput')) $('dialogPhoneInput').value = customer.phone || '';
    if ($('phoneStatus')) $('phoneStatus').textContent = '';
    $('dialogBalance').textContent = `Pending balance: ${money(customer.balance)}`;

    const history = getData(KEYS.transactions).filter((x) => x.customerId === id).reverse();
    const body = $('dialogHistory');
    body.replaceChildren();
    $('dialogEmpty').classList.toggle('hidden', history.length > 0);
    $('undoButton').disabled = history.length === 0;
    $('entryAmount').value = '';
    $('entryStatus').textContent = '';
    history.forEach((x) => {
        const row = document.createElement('tr');
        row.append(cell(x.date), cell(typeLabel(x.type)), cell(money(x.amount)));
        body.appendChild(row);
    });

    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
}

function closeCustomerDialog() {
    const dialog = $('customerDialog');
    if (!dialog) return;
    if (typeof dialog.close === 'function') dialog.close();
    else dialog.removeAttribute('open');
    dialogCustomerId = null;
}

function undoLastTransaction() {
    if (dialogCustomerId === null) return;
    const customers = getData(KEYS.customers);
    const transactions = getData(KEYS.transactions);
    const customer = customers.find((c) => c.id === dialogCustomerId);
    let index = -1;
    for (let i = transactions.length - 1; i >= 0; i--) {
        if (transactions[i].customerId === dialogCustomerId) { index = i; break; }
    }
    if (!customer || index === -1) return;

    const last = transactions[index];
    if (!window.confirm(`Undo ${typeLabel(last.type).toLowerCase()} of ${money(last.amount)}?`)) return;

    const delta = last.type === 'credit' ? -Number(last.amount) : Number(last.amount);
    customer.balance = Math.max(0, round2(Number(customer.balance || 0) + delta));
    transactions.splice(index, 1);
    if (!saveData(KEYS.customers, customers) || !saveData(KEYS.transactions, transactions)) return;
    renderDashboard();
    openCustomerDialog(dialogCustomerId);
}

function deleteCustomer() {
    if (dialogCustomerId === null) return;
    const customers = getData(KEYS.customers);
    const customer = customers.find((c) => c.id === dialogCustomerId);
    if (!customer) return;
    const warning = Number(customer.balance) > 0 ? ` They still owe ${money(customer.balance)}.` : '';
    if (!window.confirm(`Delete ${customer.name}?${warning} Past transactions stay in the daily records.`)) return;
    if (saveData(KEYS.customers, customers.filter((c) => c.id !== dialogCustomerId))) {
        closeCustomerDialog();
        renderDashboard();
    }
}

function exportBackup() {
    const backup = {
        app: 'DukaanBuddy',
        exportedAt: new Date().toISOString(),
        customers: getData(KEYS.customers),
        transactions: getData(KEYS.transactions),
        purchases: getData(KEYS.purchases)
    };
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `dukaanbuddy-backup-${localDateKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

function importBackup(file) {
    const status = $('backupStatus');
    const reader = new FileReader();
    reader.onerror = () => { status.textContent = 'Could not read that file.'; };
    reader.onload = () => {
        try {
            const data = JSON.parse(String(reader.result));
            if (!Array.isArray(data.customers) || !Array.isArray(data.transactions) || !Array.isArray(data.purchases)) {
                throw new Error('Missing data');
            }
            if (!window.confirm('Replace all current data with this backup?')) return;
            const ok = saveData(KEYS.customers, data.customers)
                && saveData(KEYS.transactions, data.transactions)
                && saveData(KEYS.purchases, data.purchases);
            status.textContent = ok ? 'Backup restored.' : 'Restore failed.';
            renderDashboard();
        } catch (error) {
            status.textContent = 'This is not a valid DukaanBuddy backup file.';
        }
    };
    reader.readAsText(file);
}

function setupDashboardPage() {
    renderDashboard();

    $('customerForm')?.addEventListener('submit', (event) => {
        event.preventDefault();
        const status = $('customerStatus');
        const r = addCustomerRecord($('customerName').value, $('customerPhone').value);
        if (r.ok) {
            status.textContent = `${r.name} added.`;
            $('customerForm').reset();
            renderDashboard();
        } else if (r.reason === 'exists') {
            status.textContent = `${r.name} already exists.`;
        } else if (r.reason === 'empty') {
            status.textContent = 'Please enter a customer name.';
        } else if (r.reason === 'phone') {
            status.textContent = 'Enter a valid phone number (7–15 digits) or leave it blank.';
            $('customerPhone').focus();
            return;
        }
        $('customerName').focus();
    });

    $('customerSearch')?.addEventListener('input', renderDashboard);

    // manual credit / payment entry inside the customer dialog (no voice needed)
    $('entryForm')?.addEventListener('submit', (event) => {
        event.preventDefault();
        if (dialogCustomerId === null) return;
        const type = event.submitter?.dataset.type || 'credit';
        const input = $('entryAmount');
        const status = $('entryStatus');
        const amount = round2(input.value);
        if (!(amount > 0)) { status.textContent = t('noAmount'); return; }
        const r = applyTransaction(dialogCustomerId, type, amount);
        if (!r.ok) {
            status.textContent = r.reason === 'overpay' ? t('overpay', r.customer.name, r.balance) : 'Could not save.';
            return;
        }
        const id = dialogCustomerId;
        renderDashboard();
        openCustomerDialog(id);
        $('entryStatus').textContent = t('saved', r.customer.name, r.customer.balance);
    });

    $('phoneForm')?.addEventListener('submit', (event) => {
        event.preventDefault();
        if (dialogCustomerId === null) return;
        const phone = cleanPhone($('dialogPhoneInput').value);
        if (!phone.ok) { $('phoneStatus').textContent = 'Enter a valid phone number (7–15 digits) or leave it blank.'; return; }
        const customers = getData(KEYS.customers);
        const customer = customers.find((c) => c.id === dialogCustomerId);
        if (!customer) return;
        customer.phone = phone.value;
        if (!saveData(KEYS.customers, customers)) return;
        const id = dialogCustomerId;
        renderDashboard();
        openCustomerDialog(id);
        $('phoneStatus').textContent = phone.value ? 'Number saved.' : 'Number removed.';
    });

    $('closeDialog')?.addEventListener('click', closeCustomerDialog);
    $('undoButton')?.addEventListener('click', undoLastTransaction);
    $('deleteCustomerButton')?.addEventListener('click', deleteCustomer);
    $('exportButton')?.addEventListener('click', exportBackup);
    $('importInput')?.addEventListener('change', (e) => {
        if (e.target.files[0]) importBackup(e.target.files[0]);
        e.target.value = '';
    });
}

/* =========================================================
   PURCHASE PAGE
   ========================================================= */
function renderPurchases() {
    const list = $('purchaseList');
    if (!list) return;
    const items = getData(KEYS.purchases);
    list.replaceChildren();
    const pending = items.filter((i) => !i.done).length;
    $('purchaseCount').textContent = `${pending} ${pending === 1 ? 'Item' : 'Items'} to buy`;
    $('purchaseEmpty')?.classList.toggle('hidden', items.length > 0);
    $('clearDoneButton')?.classList.toggle('hidden', !items.some((i) => i.done));

    items.forEach((item) => {
        const li = document.createElement('li');
        if (item.done) li.classList.add('done');

        const left = document.createElement('label');
        left.className = 'purchase-left';
        const checkbox = document.createElement('input');
        checkbox.type = 'checkbox';
        checkbox.checked = Boolean(item.done);
        checkbox.addEventListener('change', () => {
            const all = getData(KEYS.purchases);
            const found = all.find((x) => x.id === item.id);
            if (found) found.done = checkbox.checked;
            if (saveData(KEYS.purchases, all)) renderPurchases();
        });
        const name = document.createElement('span');
        name.className = 'item-name';
        name.textContent = item.name;
        left.append(checkbox, name);

        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'remove';
        remove.textContent = 'Remove';
        remove.addEventListener('click', () => {
            const all = getData(KEYS.purchases).filter((x) => x.id !== item.id);
            if (saveData(KEYS.purchases, all)) renderPurchases();
        });
        li.append(left, remove);
        list.appendChild(li);
    });
}

function setupPurchasePage() {
    renderPurchases();
    $('purchaseForm')?.addEventListener('submit', (event) => {
        event.preventDefault();
        const input = $('purchaseInput');
        const name = input.value.trim();
        if (!name) return;
        if (addPurchaseItem(name)) {
            input.value = '';
            $('purchaseStatus').textContent = `${name} added.`;
            renderPurchases();
            input.focus();
        }
    });
    $('clearDoneButton')?.addEventListener('click', () => {
        const remaining = getData(KEYS.purchases).filter((i) => !i.done);
        if (saveData(KEYS.purchases, remaining)) {
            $('purchaseStatus').textContent = 'Purchased items cleared.';
            renderPurchases();
        }
    });
    // keep open tabs in sync (e.g. item added by voice on the Assistant tab)
    window.addEventListener('storage', (e) => { if (e.key === KEYS.purchases) renderPurchases(); });
}

/* =========================================================
   PAGE INITIALIZATION
   ========================================================= */
/* =========================================================
   PWA: offline support + "Install app" button
   ========================================================= */
function setupPwa() {
    if ('serviceWorker' in navigator && location.protocol !== 'file:') {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Service worker failed:', e));
        });
    }
    // ask the browser not to evict our localStorage when space is low
    try { navigator.storage?.persist?.(); } catch (e) { /* ignore */ }

    const button = $('installButton');
    if (!button) return;
    let deferred = null;
    const standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    if (standalone) return;

    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferred = e;
        button.classList.remove('hidden');
    });
    button.addEventListener('click', async () => {
        if (!deferred) return;
        deferred.prompt();
        await deferred.userChoice.catch(() => {});
        deferred = null;
        button.classList.add('hidden');
    });
    window.addEventListener('appinstalled', () => button.classList.add('hidden'));

    // iPhone/iPad Safari has no install prompt: show the manual steps instead
    const isIos = /iphone|ipad|ipod/i.test(navigator.userAgent);
    if (isIos) {
        button.textContent = '⬇ Add to Home Screen';
        button.classList.remove('hidden');
        button.addEventListener('click', () => alert('On iPhone/iPad: tap the Share icon, then “Add to Home Screen”.'));
    }
}

document.addEventListener('DOMContentLoaded', () => {
    setupPwa();
    if ($('micButton')) setupAssistantPage();
    if ($('customerTable')) {
        setupDashboardPage();
        window.addEventListener('storage', renderDashboard);
    }
    if ($('purchaseList')) setupPurchasePage();
});
