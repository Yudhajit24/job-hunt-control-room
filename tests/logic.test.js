/* Runs the pure data layer against synthetic data. Usage: node tests/logic.test.js */
const assert = require('assert');
const J = require('../site/logic.js');
const DAY = 86400000, now = Date.parse('2026-12-05T12:00:00Z');
const mid = (ms) => (BigInt(ms) << 20n).toString(16);
const iso = (d) => J.localISO(now - d * DAY);

const roles = J.parseRoles([['h'],
  [iso(1), 'Northwind', 'Product Analyst Intern', 'Internship', 'Bengaluru', 'Hiring', 'LinkedIn alert', 'https://example.com/1', '5', '', '', 'Applied', iso(1), 'Easy Apply'],
  [iso(2), 'Contoso', 'APM', 'Full-time', 'Gurugram', 'Hiring', 'Lever', 'https://example.com/2', '4', '', '', 'Needs Yudha', '', 'Keka form requires Current Salary'],
  [iso(3), 'Fabrikam', 'Growth Intern', 'Internship', 'Remote', 'Hiring', 'LinkedIn search', 'https://example.com/3', '3', '', '', 'Shortlisted', '', ''],
  [iso(9), 'Tailspin', 'BizOps Associate', 'Full-time', 'Mumbai', 'Hiring', 'Wellfound', 'https://example.com/4', '4', '', '', 'Applied', iso(8), '']]);
const out = J.parseOutreach([['h'],
  [iso(9), 'Acme Care', 'Nanny service', 'Raised Rs 6 Cr', 'Asha Rao (co-founder)', 'asha.rao@acmecare.example', 'Acme seed', 'Sent', 'firstname guess'],
  [iso(9), 'Globex', 'Delivery network', 'Raised Rs 5 Cr', 'Ravi Kumar (CEO)', 'ravi@globex.example', 'Globex seed', 'Sent', 'Email published on site'],
  [iso(8), 'Initech', 'Hotels', 'Raised $75M', 'Initech team', 'careers@initech.example', 'Initech round', 'Sent', 'published careers inbox'],
  [iso(20), 'Umbrella', 'Clinics', 'Raised Rs 2 Cr', 'Mira Shah (founder)', '', 'Umbrella seed', 'Drafted', 'No published email; To left empty'],
  [iso(20), 'Hooli', 'EMR', 'Raised Rs 5 Cr', 'Dev Patel (founder)', 'dev@hooli.example', 'Hooli round', 'Bounced', 'no published']]);
const t1 = mid(now - 9 * DAY), t2 = mid(now - 9 * DAY + 1000), t3 = mid(now - 8 * DAY);
const sent = J.sentIndex([
  { id: t1, messages: [{ id: t1, sender: J.ME, toRecipients: ['asharao@acmecare.example'], subject: 'Acme seed' }] },
  { id: t2, messages: [{ id: t2, sender: J.ME, toRecipients: ['ravi@globex.example'], subject: 'Globex seed' }] },
  { id: t3, messages: [{ id: t3, sender: J.ME, toRecipients: ['careers@initech.example'], subject: 'Initech round' }] }], now);
const replies = [{ threadId: t2, ref: 'out', row: out[1], at: now - 8 * DAY, cls: 'warm', answered: false, wait: DAY, ana: { intent: 'redirect', needs_reply: true, write_to: ['join@globex.example'], urgency: 2 } }];

const st = J.computeStats({ roles, out, replies, sent, alerts: [], now });
assert.strictEqual(st.roles.applied, 2);
assert.strictEqual(st.roles.needs, 1);
assert.strictEqual(st.out.sent, 3);
assert.strictEqual(st.out.bounced, 1);
assert.strictEqual(st.out.missing, 1);
assert.strictEqual(st.repliedRows.size, 1);
assert.strictEqual(st.medianReplyHours, 24);
assert.strictEqual(J.addrQuality(out[2]), 'generic');
assert.strictEqual(J.addrQuality(out[0]), 'guessed');
assert.strictEqual(J.blockerOf(roles[1].notes), 'Asks current salary or stipend');
assert.strictEqual(J.channelOfOut(out[0]), 'founder');
assert.strictEqual(J.classify('Re: x', 'Please email the team at join@globex.example'), 'warm');
assert.strictEqual(J.classify('Re: x', 'Unfortunately we are not hiring right now.'), 'no');
assert.strictEqual(J.classify('Out of Office Re: x', 'I am away'), 'ooo');

const acts = J.buildActions({ roles, out, replies, sent, store: {}, apollo: {}, now });
const types = acts.map((a) => a.type);
assert.ok(types.includes('redirect'), 'redirect reply is queued');
assert.ok(types.includes('followup'), 'quiet cold email gets a follow-up');
assert.ok(types.includes('fix'), 'bounced and missing addresses are queued');
assert.strictEqual(acts[0].type, 'redirect', 'replies rank first');

const clean = J.cleanAnalysis({ summary: 'Ravi sent you elsewhere', intent: 'redirect', write_to: ['join@globex.example', 'made.up@nowhere.example'] }, ['join@globex.example', 'ravi@globex.example']);
assert.deepStrictEqual(clean.write_to, ['join@globex.example'], 'Claude cannot invent addresses');
assert.deepStrictEqual(J.buildApolloInput({ first_name: {}, last_name: {}, domain: {}, organization_name: {} }, { first: 'Mira', last: 'Shah', company: 'Umbrella', domain: 'umbrella.example' }), { first_name: 'Mira', last_name: 'Shah', organization_name: 'Umbrella', domain: 'umbrella.example' });
assert.strictEqual(J.findEmail({ person: { email: 'careers@x.example' } }), null, 'generic inboxes are never returned');
assert.strictEqual(J.findEmail({ person: { first_name: 'Mira', email: 'mira@umbrella.example', email_status: 'verified' } }).email, 'mira@umbrella.example');
console.log('All logic checks passed.');
