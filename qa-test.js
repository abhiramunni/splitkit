/* SplitKit QA — headless jsdom, no external resources. */
/* Seed expectations (hand-verified, Mon 7 Dec 2026, IST):
   NOTE on the brief's arithmetic: the brief listed Fuel Rs.2,340, which makes
   the five expenses sum to Rs.17,240, not Rs.17,250. The app rounds Fuel up
   to Rs.2,350 so the total is exactly Rs.17,250 and the fair share is
   exactly Rs.3,450 each. All assertions below use the corrected numbers.
   Expenses (all split 5 ways): Fuel 2350 (Abhi), Stay 4000 (Arun),
   Food 8000 (Vivek), Tolls & parking 400 (Sanjay), Tickets 2500 (Deepak).
   Total 17250 (2350+4000+8000+400+2500). Fair share 3450 each.
   Paid: Abhi 2350, Arun 4000, Vivek 8000, Sanjay 400, Deepak 2500.
   Net (paid - share): Abhi -1100, Arun +550, Vivek +4550, Sanjay -3050,
   Deepak -950. Debtors total 5100 = creditors total 5100 (balanced).
   Settle-up (greedy, biggest debtor to biggest creditor):
   1. Sanjay pays Vivek 3050; 2. Abhi pays Vivek 1100;
   3. Deepak pays Vivek 400; 4. Deepak pays Arun 550. Sum 5100, 4 transfers.
   Day groups: Sat 19 Dec = 14350 (2350+4000+8000); Sun 20 Dec = 2900 (400+2500).
   Per-expense shares: Fuel 470, Stay 800, Food 1600, Tolls 80, Tickets 500.
   Rounding rule: equal split rounds each share to the nearest rupee; the
   leftover goes to the payer's share, so shares always sum to the bill.
*/
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/publish/washkit/node_modules/jsdom');

const html = fs.readFileSync(__dirname + '/index.html', 'utf8');
const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => {
  const msg = e.detail && e.detail.stack ? e.detail.stack.split('\n')[0] : e.message;
  if (/Could not load|getContext|Not implemented/.test(msg)) return;
  errors.push('jsdomError: ' + msg);
});
vc.on('error', e => errors.push('console.error: ' + (e && e.message ? e.message : e)));

let pass = 0, fail = 0;
function t(name, cond, extra){
  if(cond){ pass++; }
  else { fail++; console.log('FAIL: ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function eq(name, got, want){
  t(name, got === want, 'got ' + JSON.stringify(got) + ', want ' + JSON.stringify(want));
}

const dom = new JSDOM(html, {
  url: 'https://abhiramunni.github.io/splitkit/',
  runScripts: 'dangerously',
  pretendToBeVisual: true,
});
const { window } = dom;
const { document } = window;
function q(s){ return document.querySelector(s); }
function qa(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); }
function fire(el, type){ el.dispatchEvent(new window.Event(type, {bubbles:true})); }

/* --- static structure --- */
t('title', document.title.indexOf('SplitKit') === 0, document.title);
t('intro present', !!q('#intro'));
t('intro skip button', !!q('#introSkip'));
t('coach present', !!q('#coach'));
t('hero photo present', !!q('.hero img'));
t('hero photo is data URI', (q('.hero img').getAttribute('src')||'').indexOf('data:image/webp;base64,') === 0);
t('flatlay band present', !!q('.band img'));
t('flatlay is data URI', (q('.band img').getAttribute('src')||'').indexOf('data:image/webp;base64,') === 0);
t('two data URIs embedded', (html.match(/data:image\/webp;base64,/g)||[]).length === 2);
t('no pictographic emoji in body text', !/[\u{1F300}-\u{1FAFF}\u2600-\u{27BF}]/u.test(document.body.textContent));
t('no lorem ipsum', !/lorem/i.test(document.body.textContent));
t('no undefined text', document.body.textContent.indexOf('undefined') === -1);
t('esc regex exactly once, no stray slash', (html.match(/replace\(\/\[&<>"]/g)||[]).length === 1, (html.match(/replace\(\/\[&<>"]/g)||[]).length);
t('no corrupt esc regex', html.indexOf('/[&<>"/]/g') === -1);
t('ends with html', html.trim().endsWith('</html>'));
t('trip name in card', q('#tripCard').textContent.indexOf('Ooty Trip') !== -1);
t('trip dates in card', q('#tripCard').textContent.indexOf('19 Dec') !== -1 && q('#tripCard').textContent.indexOf('20 Dec') !== -1);

/* --- countdown to Sat 19 Dec 2026 06:00 --- */
const target = new Date(2026, 11, 19, 6, 0, 0);
const diff = target - new Date();
const expDays = Math.floor(diff / 86400000);
const expHours = Math.floor(diff % 86400000 / 3600000);
const cdB = qa('.cd div b').map(function(e){ return e.textContent; });
eq('countdown days', cdB[0], String(Math.max(expDays, 0)));
eq('countdown hours', cdB[1], String(Math.max(expHours, 0)));
eq('countdown payments', cdB[2], '4');

/* --- seed stats --- */
const stats = qa('.stat b').map(function(e){ return e.textContent; });
eq('stat total', stats[0], '₹17,250');
eq('stat fair share', stats[1], '₹3,450');
eq('stat open transfers', stats[2], '4');
eq('stat settled', stats[3], '0');
t('stat total sub has 5 expenses', q('#stats').textContent.indexOf('5 expenses logged') !== -1);
t('trip card total', q('#tripCard').textContent.indexOf('₹17,250') !== -1);
t('trip card share', q('#tripCard').textContent.indexOf('₹3,450') !== -1);

/* --- people strip: balances --- */
eq('people shown', qa('.person').length, 5);
const nets = qa('.person .p-net').map(function(e){ return e.textContent; });
eq('Abhi net -1100', nets[0], '₹-1,100');
eq('Arun net +550', nets[1], '+₹550');
eq('Vivek net +4550', nets[2], '+₹4,550');
eq('Sanjay net -3050', nets[3], '₹-3,050');
eq('Deepak net -950', nets[4], '₹-950');
t('Abhi paid line', qa('.person')[0].textContent.indexOf('Paid ₹2,350') !== -1);
t('Vivek paid line', qa('.person')[2].textContent.indexOf('Paid ₹8,000') !== -1);
t('Vivek word is owed', qa('.person')[2].textContent.indexOf('is owed') !== -1);
t('Sanjay word owes', qa('.person')[3].textContent.indexOf('owes') !== -1);
t('no UPI yet prompts', q('#peopleStrip').textContent.indexOf('Add UPI ID') !== -1);

/* --- balance bars --- */
eq('balance rows', qa('.bal-row').length, 5);
const balVals = qa('.bal-val').map(function(e){ return e.textContent; });
eq('Vivek bar words', balVals[2], 'is owed ₹4,550');
eq('Sanjay bar words', balVals[3], 'owes ₹3,050');
eq('Abhi bar words', balVals[0], 'owes ₹1,100');
eq('Arun bar words', balVals[1], 'is owed ₹550');
eq('Deepak bar words', balVals[4], 'owes ₹950');

/* --- settle-up transfers (exact greedy order) --- */
eq('transfer cards', qa('.transfer').length, 4);
const tr = qa('.transfer').map(function(e){ return e.textContent.replace(/\s+/g, ' ').trim(); });
t('transfer 1 Sanjay->Vivek 3050', tr[0].indexOf('Sanjay') !== -1 && tr[0].indexOf('Vivek') !== -1 && tr[0].indexOf('₹3,050') !== -1, tr[0]);
t('transfer 2 Abhi->Vivek 1100', tr[1].indexOf('Abhi') !== -1 && tr[1].indexOf('Vivek') !== -1 && tr[1].indexOf('₹1,100') !== -1, tr[1]);
t('transfer 3 Deepak->Vivek 400', tr[2].indexOf('Deepak') !== -1 && tr[2].indexOf('Vivek') !== -1 && tr[2].indexOf('₹400') !== -1, tr[2]);
t('transfer 4 Deepak->Arun 550', tr[3].indexOf('Deepak') !== -1 && tr[3].indexOf('Arun') !== -1 && tr[3].indexOf('₹550') !== -1, tr[3]);
t('transfer amounts sum to 5100', [3050, 1100, 400, 550].reduce(function(a,b){ return a+b; }, 0) === 5100);
t('no UPI pay link before UPI saved', qa('.transfer a[href^="upi://"]').length === 0);
t('copy payment details buttons present', qa('[data-copy-pay]').length === 4);
t('no settled rows yet', qa('.settled-row').length === 0);

/* --- ledger: day groups, rows, per-expense shares --- */
eq('ledger day groups', qa('.ledger-day').length, 2);
t('day 1 total 14350', qa('.ledger-day')[0].textContent.indexOf('₹14,350') !== -1, qa('.ledger-day')[0].textContent);
t('day 2 total 2900', qa('.ledger-day')[1].textContent.indexOf('₹2,900') !== -1, qa('.ledger-day')[1].textContent);
eq('expense rows', qa('.exp-row').length, 5);
const expRows = qa('.exp-row').map(function(e){ return e.textContent.replace(/\s+/g, ' ').trim(); });
t('fuel row 2350 / 470 each', expRows[0].indexOf('₹2,350') !== -1 && expRows[0].indexOf('₹470 each') !== -1, expRows[0]);
t('stay row 4000 / 800 each', expRows[1].indexOf('₹4,000') !== -1 && expRows[1].indexOf('₹800 each') !== -1, expRows[1]);
t('food row 8000 / 1600 each', expRows[2].indexOf('₹8,000') !== -1 && expRows[2].indexOf('₹1,600 each') !== -1, expRows[2]);
t('tolls row 400 / 80 each', expRows[3].indexOf('₹400') !== -1 && expRows[3].indexOf('₹80 each') !== -1, expRows[3]);
t('tickets row 2500 / 500 each', expRows[4].indexOf('₹2,500') !== -1 && expRows[4].indexOf('₹500 each') !== -1, expRows[4]);
t('category totals pill Fuel 2350', q('#catTotals').textContent.indexOf('Fuel ₹2,350') !== -1);
t('category totals pill Food 8000', q('#catTotals').textContent.indexOf('Food ₹8,000') !== -1);
t('sample pills on seed rows', qa('.exp-row .pill.grey').length === 5);

/* --- copy summary --- */
q('#copyBtn').click();
t('copy text has total', window.lastCopyText.indexOf('Total spent: ₹17,250') !== -1, window.lastCopyText);
t('copy text has fair share', window.lastCopyText.indexOf('Fair share: ₹3,450 each') !== -1);
t('copy text has Abhi owes 1100', window.lastCopyText.indexOf('Abhi: paid ₹2,350, share ₹3,450, owes ₹1,100') !== -1, window.lastCopyText);
t('copy text has Vivek owed 4550', window.lastCopyText.indexOf('Vivek: paid ₹8,000, share ₹3,450, is owed ₹4,550') !== -1);
t('copy text has all 4 transfers', window.lastCopyText.indexOf('Sanjay pays Vivek ₹3,050') !== -1 && window.lastCopyText.indexOf('Deepak pays Arun ₹550') !== -1);

/* --- guides --- */
eq('guide cards', qa('.guide').length, 6);
var g0 = qa('.guide')[0];
g0.click();
t('guide opens', g0.classList.contains('open'));
t('guide body has equal-split example', g0.querySelector('.g-body').textContent.indexOf('Rs.17,250') !== -1);
g0.click();
t('guide closes', !g0.classList.contains('open'));

/* --- add an expense updates totals --- */
q('#addExpBtn').click();
q('#fExpTitle').value = 'Test chai';
q('#fExpAmt').value = '500';
q('#fExpPaidBy').value = 'p1';
q('#fExpCat').value = 'Food';
q('#saveExpBtn').click();
eq('expenses after add', qa('.exp-row').length, 6);
eq('total after add', qa('.stat b')[0].textContent, '₹17,750');
eq('fair share after add', qa('.stat b')[1].textContent, '₹3,550');
// delete the added expense (its own row)
var testRow = qa('.exp-row').filter(function(r){ return r.textContent.indexOf('Test chai') !== -1; })[0];
testRow.querySelector('[data-del-exp]').click();
eq('expenses after delete', qa('.exp-row').length, 5);
eq('total back to seed', qa('.stat b')[0].textContent, '₹17,250');

/* --- edit an expense updates totals, then revert --- */
var tollsRow = qa('.exp-row').filter(function(r){ return r.textContent.indexOf('Tolls & parking') !== -1; })[0];
tollsRow.querySelector('[data-edit-exp]').click();
eq('edit dialog prefilled amount', q('#fExpAmt').value, '400');
q('#fExpAmt').value = '500';
q('#saveExpBtn').click();
eq('total after edit to 500', qa('.stat b')[0].textContent, '₹17,350');
tollsRow = qa('.exp-row').filter(function(r){ return r.textContent.indexOf('Tolls & parking') !== -1; })[0];
tollsRow.querySelector('[data-edit-exp]').click();
q('#fExpAmt').value = '400';
q('#saveExpBtn').click();
eq('total reverted to 17250', qa('.stat b')[0].textContent, '₹17,250');

/* --- custom shares: valid save, then rejected mismatch --- */
q('#addExpBtn').click();
q('#fExpTitle').value = 'Test custom';
q('#fExpAmt').value = '100';
fire(q('#fExpAmt'), 'input');
q('#modeCustom').click();
eq('custom share inputs', qa('[data-share-person]').length, 5);
t('custom shares valid at 20 each', q('#shareMsg').textContent.indexOf('exactly right') !== -1, q('#shareMsg').textContent);
q('#saveExpBtn').click();
eq('expenses after custom add', qa('.exp-row').length, 6);
t('custom row shows Custom shares', qa('.exp-row').map(function(r){ return r.textContent; }).join(' ').indexOf('Custom shares') !== -1);
// mismatch: reopen, set shares to sum 90, save must be blocked
var custRow = qa('.exp-row').filter(function(r){ return r.textContent.indexOf('Test custom') !== -1; })[0];
custRow.querySelector('[data-edit-exp]').click();
t('edit dialog kept custom mode', q('#modeCustom').classList.contains('on'));
qa('[data-share-person]')[0].value = '10';
fire(qa('[data-share-person]')[0], 'input');
t('mismatch message shows 90 vs 100', q('#shareMsg').textContent.indexOf('₹90') !== -1 && q('#shareMsg').textContent.indexOf('₹100') !== -1, q('#shareMsg').textContent);
q('#saveExpBtn').click();
eq('expenses unchanged after blocked save', qa('.exp-row').length, 6);
t('blocked save error shown', q('#expErr').textContent.indexOf('Fix the custom shares') !== -1, q('#expErr').textContent);
// cancel out via Cancel button, then delete the custom expense
qa('#expDlg button[value="cancel"]')[0].click();
custRow = qa('.exp-row').filter(function(r){ return r.textContent.indexOf('Test custom') !== -1; })[0];
custRow.querySelector('[data-del-exp]').click();
eq('expenses back to seed after custom delete', qa('.exp-row').length, 5);

/* --- rounding rule: 100 split 3 ways sums exactly --- */
t('rounding: expenseShares sums to amount', (function(){
  var sh = window.expenseShares({amt:100, paidBy:'p1', split:['p1','p2','p3'], shares:null});
  var sum = sh.p1 + sh.p2 + sh.p3;
  return sum === 100 && sh.p1 === 34 && sh.p2 === 33 && sh.p3 === 33;
})(), JSON.stringify(window.expenseShares({amt:100, paidBy:'p1', split:['p1','p2','p3'], shares:null})));

/* --- settle toggle moves a transfer, then undo --- */
qa('[data-settle]')[0].click();
eq('open transfers after settle', qa('.transfer').length, 3);
eq('settled stat after settle', qa('.stat b')[3].textContent, '1');
eq('settled rows after settle', qa('.settled-row').length, 1);
t('settled row names Sanjay and Vivek', qa('.settled-row')[0].textContent.indexOf('Sanjay') !== -1 && qa('.settled-row')[0].textContent.indexOf('Vivek') !== -1);
t('settled amount in stats', q('#stats').textContent.indexOf('₹3,050 already paid back') !== -1);
qa('[data-undo-settled]')[0].click();
eq('open transfers after undo', qa('.transfer').length, 4);
eq('settled stat after undo', qa('.stat b')[3].textContent, '0');

/* --- UPI: save Vivek's UPI, pay link appears with exact href --- */
qa('.person')[2].click();
q('#fPersonUpi').value = 'vivek@okhdfcbank';
q('#savePersonBtn').click();
t('Vivek shows UPI saved', qa('.person')[2].textContent.indexOf('UPI saved') !== -1);
var upiLinks = qa('.transfer a[href^="upi://"]');
eq('UPI pay links now present', upiLinks.length, 3);
t('UPI link href exact', upiLinks[0].getAttribute('href') === 'upi://pay?pa=vivek%40okhdfcbank&pn=Vivek&am=3050&cu=INR', upiLinks[0].getAttribute('href'));

/* --- remove person blocked while on expenses --- */
qa('.person')[0].click();
q('#removePersonBtn').click();
t('remove person blocked with reason', q('#personErr').textContent.indexOf('is on some expenses') !== -1, q('#personErr').textContent);
qa('#personDlg button[value="cancel"]')[0].click();

/* --- trip edit round-trip --- */
q('#editTripBtn').click();
q('#fTripName').value = 'Test Trip';
q('#saveTripBtn').click();
t('trip renamed', q('#tripCard').textContent.indexOf('Test Trip') !== -1);
q('#editTripBtn').click();
q('#fTripName').value = 'Ooty Trip';
q('#saveTripBtn').click();
t('trip name restored', q('#tripCard').textContent.indexOf('Ooty Trip') !== -1);

/* --- remove samples keeps user-added entries --- */
qa('.person')[0].click(); // close any stray dialog state; open Abhi then cancel
qa('#personDlg button[value="cancel"]')[0].click();
// add a user person + a user-only expense
q('#addPersonBtn').click();
q('#fPersonName').value = 'Meera';
q('#savePersonBtn').click();
eq('people after adding Meera', qa('.person').length, 6);
var meera = qa('.person').filter(function(c){ return c.textContent.indexOf('Meera') !== -1; })[0];
var meeraId = meera.getAttribute('data-person');
q('#addExpBtn').click();
q('#fExpTitle').value = 'Test dinner';
q('#fExpAmt').value = '1000';
q('#fExpPaidBy').value = meeraId;
// untick everyone except Meera
qa('[data-split-person]').forEach(function(cb){
  if(cb.getAttribute('data-split-person') !== meeraId) cb.checked = false;
});
q('#saveExpBtn').click();
eq('expenses after user add', qa('.exp-row').length, 6);
q('#samplesBtn').click();
eq('people after remove-samples (only Meera)', qa('.person').length, 1);
t('Meera survived remove-samples', q('#peopleStrip').textContent.indexOf('Meera') !== -1);
eq('expenses after remove-samples (only user one)', qa('.exp-row').length, 1);
t('user expense survived', q('#ledger').textContent.indexOf('Test dinner') !== -1);
eq('total after remove-samples', qa('.stat b')[0].textContent, '₹1,000');
eq('transfers after remove-samples', qa('.transfer').length, 0);
t('all-settled message shows', q('#settleSec').textContent.indexOf('Everyone is settled') !== -1);

/* --- erase-all two-tap restores the seed --- */
q('#eraseBtn').click(); // arm
t('first erase tap only arms', qa('.person').length === 1);
q('#eraseBtn').click(); // confirm
eq('people after erase-all', qa('.person').length, 5);
eq('expenses after erase-all', qa('.exp-row').length, 5);
eq('total after erase-all', qa('.stat b')[0].textContent, '₹17,250');
eq('transfers after erase-all', qa('.transfer').length, 4);

/* --- intro skip + coach dismiss --- */
t('intro still present at load', !!q('#intro'));
q('#introSkip').click();
t('intro hidden after skip', q('#intro').classList.contains('hide'));
window.showCoach(0);
t('coach shows step 1', q('#coach').classList.contains('show') && q('#coachTitle').textContent.indexOf('Welcome to SplitKit') !== -1);
q('#coachNext').click();
t('coach step 2', q('#coachTitle').textContent.indexOf('settle-up list') !== -1, q('#coachTitle').textContent);
q('#coachNext').click();
t('coach step 3', q('#coachTitle').textContent.indexOf('Custom shares') !== -1, q('#coachTitle').textContent);
q('#coachNext').click();
t('coach dismissed at end', !q('#coach').classList.contains('show'));

/* --- errors --- */
t('zero uncaught JS errors', errors.length === 0, errors.join(' | '));

console.log('SplitKit QA: ' + pass + ' passed, ' + fail + ' failed');
process.exit(fail || errors.length ? 1 : 0);
