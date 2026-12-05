{
const J = window.JH;
const SHEET = '12uZaCXKnhRHM-T9r2En1ZVzwLqGW-Q2Q6MIeW3Nfov4';
const PROFILE_DOC = '165J86rteEayEFKlUOSukzhTtqqLUpreB_oIUTq_PmgI';
const GS = 'Google Sheets', GM = 'Gmail', GD = 'Google Drive', AP = 'Apollo.io', CC = 'Claude Code Remote';
const TASKS = [
  { id: 'trig_01CpfymLBruoFANBS93Nku3T', name: 'Funded startups', when: 'Weekdays 10:41 AM' },
  { id: 'trig_01JfVvs2rqe4cdh1HfhN5R8x', name: 'Staffing but for me', when: 'Daily 12:00 PM' },
  { id: 'trig_01YZ2WmNhSmGadkv3ufbNuNW', name: 'LinkedIn alerts', when: 'Mon to Sat 12:36 PM' },
  { id: 'trig_01RNY7kYpcoq8afNefMADHtT', name: 'Job hunt autopilot', when: 'Mon to Sat 6:43 PM' }
];
const TABS = [{ id: 'numbers', label: 'Numbers' }, { id: 'act', label: 'Act now' }, { id: 'redirect', label: 'Redirections' }, { id: 'pipeline', label: 'Pipeline' }];
const ABOUT = [
  'B.Tech in Computer Science and Engineering at Manipal University Jaipur, graduating 2027.',
  'Previously Product & GTM Intern at Recrivio, a background verification startup in Bengaluru.',
  'Earlier internships: Quboid (Product and GTM) and Finaltics (Data Science).',
  'Consulting Director at 180 Degrees Consulting, Head of Finance at Randomize Tech Club, Head of Quizzing at Qureka Quiz Club.',
  'Based in Bengaluru and available to start right away.',
  'Looking for product, growth, BizOps and GTM roles.'
].join('\n- ');
const SIGN = 'Thanks,\nYudhajit Mondal\n+91 8697437492\nlinkedin.com/in/yudhajit-mondal-28a67725b';

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const safeUrl = (u) => (/^https:\/\//i.test(String(u || '').trim()) ? String(u).trim() : '');
const fmtDate = (t) => (t ? new Date(t).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '');
const fmtWhen = (t) => (t ? new Date(t).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '');
const dayStr = (iso) => { const t = J.isoTime(iso); return t ? fmtDate(t) : (iso || ''); };
const ago = (t) => { const d = Math.floor((Date.now() - t) / J.DAY); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : d + ' days ago'; };
const pct = (x) => Math.round((x || 0) * 100) + '%';
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : (b || a + 's'));
const firstOf = (name) => J.splitName(name).first;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* One viewer's conveniences: handled and snoozed items, unsent draft text, Claude's reads, Apollo finds. */
const LS = 'jhcr:v2';
let store = { handled: {}, snooze: {}, drafts: {}, texts: {}, ana: {}, apollo: {}, plan: null, goals: { apps: 20, people: 60 }, today: null, lastSeen: 0, apBudget: 10, apLog: [], apRank: null, names: {} };
try { const raw = localStorage.getItem(LS); if (raw) store = Object.assign(store, JSON.parse(raw)); } catch (e) {}
let saveT = 0;
const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {} }, 150); };

function todayLog() { const d = J.localISO(Date.now()); if (!store.today || store.today.day !== d) store.today = { day: d, drafts: 0, applied: 0, queued: 0, found: 0 }; return store.today; }
function todayParts() { const t = todayLog(), p = []; if (t.drafts) p.push(plural(t.drafts, 'draft') + ' saved'); if (t.applied) p.push(plural(t.applied, 'application') + ' marked'); if (t.queued) p.push(plural(t.queued, 'email') + ' queued'); if (t.found) p.push(plural(t.found, 'address', 'addresses') + ' found'); return p; }
function todayTotal() { const t = todayLog(); return t.drafts + t.applied + t.queued; }
function celebrate(msg) {
  if (msg) toast(msg);
  try { if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return; } catch (e) {}
  const c = document.createElement('div'); c.className = 'confetti';
  const cols = ['#6fd3a5', '#86aaf0', '#f6c56b', '#a9e4cf'];
  for (let i = 0; i < 22; i++) { const q = document.createElement('i'), ang = Math.random() * Math.PI; q.style.setProperty('--dx', (Math.cos(ang) * (120 + Math.random() * 200)).toFixed(0) + 'px'); q.style.setProperty('--dy', (-Math.sin(ang) * (160 + Math.random() * 240)).toFixed(0) + 'px'); q.style.setProperty('--r', (Math.random() * 540 - 270).toFixed(0) + 'deg'); q.style.background = cols[i % cols.length]; q.style.animationDelay = (Math.random() * 0.12).toFixed(2) + 's'; c.appendChild(q); }
  document.body.appendChild(c); setTimeout(() => c.remove(), 1600);
}
function bump(k, msg) { todayLog()[k]++; save(); if (msg) celebrate(msg); }
const S = { roles: null, out: null, alerts: null, sent: null, replies: null, drafts: null, bounces: null, tasks: null, profile: null, err: {}, loading: false, at: 0, tab: 'numbers', ed: {}, busy: {}, q: '', chan: 'all', stat: 'all', actF: 'all', showN: 25, pipeN: 120, undo: null, bulk: null, anaBusy: false, planBusy: false, install: 'unavailable', inApp: false, apProfile: null, apRankBusy: false, editBudget: false, editGoals: false, showRest: false, drill: null, dq: '', dN: 60, adhoc: {} };
let mcp = null, sample = null, desk = null, loadSeq = 0, st = null, actions = [];

function errText(e, server) {
  const sv = (e && e.server) || server || 'The connector';
  switch (e && e.code) {
    case 'needs_reauth': return sv + ' needs reconnecting in claude.ai Settings, Connectors.';
    case 'server_not_connected': return sv + ' is not connected. Add it in claude.ai Settings, Connectors, then refresh.';
    case 'selection_required': return 'You have more than one ' + sv + ' connection. Pick one when Claude asks, then refresh.';
    case 'not_in_manifest': return sv + ' is not allowed for this page yet. Allow it when Claude asks, then refresh.';
    case 'approval_required': return sv + ' needs your approval. Press the button again and allow it.';
    case 'blocked_by_policy': return 'Your organization blocks this ' + sv + ' action.';
    case 'server_unavailable': case 'rate_limited': return sv + ' did not answer in time. Try again in a minute.';
    case 'not_granted': case 'capability_disabled': case 'capability_removed': return 'Open this page in Claude (web or desktop app) to load your data.';
    case 'tool_error': return sv + ' said: ' + String((e && e.message) || 'error').slice(0, 220);
    case 'apollo_error': return /INACCESSIBLE|ENDPOINT_ACCESS_DENIED/i.test(e.apolloCode || '') ? 'Your Apollo plan does not include people search, so Apollo needs a name. Type a founder or hiring person\'s name and press Find email.' : 'Apollo said: ' + String(e.message || '').slice(0, 200);
    case 'consent_required': return sv + ' is not allowed for this page yet. Press the button again and allow it when Claude asks.';
    default:
      if (/apollo/i.test(sv)) return 'Apollo is not fully connected yet. Finish signing in to Apollo in claude.ai Settings, Connectors, then press Find again and allow it for this page.';
      return sv + ': ' + String((e && e.message) || e || 'something went wrong').slice(0, 220);
  }
}
let toastT = 0;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => { t.hidden = true; }, 5000); }

async function cap(name) { try { return (await (window.claude && window.claude.use ? window.claude.use(name) : null)) || null; } catch (e) { return null; } }
async function call(server, tool, input, opt) {
  opt = opt || {};
  if (!mcp) throw { code: 'not_granted', server };
  const cache = opt.write ? false : opt.fresh ? { refresh: true, staleTime: 0, gcTime: 600000 } : { staleTime: 120000, gcTime: 600000 };
  const r = await mcp.callTool(server, tool, input, { cache });
  return r && 'payload' in r ? r.payload : r;
}
async function read(server, tool, input, fresh) {
  try { return await call(server, tool, input, { fresh }); }
  catch (e) { if (!(e && e.retryable)) throw e; await sleep(Math.min(e.retryAfterMs || 1200 + Math.random() * 1200, 8000)); return await call(server, tool, input, { fresh }); }
}
async function askClaude(prompt, tier) {
  if (!sample) throw { code: 'no_claude' };
  const r = await sample(prompt, { modelTier: tier || 'default' });
  return String((r && r.text) || '').trim();
}
function claudeErr(e) {
  const c = e && e.code;
  if (c === 'no_claude') return 'Claude is only available when this page is open in Claude.';
  if (c === 'not_granted') return 'Claude is not allowed for this page. Allow it when asked, then refresh.';
  if (c === 'rate_limited') return 'Claude is busy. Wait a minute and try again.';
  return 'Claude could not do this: ' + String((e && e.message) || 'error').slice(0, 160);
}

/* ================= loading ================= */
async function loadAll(fresh) {
  const seq = ++loadSeq;
  S.loading = true; S.err = {};
  render();
  const side = [loadTasks(fresh, seq), loadDrafts(fresh, seq), loadBounces(fresh, seq)];
  const [ro, ou, al] = await Promise.allSettled([
    read(GS, 'get_values', { spreadsheetId: SHEET, range: 'Roles!A1:N4000' }, fresh),
    read(GS, 'get_values', { spreadsheetId: SHEET, range: "'Founder Outreach'!A1:I3000" }, fresh),
    read(GS, 'get_values', { spreadsheetId: SHEET, range: "'LinkedIn Alerts Log'!A1:G6000" }, fresh)
  ]);
  if (seq !== loadSeq) return;
  if (ro.status === 'fulfilled') S.roles = J.parseRoles(ro.value && ro.value.values); else S.err.sheet = errText(ro.reason, GS);
  if (ou.status === 'fulfilled') S.out = J.parseOutreach(ou.value && ou.value.values); else S.err.sheet = errText(ou.reason, GS);
  S.alerts = al.status === 'fulfilled' ? J.parseAlerts(al.value && al.value.values) : [];
  S.at = Date.now();
  render();
  await loadMail(fresh, seq);
  await Promise.allSettled(side);
  if (seq !== loadSeq) return;
  S.loading = false;
  render();
  loadApolloProfile();
  if (S.replies && sample) { await analyzeReplies(); await autoDraftTop(); await makePlan(false); await rankApolloWithClaude(false); }
}
async function searchAll(query, pages, fresh, view) {
  let token = '', threads = [];
  for (let i = 0; i < pages; i++) {
    const input = { query, view: view || 'THREAD_VIEW_MINIMAL', pageSize: 50 };
    if (token) input.pageToken = token;
    const p = await read(GM, 'search_threads', input, fresh);
    threads = threads.concat((p && p.threads) || []);
    token = (p && p.nextPageToken) || '';
    if (!token) break;
  }
  return threads;
}
function lastInbound(t) {
  const inbound = (t.messages || []).filter((m) => !J.isMe(m.sender));
  return inbound.length ? inbound.reduce((a, m) => (J.idTime(m.id) > J.idTime(a.id) ? m : a)) : null;
}
async function loadMail(fresh, seq) {
  try {
    const sent = await searchAll('in:sent newer_than:30d', 12, fresh);
    if (seq !== loadSeq) return;
    S.sent = J.sentIndex(sent, Date.now());
    render();
  } catch (e) { S.err.mail = errText(e, GM); render(); return; }
  try {
    const cands = new Map();
    if (S.out) {
      const dm = J.outreachDomains(S.out), keys = [...dm.keys()];
      for (let i = 0; i < keys.length; i += 20) {
        const q = 'newer_than:45d -in:sent -from:' + J.ME + ' -from:mailer-daemon from:(' + keys.slice(i, i + 20).join(' OR ') + ')';
        for (const t of await searchAll(q, 2, fresh)) {
          const m = lastInbound(t); if (!m) continue;
          const row = J.rowForSender(dm, m.sender);
          if (row && !cands.has(t.id)) cands.set(t.id, { kind: 'Cold email', ref: 'out', row });
        }
      }
    }
    if (S.roles) {
      const q = 'newer_than:30d -in:sent -from:linkedin.com -category:promotions -category:social (interview OR assignment OR shortlisted OR "next steps" OR "next round" OR unfortunately OR "moving forward" OR "your application")';
      for (const t of await searchAll(q, 2, fresh)) {
        if (cands.has(t.id)) continue;
        const m = lastInbound(t); if (!m) continue;
        const row = J.matchCompany(S.roles, (m.subject || '') + ' ' + m.sender, J.domainOf(m.sender));
        if (row) cands.set(t.id, { kind: 'Application', ref: 'roles', row });
      }
    }
    const ids = [...cands.keys()], reps = [];
    let k = 0;
    const worker = async () => { while (k < ids.length) { const id = ids[k++]; try { const th = await read(GM, 'get_thread', { threadId: id, messageFormat: 'PLAIN_TEXT' }, fresh); const rep = buildReply(th, cands.get(id)); if (rep) reps.push(rep); } catch (e) {} } };
    await Promise.all([worker(), worker(), worker(), worker()]);
    if (seq !== loadSeq) return;
    reps.sort((a, b) => b.at - a.at);
    reps.forEach(attachAnalysis);
    S.replies = reps;
    const newOnes = reps.filter((r) => J.humanReply(r) && !r.answered && r.at > (store.lastSeen || 0));
    if (store.lastSeen && newOnes.length) setTimeout(() => toast(newOnes.length === 1 ? 'New since last time: a reply from ' + (newOnes[0].fromName || newOnes[0].from) + ' at ' + newOnes[0].company + '.' : 'New since last time: ' + newOnes.length + ' replies. They are at the top of Act now.'), 600);
    store.lastSeen = Date.now(); save();
  } catch (e) { S.err.replies = errText(e, GM); }
  render();
}
function buildReply(th, c) {
  const msgs = ((th && th.messages) || []).slice().sort((a, b) => J.idTime(a.id) - J.idTime(b.id));
  const inbound = msgs.filter((m) => !J.isMe(m.sender));
  if (!inbound.length) return null;
  const last = inbound[inbound.length - 1], lastAll = msgs[msgs.length - 1];
  const dn = (last.addressDisplayNames || []).find((a) => J.norm(a.emailAddress) === J.norm(last.sender));
  const people = new Set();
  msgs.forEach((m) => [m.sender, ...(m.toRecipients || []), ...(m.ccRecipients || [])].forEach((e) => e && people.add(String(e).toLowerCase())));
  const allText = msgs.map((m) => m.plaintextBody || m.snippet || '').join('\n');
  const sentAt = J.isMe(msgs[0].sender) ? J.idTime(msgs[0].id) : 0, firstIn = J.idTime(inbound[0].id);
  return {
    threadId: th.id || last.threadId, kind: c.kind, ref: c.ref, row: c.row, company: J.shortCo(c.row.company),
    from: last.sender, fromName: (dn && dn.displayName) || '', subject: last.subject || '', at: J.idTime(last.id) || Date.parse(last.date) || 0,
    lastInboundId: last.id, body: J.stripQuoted(last.plaintextBody || last.snippet || ''), cls: J.classify(last.subject, last.plaintextBody || last.snippet || ''),
    answered: J.isMe(lastAll.sender), url: safeUrl(last.viewUrl || th.viewUrl), msgs, wait: sentAt && firstIn > sentAt ? firstIn - sentAt : null, people: [...people], allowed: [...new Set([...people, ...J.emails(allText)])], ana: null
  };
}
async function loadTasks(fresh, seq) {
  try {
    const p = await read(CC, 'list_triggers', { limit: 100 }, fresh);
    if (seq !== loadSeq) return;
    const list = (p && (p.data || p.triggers)) || [];
    S.tasks = TASKS.map((t) => Object.assign({}, t, { info: list.find((x) => x.id === t.id) || null }));
  } catch (e) { S.tasks = null; S.err.tasks = errText(e, CC); }
  renderTop();
}
async function loadDrafts(fresh, seq) {
  try {
    let token = '', list = [];
    for (let i = 0; i < 6; i++) {
      const input = { pageSize: 50, view: 'DRAFT_VIEW_FULL' }; if (token) input.pageToken = token;
      const p = await read(GM, 'list_drafts', input, fresh);
      for (const d of (p && p.drafts) || []) { const m = d.message || d; list.push({ id: d.id, threadId: d.threadId || m.threadId || '', to: [...(m.toRecipients || d.toRecipients || []), ...(m.ccRecipients || d.ccRecipients || [])], subject: m.subject || d.subject || '', at: Date.parse(m.date || d.date || '') || J.idTime(m.id || '') || 0 }); }
      token = (p && p.nextPageToken) || '';
      if (!token) break;
    }
    if (seq === loadSeq) S.drafts = list;
  } catch (e) { S.drafts = null; }
}
async function loadBounces(fresh, seq) {
  try {
    const ts = await searchAll('from:mailer-daemon newer_than:30d', 3, fresh, 'THREAD_VIEW_MINIMAL');
    const at = [];
    ts.forEach((t) => (t.messages || []).forEach((m) => { if (/mailer-daemon|postmaster/i.test(m.sender || '')) at.push({ at: J.idTime(m.id), threadId: t.id, subject: m.subject || 'Delivery failure' }); }));
    if (seq === loadSeq) S.bounces = at;
  } catch (e) { S.bounces = null; }
}
async function loadProfile() {
  if (S.profile || S.busy.profile) return;
  S.busy.profile = true;
  try {
    const p = await read(GD, 'read_file_content', { fileId: PROFILE_DOC }, false);
    const text = typeof p === 'string' ? p : (p && (p.content || p.text || p.body || (p.file && p.file.content))) || JSON.stringify(p || '');
    S.profile = { text: String(text).replace(/\n{3,}/g, '\n\n').trim() };
  } catch (e) { S.profile = { err: errText(e, GD) }; }
  S.busy.profile = false;
  if (S.tab === 'redirect') renderView();
}

/* ================= Claude: read replies, plan the day ================= */
function attachAnalysis(r) { const a = store.ana[r.threadId]; r.ana = a && a.sig === r.lastInboundId ? a.v : null; }
async function analyzeReplies() {
  const todo = (S.replies || []).filter((r) => !r.ana).slice(0, 15);
  if (!todo.length) return;
  S.anaBusy = true; render();
  const lines = todo.map((r, i) => {
    const conv = r.msgs.slice(-4).map((m) => (J.isMe(m.sender) ? 'Yudhajit' : m.sender) + ' to ' + [...(m.toRecipients || []), ...(m.ccRecipients || [])].join(', ') + ':\n' + J.stripQuoted(m.plaintextBody || m.snippet || '').slice(0, 900)).join('\n\n');
    return '### id=' + i + ' | company: ' + r.company + ' | type: ' + r.kind + '\n' + conv;
  }).join('\n\n');
  const prompt = 'You read replies to Yudhajit Mondal\'s job-hunt emails (cold emails to founders and job applications) and say what each one means and what he should do next.\n\nReturn ONLY a JSON array, one object per reply, with:\n"id": the id number given,\n"summary": one plain sentence on what they said (under 20 words, no dashes),\n"intent": one of "interview","call","redirect","forwarded","asks_for_info","positive","rejection","auto_reply","other". Use "redirect" when they tell him to write to a different address or person, "forwarded" when they loop in or pass him to a colleague in the thread,\n"needs_reply": true if he should write back or write to someone,\n"next_step": what he should do, as an instruction under 14 words, naming the exact address if there is one,\n"write_to": email addresses he should write to next, copied exactly from the text or recipients, only if different from the person who replied, else [],\n"urgency": 1 for today, 2 for this week, 3 for no rush.\n\nReplies:\n\n' + lines;
  try {
    const arr = J.parseJSONArray(await askClaude(prompt, 'default')) || [];
    for (const o of arr) {
      const r = todo[Number(o && o.id)];
      if (!r) continue;
      const v = J.cleanAnalysis(o, r.allowed);
      if (v) { store.ana[r.threadId] = { sig: r.lastInboundId, v }; r.ana = v; }
    }
    save();
  } catch (e) { S.err.claude = claudeErr(e); }
  S.anaBusy = false;
  render();
}
function planSig() { return J.localISO(Date.now()) + ':' + actions.slice(0, 12).map((a) => a.key).join(','); }
async function makePlan(force) {
  if (!sample || !st) return;
  const sig = planSig();
  if (!force && store.plan && store.plan.sig === sig) return;
  S.planBusy = true; renderView();
  const top = actions.slice(0, 12).map((a) => '- ' + J.ACTION_LABEL[a.type] + ': ' + a.company + ' (' + whyText(a).slice(0, 140) + ')').join('\n');
  const facts = 'Cold emails sent: ' + st.out.sent + ', bounced: ' + st.out.bounced + ', never sent: ' + st.out.unsent + ', queued: ' + st.out.queued + ', reply rate ' + pct(st.replyRate) + ', bounce rate ' + pct(st.bounceRate) + '. Roles found: ' + st.roles.total + ', applied: ' + st.roles.applied + ', waiting: ' + st.roles.waiting + ', need him to apply by hand: ' + st.roles.needs + '. Follow-ups due: ' + actions.filter((a) => a.type === 'followup').length + '. Emails sent in the last 7 days: ' + st.sent7 + '.';
  const prompt = 'You are the chief of staff for Yudhajit, a final-year student hunting for product, growth and ops roles. Using only the facts and queue below, write today\'s plan: exactly 3 numbered lines, each under 22 words, most valuable first, naming companies where it matters. Plain words, no dashes, no preamble.\n\nFacts: ' + facts + '\n\nQueue (highest priority first):\n' + top;
  try {
    const text = await askClaude(prompt, 'quick');
    const lines = text.split('\n').map((l) => J.cleanDashes(l.replace(/^\s*(\d+[.)]|[-*])\s*/, '').trim())).filter(Boolean).slice(0, 3);
    if (lines.length) { store.plan = { sig, lines, at: Date.now() }; save(); }
  } catch (e) { S.err.plan = claudeErr(e); }
  S.planBusy = false;
  renderView();
}

/* ================= derived ================= */
function derive() {
  st = S.roles ? J.computeStats({ roles: S.roles, out: S.out || [], replies: S.replies || [], sent: S.sent, alerts: S.alerts || [], drafts: S.drafts ? S.drafts.length : null, bounces: S.bounces, now: Date.now() }) : null;
  actions = S.roles ? J.buildActions({ roles: S.roles, out: S.out || [], replies: S.replies || [], sent: S.sent, store, apollo: store.apollo, now: Date.now() }) : [];
}
function countType(t) { return actions.filter((a) => a.type === t).length; }

/* ================= render ================= */
function render() { derive(); renderTop(); renderTabs(); renderView(); badge(actions.filter((a) => a.type === 'reply' || a.type === 'redirect').length + (st ? st.roles.needs : 0)); }

function renderTop() {
  let h = 'Loading your job hunt', sub = 'Reading your tracker, Gmail and task runs.';
  if (S.err.sheet && !S.roles) { h = 'Could not read your tracker yet'; sub = S.err.sheet; }
  else if (st) {
    const rep = countType('reply') + countType('redirect');
    h = 'You reached ' + plural(st.coldWeek, 'person', 'people') + ' and sent ' + plural(st.appliedWeek, 'application') + ' this week' + (S.replies && rep ? ', with ' + plural(rep, 'conversation') + ' to pick up' : '');
    sub = st.out.sent + ' people reached so far' + (S.replies ? ' and ' + st.humanReplies + ' wrote back' + (st.replyRate >= 0.03 ? ', a reply rate in the normal range for cold email' : '') : '') + '. ' + st.roles.applied + ' applications sent, ' + st.roles.needs + ' ready for you to finish.';
  }
  $('headline').textContent = h;
  $('sub').textContent = sub;
  $('fresh').textContent = S.loading ? 'Updating' : S.anaBusy ? 'Claude is reading replies' : S.at ? 'Updated ' + new Date(S.at).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }) : '';
  $('refresh').disabled = S.loading || !mcp;
  const ib = $('install');
  ib.hidden = !(S.install === 'available' || (S.install === 'installed' && desk && desk.install && desk.install.open));
  ib.textContent = S.install === 'installed' ? 'Open app' : 'Install as app';
  $('scene').innerHTML = sceneHTML();
  $('tasks').innerHTML = (S.tasks || TASKS).map((t) => {
    const i = t.info, lr = i && i.last_run;
    const ok = lr && /SUCCEEDED/.test(lr.status || ''), bad = lr && /FAIL|ERROR|TIMEOUT|CANCEL/.test(lr.status || '');
    const last = !S.tasks ? (S.err.tasks ? 'Run status unavailable' : 'Checking runs') : !i ? 'Not found' : !i.enabled ? 'Paused' : lr ? (ok ? 'Last ran ' : bad ? 'Needs a look, ' : 'Last run ') + fmtWhen(Date.parse(lr.finished_at || lr.fired_at)) : 'No runs yet';
    const next = i && i.enabled && i.next_run_at ? 'Next ' + fmtWhen(Date.parse(i.next_run_at)) : t.when;
    return '<div class="task"><b><span class="dot' + (ok ? ' ok' : bad ? ' bad' : '') + '"></span>' + esc(t.name) + '</b>' + esc(last) + '<br>' + esc(next) + '</div>';
  }).join('');
}
function sceneHTML() {
  const g = store.goals || { apps: 20, people: 60 };
  const pa = st ? Math.min(1, st.appliedWeek / Math.max(1, g.apps)) : 0, pp = st ? Math.min(1, st.coldWeek / Math.max(1, g.people)) : 0;
  const p = st ? (pa + pp) / 2 : 0, cy = (122 - p * 82).toFixed(1), glow = (0.18 + p * 0.5).toFixed(2);
  const trees = [[48, 147], [62, 150], [330, 146], [346, 149], [362, 145]].map(([x, y]) => '<path d="M' + x + ' ' + (y - 16) + ' l7 16 h-14 z" fill="#2c7a5f"/><rect x="' + (x - 1) + '" y="' + y + '" width="2" height="4" fill="#245f4a"/>').join('');
  let h = '<svg viewBox="0 0 400 175" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Hills with a sun that rises as this week\'s goals fill up">' +
    '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#15495a"/><stop offset="1" stop-color="#3f8c86"/></linearGradient><radialGradient id="glow"><stop offset="0" stop-color="#f6c56b" stop-opacity="' + glow + '"/><stop offset="1" stop-color="#f6c56b" stop-opacity="0"/></radialGradient></defs>' +
    '<rect width="400" height="175" fill="url(#sky)"/><circle cx="292" cy="' + cy + '" r="95" fill="url(#glow)"/><circle cx="292" cy="' + cy + '" r="22" fill="#f6c56b"/>' +
    '<path d="M0 112 C60 92 120 98 180 108 S300 90 400 104 V175 H0Z" fill="#2b6f73"/>' +
    '<path d="M0 130 C70 114 140 118 210 130 S330 116 400 126 V175 H0Z" fill="#2e8670"/>' +
    '<path d="M0 150 C80 138 160 144 240 152 S350 142 400 148 V175 H0Z" fill="#3c9e7c"/>' + trees +
    '<path d="M150 175 C170 160 200 158 214 150 S236 136 226 130" fill="none" stroke="#e9f3ec" stroke-opacity=".55" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round"/>' +
    (p >= 1 ? '<path d="M226 130 V112" stroke="#fff" stroke-width="2"/><path d="M226 112 l14 4 l-14 4 z" fill="#f6c56b"/>' : '') + '</svg>';
  h += '<div class="goals">';
  if (S.editGoals) h += '<div class="goal-ed"><label>Applications a week<input id="g-apps" type="number" min="1" max="500" value="' + esc(g.apps) + '"></label><label>People reached a week<input id="g-people" type="number" min="1" max="2000" value="' + esc(g.people) + '"></label><button type="button" data-act="goals-save">Save goals</button></div>';
  else {
    const row = (label, v, goal, frac) => '<div class="goal"><span>' + esc(label) + '</span><span class="gt"><i style="width:' + (frac * 100).toFixed(1) + '%"></i></span><b>' + esc(v) + (goal != null ? ' of ' + esc(goal) : '') + '</b></div>';
    h += row('Applications', st ? st.appliedWeek : '...', g.apps, pa) + row('People reached', st ? st.coldWeek : '...', g.people, pp) + row('Active days', st ? st.activeDays : '...', st ? st.daysElapsed : 7, st ? Math.min(1, st.activeDays / st.daysElapsed) : 0);
    h += '<div class="goal" style="grid-template-columns:1fr auto"><span>' + esc(p >= 1 ? 'Both weekly goals met. The sun is all the way up.' : 'The sun rises as you get closer to this week\'s goals.') + '</span><button type="button" data-act="goals" style="min-height:36px;font-size:14px">Edit goals</button></div>';
  }
  return h + '</div>';
}
function renderTabs() {
  const n = { numbers: '', act: st ? actions.length : '', redirect: st ? st.roles.needs + countType('redirect') : '', pipeline: st ? st.roles.total + st.out.total : '' };
  const hot = { act: actions.some((a) => a.type === 'reply' || a.type === 'redirect'), redirect: st && st.roles.needs > 0 };
  $('tabs').innerHTML = TABS.map((t) => '<button class="tab" role="tab" type="button" data-tab="' + t.id + '" aria-selected="' + (S.tab === t.id) + '">' + esc(t.label) + (n[t.id] !== '' ? ' <span class="n' + (hot[t.id] ? ' hot' : '') + '">' + n[t.id] + '</span>' : '') + '</button>').join('');
}
function renderView() {
  const v = $('view');
  if (!S.roles) { v.innerHTML = S.err.sheet ? '<div class="empty">' + esc(S.err.sheet) + '</div>' : '<p class="busy">Loading your tracker</p>'; return; }
  const fn = { numbers: viewNumbers, act: viewAct, redirect: viewRedirect, pipeline: viewPipeline }[S.tab] || viewNumbers;
  v.innerHTML = fn();
}

/* ---------- Numbers ---------- */
function tile(v, label, small, cls, drill) { const tag = drill ? 'button' : 'div'; return '<' + tag + (drill ? ' type="button" data-drill="' + esc(drill) + '"' : '') + ' class="tile' + (cls ? ' ' + cls : '') + '"><b>' + esc(v) + '</b><span>' + esc(label) + '</span>' + (small ? '<small>' + esc(small) + '</small>' : '') + '</' + tag + '>'; }
function bars(rows, opts) {
  opts = opts || {};
  const max = Math.max(1, ...rows.map((r) => r.v));
  if (!rows.length) return '<p class="meta">Nothing yet.</p>';
  return rows.map((r) => { const d = opts.drill ? opts.drill(r) : r.d; const tag = d && r.v ? 'button' : 'div'; return '<' + tag + (tag === 'button' ? ' type="button" data-drill="' + esc(d) + '"' : '') + ' class="bar ' + (r.c || opts.c || '') + '"><span>' + esc(r.k) + '</span><span class="bt"><i style="width:' + (r.v / max * 100).toFixed(1) + '%"></i></span><b>' + r.v + '</b></' + tag + '>'; }).join('');
}
const dots = (ready, v) => (ready ? v : '...');
function hrs(h) { if (h == null) return '...'; return h < 48 ? Math.round(h) + ' h' : (h / 24).toFixed(1) + ' days'; }
function viewNumbers() {
  if (S.drill) return viewDrill();
  const o = st.out, r = st.roles, mail = !!S.sent, reps = !!S.replies;
  let h = '<h2>The whole hunt in numbers</h2><p class="lede">Wins first, then every count behind them, live from your tracker, Gmail and the four tasks. Click any number, bar or day to open what is behind it and take the next small step. Amber marks things waiting on you.</p>';
  const win = (v, label, small, drill) => '<button type="button" class="win" data-drill="' + esc(drill) + '"><b>' + esc(v) + '</b><span>' + esc(label) + '</span><small>' + esc(small) + '</small></button>';
  h += '<div class="wins">' + win(o.sent, 'People reached', 'cold emails delivered so far', 'sent') + win(dots(reps, st.humanReplies), 'Conversations started', 'people who wrote back', 'replies') + win(r.applied, 'Applications sent', st.applied7 + ' in the last 7 days', 'applied') + win(dots(reps, st.warmLeads), 'Warm leads', 'calls, interest, intros and pointers', 'replies') + '</div>';
  h += '<div class="miles">' + st.milestones.map((m) => (m.got.length ? '<span class="mile">\u2713 ' + m.got[m.got.length - 1] + ' ' + esc(m.got[m.got.length - 1] === 1 ? m.label.replace('people reached', 'person reached').replace(/s$/, '') : m.label) + '</span>' : '') + (m.next ? '<span class="mile next">' + (m.next - m.value) + ' more to ' + m.next + ' ' + esc(m.label) + '</span>' : '')).join('') + '</div>';
  const tp = todayParts();
  if (tp.length) h += '<p class="today">Today so far: <b>' + esc(tp.join(', ')) + '</b></p>';
  h += '<h3 class="h3">Emails</h3><div class="tiles">' +
    tile(o.sent, 'Cold emails sent', dots(mail, st.cold7 + ' in the last 7 days'), '', 'sent') +
    tile(dots(mail, st.sentToday), 'Sent today', 'all mail from your Gmail', '', 'today') +
    tile(o.queued, 'In the queue', 'the noon run sends these next', '', 'queued') +
    tile(dots(st.drafts != null, st.drafts), 'Drafts in Gmail', 'written, waiting for you to send', '', 'drafts') +
    tile(o.bounced, 'Need a new address', 'bounced; Apollo can find the right person', o.bounced ? 'hot' : '', 'bounced') +
    tile(o.missing, 'Waiting for an address', 'not sent yet', o.missing ? 'hot' : '', 'missing') +
    tile(dots(reps, st.humanReplies), 'Replies from people', dots(reps, st.replies - st.humanReplies + ' auto-replies on top'), '', 'replies') +
    tile(dots(reps, pct(st.replyRate)), 'Reply rate', st.replyRate >= 0.03 ? 'in the normal 3 to 5% range for cold email' : 'cold email usually runs 3 to 5%; follow-ups lift it', 'ok', 'outcome:silent') +
    tile(pct(st.bounceRate), 'Bounce rate', 'aim for under 2%; Apollo addresses help', '', 'bounced') +
    tile(dots(reps && mail, hrs(st.medianReplyHours)), 'Median time to reply', 'from your email to their first answer', '', 'wait') +
    tile(dots(mail && reps, countType('followup')), 'Follow-ups due', 'sent 5 to 21 days ago, no reply', '', 'followups') +
    tile(dots(st.bounces30 != null, st.bounces30), 'Returned emails, 30 days', 'bounce notices in Gmail', '', 'failures') +
    '</div>';
  h += '<h3 class="h3">Applications</h3><div class="tiles">' +
    tile(r.total, 'Roles found', st.found7 + ' this week', '', 'roles') +
    tile(r.applied, 'Applied', st.applied7 + ' this week', 'ok', 'applied') +
    tile(st.appliedLinkedIn, 'Via LinkedIn', 'Easy Apply and LinkedIn links', '', 'via:linkedin') +
    tile(st.appliedCompany, 'Via company sites', 'ATS pages and boards', '', 'via:company') +
    tile(r.waiting, 'Waiting to apply', 'shortlisted, not submitted yet', '', 'waiting') +
    tile(r.needs, 'Ready for you to finish', 'forms Claude could not submit', r.needs ? 'hot' : '', 'tab:redirect') +
    tile(r.closed, 'Closed or skipped', 'dead postings and passes', '', 'closed') +
    tile(dots(reps, st.repliedRoleRows.size), 'Application replies', 'recruiters writing back', '', 'appreplies') +
    tile(st.alerts.total, 'LinkedIn alerts read', st.alerts.short + ' shortlisted', '', 'alerts') +
    tile(st.alerts.skipped, 'Alerts skipped', 'did not fit your rules', '', 'askip') +
    '</div>';
  const d = st.days, mx = Math.max(1, ...d.map((x) => Math.max(x.emails, x.apps, x.bounces)));
  const ht = (v) => (v ? Math.max(2, v / mx * 100) : 0).toFixed(1) + '%';
  const busiest = d.reduce((a, x) => (x.emails + x.apps > a.emails + a.apps ? x : a), d[0]);
  h += '<h3 class="h3">Last 14 days</h3><div class="chart"><div class="legend"><span><i style="background:var(--blue)"></i>Emails sent</span><span><i style="background:var(--okc)"></i>Applications</span><span><i style="background:var(--hot)"></i>Bounces</span><span>Figures above bars: emails / applications. Click a day to see it.</span></div>' +
    '<div class="dv">' + d.map((x) => '<span>' + (x.emails + x.apps ? x.emails + '/' + x.apps : '') + '</span>').join('') + '</div>' +
    '<div class="days">' + d.map((x) => '<div class="day" role="button" tabindex="0" data-drill="day:' + x.key + '" title="' + esc(fmtDate(x.t) + ': ' + x.emails + ' emails (' + x.cold + ' cold), ' + x.apps + ' applications, ' + x.bounces + ' bounces') + '"><i style="height:' + ht(x.emails) + '"></i><i class="a" style="height:' + ht(x.apps) + '"></i><i class="b" style="height:' + ht(x.bounces) + '"></i></div>').join('') + '</div>' +
    '<div class="dl">' + d.map((x) => '<span>' + esc(new Date(x.t).getDate()) + '</span>').join('') + '</div>' +
    '<p class="meta" style="margin-top:8px">' + (busiest.emails + busiest.apps ? 'Busiest day: ' + esc(fmtDate(busiest.t)) + ' with ' + busiest.emails + ' emails and ' + busiest.apps + ' applications.' : 'No activity logged in the last 14 days.') + (mail ? '' : ' Email counts load from Gmail.') + '</p></div>';
  const ch = st.channels, rate = (a, b) => (b ? Math.round(a / b * 100) + '%' : '0%');
  const cell = (k, m, v, hot) => (v ? '<button type="button" class="lnk' + (hot ? ' hot' : '') + '" data-drill="chan:' + k + '|' + m + '">' + v + '</button>' : '0');
  h += '<h3 class="h3">By channel</h3><div class="scroll"><table class="t stack"><thead><tr><th>Channel</th><th class="num">Found or logged</th><th class="num">Done</th><th class="num">In the queue</th><th class="num">Stuck</th><th class="num">Replied</th><th class="num">Reply rate</th></tr></thead><tbody>' +
    ['linkedin', 'company', 'founder', 'appmail'].map((k) => { const x = ch[k]; return '<tr><td data-l="Channel"><b>' + esc(J.CHANNEL_LABEL[k]) + '</b></td><td class="num" data-l="Found or logged">' + cell(k, 'found', x.found) + '</td><td class="num" data-l="Done">' + cell(k, 'done', x.done) + '</td><td class="num" data-l="In the queue">' + cell(k, 'waiting', x.waiting) + '</td><td class="num" data-l="Stuck">' + cell(k, 'stuck', x.stuck, true) + '</td><td class="num" data-l="Replied">' + (reps ? cell(k, 'replied', x.replied) : '...') + '</td><td class="num" data-l="Reply rate">' + dots(reps, rate(x.replied, x.done)) + '</td></tr>'; }).join('') +
    '</tbody></table></div><p class="meta" style="margin-top:6px">Done means applied for applications and sent for emails. Stuck means needs you, bounced or no address.</p>';
  const qRows = st.quality.map((x) => '<tr><td><button type="button" class="lnk" data-drill="quality:' + x.k + '">' + esc(J.QUALITY_LABEL[x.k] || x.k) + '</button></td><td class="num">' + x.n + '</td><td class="num">' + rate(x.bounced, x.n) + '</td><td class="num">' + dots(reps, rate(x.replied, x.n - x.bounced)) + '</td></tr>').join('');
  h += '<h3 class="h3">Where it works and where it leaks</h3><div class="mm">' +
    '<div class="panel"><h3>What happened to each cold email</h3>' + bars(st.outcome, { drill: (x) => 'outcome:' + x.code }) + '</div>' +
    '<div class="panel"><h3>Address quality</h3><table class="t"><thead><tr><th>Address type</th><th class="num">Emails</th><th class="num">Bounced</th><th class="num">Replied</th></tr></thead><tbody>' + qRows + '</tbody></table><p class="meta" style="margin-top:8px">' + (st.genericSent ? st.genericSent + ' emails went to generic inboxes. Open them to find the named person on Apollo.' : 'No emails went to generic inboxes.') + '</p></div>' +
    '<div class="panel"><h3>Why applications stop</h3>' + bars(st.blockers, { c: 'hot', drill: (x) => 'blocker:' + x.k }) + '</div>' +
    '<div class="panel"><h3>Roles found, by source</h3>' + bars(st.bySource, { drill: (x) => 'source:' + x.k }) + '</div>' +
    '<div class="panel"><h3>Applied, by source</h3>' + bars(st.appliedBySource, { c: 'ok', drill: (x) => 'asource:' + x.k }) + '</div>' +
    '<div class="panel"><h3>Roles found, by city</h3>' + bars(st.byCity, { drill: (x) => 'city:' + x.k }) + '</div>' +
    '<div class="panel"><h3>Roles found, by type and fit</h3>' + bars(st.byType.slice(0, 3), { drill: (x) => 'type:' + x.k }) + '<div style="height:8px"></div>' + bars(st.byFit, { c: 'blue2', drill: (x) => 'fit:' + x.k.replace('Fit ', '') }) + '</div>' +
    '<div class="panel"><h3>Why LinkedIn alerts were skipped</h3>' + bars(st.skipReasons, { c: 'mut', drill: (x) => 'askip:' + x.k }) + '</div>' +
    '<div class="panel"><h3>Reply types</h3>' + (reps ? bars(st.replyKinds.map((x) => ({ k: J.INTENT_LABEL[x.k] || x.k, code: x.k, v: x.v, c: /rejection|^no$/.test(x.k) ? 'mut' : /auto|ooo/.test(x.k) ? 'mut' : 'ok' })), { drill: (x) => 'rkind:' + x.code }) : '<p class="meta">Checking Gmail</p>') + '</div>' +
    '</div>';
  return h;
}

/* ---------- drill-down: what sits behind each number ---------- */
const gmailThread = (id) => (id ? 'https://mail.google.com/mail/?authuser=' + encodeURIComponent(J.ME) + '#all/' + encodeURIComponent(id) : '');
const reg = (a) => { S.adhoc[a.key] = a; return a; };
function itemForOut(r) {
  if (r.status === 'Bounced' || r.status === 'Drafted') { const k = 'x-' + r.row; return findAction(k) || reg({ key: k, type: 'fix', prio: 0, at: J.isoTime(r.found), company: J.shortCo(r.company), row: r, ap: store.apollo['o' + r.row] || null }); }
  if (r.status !== 'Sent') return null;
  const rep = (S.replies || []).find((x) => x.ref === 'out' && x.row.row === r.row);
  if (rep) return itemForReply(rep);
  const h = J.sentHit(S.sent, r);
  if (!h) return null;
  const k = 'f-' + h.threadId;
  return findAction(k) || reg({ key: k, type: 'followup', prio: 0, at: h.at, age: (Date.now() - h.at) / J.DAY, company: J.shortCo(r.company), row: r, hit: h, quality: J.addrQuality(r), ap: store.apollo['o' + r.row] || null });
}
function itemForReply(rep) { const k = 'r-' + rep.threadId; return findAction(k) || reg({ key: k, type: rep.ana && /redirect|forwarded/.test(rep.ana.intent) ? 'redirect' : 'reply', prio: 0, at: rep.at, company: rep.company, rep }); }
function outCard(r) {
  const h = J.sentHit(S.sent, r), q = J.addrQuality(r);
  return '<article class="item"><div class="ih"><b>' + esc(J.shortCo(r.company)) + '</b>' + statusChip(r.status) + '<span class="chip">' + esc(J.QUALITY_LABEL[q]) + '</span></div><p class="meta">' + esc([J.pocName(r.poc) || r.poc, J.emails(r.email).join(', ') || 'no address', h ? 'sent ' + ago(h.at) : r.found ? 'logged ' + dayStr(r.found) : ''].filter(Boolean).join(' · ')) + '</p><p class="why">' + esc(r.signal) + '</p>' + (h ? '<div class="acts"><a class="btn" href="' + esc(gmailThread(h.threadId)) + '" target="_blank" rel="noopener">Open in Gmail</a></div>' : '') + '</article>';
}
function roleTable(list) {
  const q = S.dq.toLowerCase();
  const rows = list.filter((r) => !q || (r.company + ' ' + r.role + ' ' + r.location + ' ' + r.source).toLowerCase().includes(q));
  let h = '<input id="dq" class="search" type="search" placeholder="Search company, role, city or source" value="' + esc(S.dq) + '" autocomplete="off" aria-label="Search this list" style="max-width:460px;margin-bottom:10px"><p class="meta" style="margin-bottom:8px">' + plural(rows.length, 'role') + '</p>';
  if (!rows.length) return h + '<div class="empty">No match.</div>';
  h += '<div class="scroll"><table class="t stack"><thead><tr><th>Company</th><th>Role</th><th>Where</th><th class="num">Fit</th><th>Status</th><th>Date</th><th></th></tr></thead><tbody>' + rows.slice(0, S.dN).map((r) => {
    const link = safeUrl(r.link) || safeUrl((String(r.notes).match(/https:\/\/\S+/) || [''])[0].replace(/[).,]+$/, ''));
    const canMark = r.status === 'Shortlisted' || r.status === 'Needs Yudha';
    return '<tr><td data-l="Company"><b>' + esc(J.shortCo(r.company)) + '</b></td><td data-l="Role">' + esc(r.role) + (r.status === 'Needs Yudha' && r.notes ? '<br><span class="meta">' + esc(J.blockerOf(r.notes)) + '</span>' : '') + '</td><td data-l="Where">' + esc([r.location, J.sourceBucket(r)].filter(Boolean).join(' · ')) + '</td><td class="num" data-l="Fit">' + esc(r.fit) + '</td><td data-l="Status">' + statusChip(r.status) + '</td><td class="nw" data-l="Date">' + esc(dayStr(r.appliedOn || r.found)) + '</td><td data-l=""><div class="acts">' + (link ? '<a class="btn" href="' + esc(link) + '" target="_blank" rel="noopener">Open</a>' : '') + (canMark ? '<button type="button" data-act="applied" data-row="' + r.row + '">I applied</button><button type="button" data-act="skip" data-row="' + r.row + '">Skip</button>' : '') + '</div></td></tr>';
  }).join('') + '</tbody></table></div>';
  if (rows.length > S.dN) h += '<button type="button" class="more" data-act="dmore">Show ' + Math.min(60, rows.length - S.dN) + ' more of ' + (rows.length - S.dN) + '</button>';
  return h;
}
function cardList(items) {
  const list = items.filter(Boolean);
  if (!list.length) return '<div class="empty">Nothing here right now.</div>';
  let h = '<div class="list">' + list.slice(0, S.dN).map((it) => (typeof it === 'string' ? it : actionCard(it))).join('') + '</div>';
  if (list.length > S.dN) h += '<button type="button" class="more" data-act="dmore">Show ' + Math.min(60, list.length - S.dN) + ' more of ' + (list.length - S.dN) + '</button>';
  return h;
}
function msgList(msgs) {
  if (!msgs.length) return '<div class="empty">No emails.</div>';
  return '<div class="scroll"><table class="t stack"><thead><tr><th>When</th><th>To</th><th>Subject</th><th></th></tr></thead><tbody>' + msgs.slice(0, S.dN).map((m) => '<tr><td class="nw" data-l="When">' + esc(fmtWhen(m.at)) + '</td><td data-l="To">' + esc((m.toRaw || m.to || []).join(', ')) + '</td><td data-l="Subject">' + esc(m.subject) + '</td><td data-l="">' + (m.threadId ? '<a href="' + esc(gmailThread(m.threadId)) + '" target="_blank" rel="noopener">Open</a>' : '') + '</td></tr>').join('') + '</tbody></table></div>' + (msgs.length > S.dN ? '<button type="button" class="more" data-act="dmore">Show more</button>' : '');
}
function outItems(rows) { return rows.map((r) => itemForOut(r) || outCard(r)); }
function drillSpec(id) {
  const i = id.indexOf(':'), kind = i < 0 ? id : id.slice(0, i), val = i < 0 ? '' : id.slice(i + 1);
  const roles = S.roles || [], out = S.out || [], reps = S.replies || [];
  const outReplies = reps.filter((x) => x.ref === 'out');
  const byFit = (a, b) => (Number(b.fit) || 0) - (Number(a.fit) || 0) || (b.found > a.found ? 1 : -1);
  const byNew = (a, b) => ((b.appliedOn || b.found) > (a.appliedOn || a.found) ? 1 : -1);
  const sentMsgs = (S.sent && S.sent.msgs) || [];
  const bulkFix = (rows) => ({ apollo: rows.filter((r) => !store.apollo['o' + r.row]).map((r) => itemForOut(r)).filter((a) => a && nameFor(a) && inShortlist(a)), queue: rows.map((r) => itemForOut(r)).filter((a) => a && a.type === 'fix' && a.ap && !a.ap.none) });
  switch (kind) {
    case 'sent': { const rows = out.filter((r) => r.status === 'Sent').sort((a, b) => ((J.sentHit(S.sent, b) || {}).at || 0) - ((J.sentHit(S.sent, a) || {}).at || 0)); return { title: plural(rows.length, 'cold email') + ' sent', lede: 'Newest first. Each one shows the reply if there is one, or lets you draft a follow-up now with Claude.', cards: outItems(rows) }; }
    case 'today': { const t0 = J.startOfToday(Date.now()); const m = sentMsgs.filter((x) => x.at >= t0).sort((a, b) => b.at - a.at); return { title: plural(m.length, 'email') + ' sent today', lede: 'Everything that left your Gmail today, from the tasks and from you.', msgs: m }; }
    case 'queued': return { title: 'Queued for the next run', lede: 'The noon task sends these first, then marks them sent or bounced.', cards: out.filter((r) => r.status === 'Queued').map(outCard) };
    case 'drafts': return { title: (S.drafts ? plural(S.drafts.length, 'draft') : 'Drafts') + ' waiting in Gmail', lede: 'Written but not sent. Drafts with no recipient are left over from the old draft-only setup; you can delete them in Gmail.', drafts: true };
    case 'bounced': { const rows = out.filter((r) => r.status === 'Bounced'); return { title: plural(rows.length, 'email') + ' bounced', lede: 'The address was wrong, so nobody got these. Find the named person on Apollo, then queue it for the noon run or write it yourself.', cards: outItems(rows), bulk: bulkFix(rows) }; }
    case 'missing': case 'unsent': { const rows = out.filter((r) => r.status === 'Drafted' && (kind === 'unsent' || !J.emails(r.email).length)); return { title: plural(rows.length, 'email') + ' never sent', lede: 'No usable address was found for these. Apollo can find a named founder or hiring person.', cards: outItems(rows), bulk: bulkFix(rows) }; }
    case 'replies': { const list = reps.filter(J.humanReply).sort((a, b) => b.at - a.at); return { title: plural(list.length, 'reply', 'replies') + ' from people', lede: 'Claude has read each one. Open a draft, edit it, save it to Gmail.', cards: list.map(itemForReply) }; }
    case 'appreplies': { const list = reps.filter((r) => r.ref === 'roles').sort((a, b) => b.at - a.at); return { title: plural(list.length, 'application reply', 'application replies'), lede: 'Recruiters and companies writing back about roles you applied to.', cards: list.map(itemForReply) }; }
    case 'rkind': { const list = reps.filter((r) => J.replyKind(r) === val); return { title: (J.INTENT_LABEL[val] || val) + ': ' + list.length, lede: 'Replies of this type.', cards: list.map(itemForReply) }; }
    case 'wait': { const list = reps.filter((r) => J.humanReply(r) && r.wait > 0).sort((a, b) => a.wait - b.wait); return { title: 'How fast people replied', lede: list.map((r) => r.company + ': ' + hrs(r.wait / 3600000)).join(' · ') || 'No replies with a known send time yet.', cards: list.map(itemForReply) }; }
    case 'followups': return { title: plural(countType('followup'), 'follow-up') + ' due', lede: 'Cold emails sent 5 to 21 days ago with no reply. To follow up on a newer one, open Cold emails sent.', cards: actions.filter((a) => a.type === 'followup') };
    case 'failures': return { title: (S.bounces ? plural(S.bounces.length, 'delivery failure') : 'Delivery failures') + ' in 30 days', lede: 'Bounce notices from Gmail. The bounced emails in your tracker are under Bounced.', msgs: (S.bounces || []).slice().sort((a, b) => b.at - a.at).map((b) => ({ at: b.at, toRaw: ['mailer-daemon'], subject: b.subject, threadId: b.threadId })) };
    case 'outcome': { const rows = out.filter((r) => J.outcomeOf(r, outReplies) === val); return { title: J.OUTCOME_LABEL[val] + ': ' + rows.length, lede: val === 'silent' ? 'Sent and no answer yet. Draft a follow-up now or let the follow-up queue pick them up after 5 days.' : 'Cold emails with this outcome.', cards: outItems(rows), bulk: /bounced|unsent/.test(val) ? bulkFix(rows) : null }; }
    case 'quality': { const rows = out.filter((r) => (r.status === 'Sent' || r.status === 'Bounced') && J.addrQuality(r) === val); return { title: (J.QUALITY_LABEL[val] || val) + ': ' + rows.length, lede: val === 'generic' || val === 'guessed' ? 'These went to an inbox or a guess. Find the named person on Apollo and follow up with them directly.' : 'Emails sent to this kind of address.', cards: outItems(rows), bulk: { apollo: rows.filter((r) => !store.apollo['o' + r.row]).map((r) => itemForOut(r)).filter((a) => a && !a.rep && nameFor(a) && inShortlist(a)) } }; }
    case 'roles': return { title: plural(roles.length, 'role') + ' found', roles: roles.slice().sort(byNew) };
    case 'applied': return { title: plural(roles.filter((r) => J.APPLIED.has(r.status)).length, 'application'), roles: roles.filter((r) => J.APPLIED.has(r.status)).sort(byNew) };
    case 'via': { const l = roles.filter((r) => J.APPLIED.has(r.status) && J.channelOfRole(r) === val); return { title: 'Applied via ' + (val === 'linkedin' ? 'LinkedIn' : 'company sites') + ': ' + l.length, roles: l.sort(byNew) }; }
    case 'waiting': { const l = roles.filter((r) => r.status === 'Shortlisted').sort(byFit); return { title: plural(l.length, 'role') + ' waiting to be applied', lede: 'Shortlisted by the tasks, best fit first. The tasks work through these; apply yourself to any you want sooner and mark it.', roles: l }; }
    case 'closed': return { title: 'Closed or skipped', roles: roles.filter((r) => /closed|skipped/i.test(r.status)).sort(byNew) };
    case 'blocker': { const l = roles.filter((r) => r.status === 'Needs Yudha' && J.blockerOf(r.notes) === val).sort(byFit); return { title: val + ': ' + l.length, lede: 'Open each form, finish it, then mark it applied.', roles: l }; }
    case 'source': return { title: 'Found via ' + val, roles: roles.filter((r) => J.sourceBucket(r) === val).sort(byNew) };
    case 'asource': return { title: 'Applied via ' + val, roles: roles.filter((r) => J.APPLIED.has(r.status) && J.sourceBucket(r) === val).sort(byNew) };
    case 'city': return { title: 'Roles in ' + val, roles: roles.filter((r) => J.cityOf(r.location) === val).sort(byFit) };
    case 'type': return { title: val + ' roles', roles: roles.filter((r) => J.typeOf(r) === val).sort(byFit) };
    case 'fit': return { title: 'Fit ' + val + ' roles', roles: roles.filter((r) => String(Number(r.fit)) === val).sort(byNew) };
    case 'alerts': case 'askip': { const l = (S.alerts || []).filter((a) => kind === 'alerts' || (/skip/i.test(a.decision) && (!val || J.skipReasonOf(a.reason) === val))); return { title: (kind === 'alerts' ? 'LinkedIn alerts read: ' : 'Alerts skipped' + (val ? ', ' + val.toLowerCase() : '') + ': ') + l.length, alerts: l.slice().reverse() }; }
    case 'day': {
      const m = sentMsgs.filter((x) => J.localISO(x.at) === val).sort((a, b) => b.at - a.at);
      const l = roles.filter((r) => J.APPLIED.has(r.status) && (r.appliedOn || '').slice(0, 10) === val);
      return { title: dayStr(val) + ': ' + plural(m.length, 'email') + ', ' + plural(l.length, 'application'), msgs: m, roles: l, both: true };
    }
    case 'chan': {
      const [k, m] = val.split('|');
      if (k === 'linkedin' || k === 'company') {
        const rr = new Set((st && st.repliedRoleRows) || []);
        const l = roles.filter((r) => J.channelOfRole(r) === k && (m === 'found' || (m === 'done' && J.APPLIED.has(r.status)) || (m === 'waiting' && r.status === 'Shortlisted') || (m === 'stuck' && r.status === 'Needs Yudha') || (m === 'replied' && rr.has(r.row))));
        if (m === 'replied') return { title: J.CHANNEL_LABEL[k] + ' with replies', cards: reps.filter((x) => x.ref === 'roles' && J.channelOfRole(x.row) === k).map(itemForReply) };
        return { title: J.CHANNEL_LABEL[k] + ': ' + l.length, roles: l.sort(m === 'waiting' || m === 'stuck' ? byFit : byNew) };
      }
      const rows = out.filter((r) => J.channelOfOut(r) === k && (m === 'found' || (m === 'done' && r.status === 'Sent') || (m === 'waiting' && r.status === 'Queued') || (m === 'stuck' && (r.status === 'Bounced' || r.status === 'Drafted')) || (m === 'replied' && st.repliedRows.has(r.row))));
      return { title: J.CHANNEL_LABEL[k] + ': ' + rows.length, cards: outItems(rows), bulk: m === 'stuck' ? bulkFix(rows) : null };
    }
  }
  return { title: 'Nothing here', cards: [] };
}
function viewDrill() {
  S.adhoc = {};
  const sp = drillSpec(S.drill);
  let h = '<div class="acts" style="margin-bottom:12px"><button type="button" data-act="back">Back to numbers</button></div><h2>' + esc(sp.title) + '</h2>' + (sp.lede ? '<p class="lede">' + esc(sp.lede) + '</p>' : '<div style="height:12px"></div>');
  if (S.undo) h += '<div class="undo"><span>' + esc(S.undo.label) + '</span><button type="button" data-act="undo">Undo</button></div>';
  const b = S.bulk, bk = sp.bulk;
  if ((bk && ((bk.apollo && bk.apollo.length) || (bk.queue && bk.queue.length))) || (b && (b.running || b.msg))) {
    h += '<div class="bulk">';
    if (b && b.running) h += '<span class="busy">' + esc(b.label) + ': ' + b.done + ' of ' + b.total + '</span><button type="button" data-act="stop">Stop</button>';
    else if (bk) {
      if (bk.apollo && bk.apollo.length) h += '<button type="button" class="blue" data-act="d-apollo">Find emails for the ' + bk.apollo.length + ' on this week\'s Apollo shortlist, up to ' + bk.apollo.length + ' credits</button>';
      if (bk.queue && bk.queue.length) h += '<button type="button" class="pri" data-act="d-queue">Queue ' + plural(bk.queue.length, 'found address', 'found addresses') + '</button>';
    }
    if (b && b.msg) h += '<span class="' + (b.err ? 'err' : 'okm') + '">' + esc(b.msg) + '</span>';
    h += '</div>';
  }
  S.drillBulk = bk || null;
  if (sp.drafts) {
    if (!S.drafts) return h + '<p class="busy">Loading drafts from Gmail</p>';
    const list = S.drafts.slice().sort((a, b) => b.at - a.at);
    const empty = list.filter((d) => !d.to.length).length;
    h += '<div class="acts" style="margin-bottom:10px"><a class="btn" href="https://mail.google.com/mail/?authuser=' + encodeURIComponent(J.ME) + '#drafts" target="_blank" rel="noopener">Open Gmail drafts</a>' + (empty ? '<span class="chip hot">' + plural(empty, 'draft') + ' with no recipient</span>' : '') + '</div>';
    return h + '<div class="scroll"><table class="t stack"><thead><tr><th>Date</th><th>To</th><th>Subject</th></tr></thead><tbody>' + list.slice(0, S.dN).map((d) => '<tr><td class="nw" data-l="Date">' + esc(fmtWhen(d.at)) + '</td><td data-l="To">' + (d.to.length ? esc(d.to.join(', ')) : '<span class="chip hot">No recipient</span>') + '</td><td data-l="Subject">' + esc(d.subject || '(no subject)') + '</td></tr>').join('') + '</tbody></table></div>' + (list.length > S.dN ? '<button type="button" class="more" data-act="dmore">Show more</button>' : '');
  }
  if (sp.alerts) {
    const q = S.dq.toLowerCase(), l = sp.alerts.filter((a) => !q || (a.company + ' ' + a.role + ' ' + a.reason).toLowerCase().includes(q));
    return h + '<input id="dq" class="search" type="search" placeholder="Search company, role or reason" value="' + esc(S.dq) + '" autocomplete="off" aria-label="Search this list" style="max-width:460px;margin-bottom:10px"><div class="scroll"><table class="t stack"><thead><tr><th>Date</th><th>Company</th><th>Role</th><th>Where</th><th>Decision</th><th>Reason</th><th></th></tr></thead><tbody>' + l.slice(0, S.dN).map((a) => '<tr><td class="nw" data-l="Date">' + esc(dayStr(a.date)) + '</td><td data-l="Company"><b>' + esc(a.company) + '</b></td><td data-l="Role">' + esc(a.role) + '</td><td data-l="Where">' + esc(a.location) + '</td><td data-l="Decision">' + statusChip(a.decision) + '</td><td data-l="Reason">' + esc(a.reason) + '</td><td data-l="">' + (/^\d{6,}$/.test(a.jobId) ? '<a href="https://www.linkedin.com/jobs/view/' + esc(a.jobId) + '/" target="_blank" rel="noopener">Posting</a>' : '') + '</td></tr>').join('') + '</tbody></table></div>' + (l.length > S.dN ? '<button type="button" class="more" data-act="dmore">Show more</button>' : '');
  }
  if (sp.both) return h + '<h3 class="h3" style="margin-top:0">Emails sent</h3>' + msgList(sp.msgs) + '<h3 class="h3">Applications</h3>' + (sp.roles.length ? roleTable(sp.roles) : '<div class="empty">No applications marked that day.</div>');
  if (sp.msgs) return h + msgList(sp.msgs);
  if (sp.roles) return h + roleTable(sp.roles);
  return h + cardList(sp.cards || []);
}
function openDrill(id) {
  if (id.startsWith('tab:')) { S.drill = null; setTab(id.slice(4)); return; }
  S.drill = id; S.dq = ''; S.dN = 60; S.bulk = null; S.tab = 'numbers';
  if (location.hash !== '#numbers') { try { history.replaceState(null, '', '#numbers'); } catch (e) {} }
  render();
  const m = document.getElementById('main'); if (m) m.scrollIntoView({ block: 'start' });
}

/* ---------- Act now ---------- */
function whyText(a) {
  if (a.type === 'reply' || a.type === 'redirect') return (a.rep.ana && a.rep.ana.summary) || a.rep.body.replace(/\s+/g, ' ').slice(0, 180);
  if (a.type === 'followup') {
    const addr = J.emails(a.row.email)[0] || '';
    const q = a.quality === 'generic' ? ' It went to a generic inbox, so a person may never have seen it.' : a.quality === 'guessed' ? ' That address was a guess.' : '';
    return 'You emailed ' + (J.pocName(a.row.poc) || addr) + ' (' + addr + ') ' + ago(a.hit.at) + ' about ' + a.hit.subject + '. No reply.' + q;
  }
  if (a.type === 'fix') return (a.row.status === 'Bounced' ? 'Your email to ' + (J.emails(a.row.email).join(', ') || 'them') + ' bounced, so nobody got it.' : 'No email address was found, so nothing went out.') + ' ' + a.row.signal;
  if (a.type === 'nudge') return 'Applied for ' + a.role.role + ' on ' + dayStr(a.role.appliedOn) + ' (' + J.sourceBucket(a.role) + '). No reply yet and nobody there has heard from you directly.';
  return '';
}
function stepText(a) {
  const ap = a.ap && !a.ap.none ? a.ap : null;
  if (a.type === 'reply' || a.type === 'redirect') return (a.rep.ana && a.rep.ana.next_step) || 'Write back to ' + (a.rep.fromName || a.rep.from);
  if (a.type === 'followup') return ap ? 'Follow up with ' + ap.name + (ap.title ? ', ' + ap.title : '') + ' at ' + ap.email : (a.quality === 'generic' || a.quality === 'guessed') ? 'Find the right person on Apollo, then follow up with them' : 'Send a short follow-up in the same thread';
  if (a.type === 'fix') return ap ? 'Queue it to ' + ap.name + ' at ' + ap.email + ', or write it yourself' : nameFor(a) ? 'Find ' + nameFor(a) + '\'s work email on Apollo' : 'Add a founder\'s name, then find their email on Apollo';
  if (a.type === 'nudge') return ap ? 'Email ' + ap.name + (ap.title ? ', ' + ap.title : '') + ' about your application' : 'Look up someone there on LinkedIn, type their name, and find their email on Apollo';
  return '';
}
function apLine(a) {
  const ap = a.ap; if (!ap) return '';
  if (ap.none) return '<p class="meta">Apollo found nobody with a usable email here' + (ap.note ? ': ' + esc(ap.note) : '') + '.</p>';
  return '<div class="found"><span>Apollo</span><b>' + esc(ap.email) + '</b>' + (ap.status ? '<span class="chip ' + (/verified/i.test(ap.status) ? 'ok' : '') + '">' + esc(ap.status) + '</span>' : '') + '<span class="meta">' + esc([ap.name, ap.title].filter(Boolean).join(', ')) + '</span></div>';
}
function actionCard(a) {
  const ana = a.rep && a.rep.ana, ap = a.ap && !a.ap.none ? a.ap : null, busy = S.busy[a.key];
  let x = '<article class="item' + (a.prio >= 85 ? ' p1' : '') + '" id="c-' + esc(a.key) + '"><div class="ih"><span class="chip type">' + esc(J.ACTION_LABEL[a.type]) + '</span><b>' + esc(a.company) + '</b>';
  if (a.rep) x += '<span class="chip ' + (ana && /interview|call|positive|asks_for_info/.test(ana.intent) ? 'hot' : 'blue') + '">' + esc(J.INTENT_LABEL[ana ? ana.intent : a.rep.cls]) + '</span><span class="meta">' + esc(a.rep.kind + ' · ' + ago(a.rep.at)) + '</span>';
  else if (a.type === 'followup') x += '<span class="meta">sent ' + esc(ago(a.at)) + '</span>' + (a.quality === 'generic' ? '<span class="chip hot">Generic inbox</span>' : a.quality === 'guessed' ? '<span class="chip">Guessed address</span>' : '');
  else if (a.type === 'fix') x += '<span class="chip hot">' + (a.row.status === 'Bounced' ? 'Bounced' : 'No email') + '</span>';
  else if (a.type === 'nudge') x += '<span class="meta">' + esc(a.role.role) + '</span>';
  if (store.drafts[a.key]) x += '<span class="chip ok">Draft saved</span>';
  x += '</div><p class="why">' + esc(whyText(a)) + '</p><p class="step"><b>Next:</b> ' + esc(stepText(a)) + '</p>';
  if (ana && ana.intent === 'rejection') x += '<p class="kind">Not now is not never. A short thank-you keeps the door open for the next role.</p>';
  if (a.rep && !ana && S.anaBusy) x += '<p class="busy">Claude is reading this reply</p>';
  x += apLine(a);
  if (busy) x += '<p class="busy">' + esc(busy) + '</p>';
  if (S.err[a.key]) x += '<p class="err">' + esc(S.err[a.key]) + '</p>';
  const e = S.ed[a.key];
  if (e) x += editorHTML(a.key);
  else {
    x += '<div class="acts">';
    const needAp = (a.type === 'fix' || a.type === 'nudge' || (a.type === 'followup' && (a.quality === 'generic' || a.quality === 'guessed'))) && !ap;
    if (needAp) {
      const sl = inShortlist(a), sc = apScoreOf(a);
      x += '<input id="nm-' + esc(a.key) + '" class="nm" type="text" placeholder="Person to look up (founder or hiring)" value="' + esc(nameFor(a)) + '" autocomplete="off" aria-label="Name to look up on Apollo" style="max-width:300px">';
      x += sl ? '<button type="button" class="blue" data-act="apollo" data-key="' + esc(a.key) + '"' + (busy ? ' disabled' : '') + '>Find email, 1 Apollo credit if found</button>' : '<span class="meta">Reply chance ' + (sc == null ? 'low' : sc) + ', not in this week\'s Apollo shortlist</span><button type="button" data-act="apollo-force" data-key="' + esc(a.key) + '"' + (busy ? ' disabled' : '') + '>Use a credit anyway</button>';
    }
    if (a.type === 'fix' && ap) x += '<button type="button" class="pri" data-act="queue" data-key="' + esc(a.key) + '"' + (busy ? ' disabled' : '') + '>Queue for the noon run</button>';
    if (a.type !== 'fix' || ap) x += '<button type="button" class="' + (a.type === 'fix' ? '' : 'pri') + '" data-act="draft" data-key="' + esc(a.key) + '"' + (busy || (a.type === 'nudge' && !ap) ? ' disabled' : '') + '>' + (a.type === 'fix' ? 'Write it myself' : store.texts[a.key] ? 'Open draft' : 'Draft with Claude') + '</button>';
    if (a.rep && a.rep.url) x += '<a class="btn" href="' + esc(a.rep.url) + '" target="_blank" rel="noopener">Open in Gmail</a>';
    x += '<button type="button" data-act="snooze" data-key="' + esc(a.key) + '">Snooze 3 days</button><button type="button" data-act="done" data-key="' + esc(a.key) + '">' + (a.rep ? 'Done' : 'Skip') + '</button></div>';
  }
  return x + '</article>';
}
function viewAct() {
  const cnt = { reply: countType('reply') + countType('redirect'), followup: countType('followup'), fix: countType('fix'), nudge: countType('nudge') };
  let h = '<h2>' + (actions.length ? 'Your next three moves' : 'You are all caught up') + '</h2>';
  h += '<p class="lede">Start with three. Claude has read the replies and drafted what it can, and Apollo finds the right people. Everything lands in your Gmail drafts, so nothing goes out until you send it.</p>';
  const tp = todayParts();
  if (S.actF === 'all' && (todayTotal() >= 3 || (!actions.length && S.replies))) h += '<div class="donecard"><h3>' + (actions.length ? 'Three moves done today' : 'Nothing waiting on you') + '</h3><p>' + (tp.length ? 'Today: ' + esc(tp.join(', ')) + '. ' : '') + 'Every email you send is another chance for someone to say yes. Take a break if you want; the rest will still be here.</p></div>';
  else if (tp.length) h += '<p class="today">Today so far: <b>' + esc(tp.join(', ')) + '</b></p>';
  const plan = store.plan && store.plan.sig === planSig() ? store.plan.lines : store.plan ? store.plan.lines : null;
  h += '<div class="plan"><div class="acts" style="justify-content:space-between"><b>Today\'s plan' + (plan && sample ? ', by Claude' : '') + '</b>' + (sample ? '<button type="button" data-act="plan"' + (S.planBusy ? ' disabled' : '') + '>' + (S.planBusy ? 'Thinking' : 'Plan again') + '</button>' : '') + '</div>';
  if (plan) h += '<ol>' + plan.map((l) => '<li>' + esc(l) + '</li>').join('') + '</ol>';
  else h += '<ol>' + [cnt.reply ? 'Answer ' + plural(cnt.reply, 'reply', 'replies') + ' first. These people are already talking to you.' : '', cnt.fix ? 'Find the right address for ' + plural(cnt.fix, 'company', 'companies') + ' on Apollo and queue them.' : '', cnt.followup ? 'Send ' + plural(cnt.followup, 'follow-up') + ' to people who went quiet.' : '', st.roles.needs ? 'Finish two or three of the ' + st.roles.needs + ' forms waiting in Redirections.' : ''].filter(Boolean).slice(0, 3).map((l) => '<li>' + esc(l) + '</li>').join('') + '</ol>';
  if (S.err.claude) h += '<p class="err">' + esc(S.err.claude) + '</p>';
  h += '</div>';
  h += apolloPanel();
  const b = S.bulk;
  const apTodo = 0;
  const fuTodo = actions.filter((a) => a.type === 'followup' && !store.texts[a.key] && (!(a.quality === 'generic' || a.quality === 'guessed') || a.ap)).length;
  const qTodo = actions.filter((a) => a.type === 'fix' && a.ap && !a.ap.none).length;
  const saveTodo = actions.filter((a) => store.texts[a.key] && !store.drafts[a.key]).length;
  h += '<div class="bulk">';
  if (b && b.running) h += '<span class="busy">' + esc(b.label) + ': ' + b.done + ' of ' + b.total + '</span><button type="button" data-act="stop">Stop</button>';
  else {
    if (apTodo) h += '<button type="button" class="blue" data-act="bulk-apollo">Find emails for ' + Math.min(10, apTodo) + ' named people on Apollo, up to ' + Math.min(10, apTodo) + ' credits</button>';
    if (qTodo) h += '<button type="button" class="pri" data-act="bulk-queue">Queue ' + plural(qTodo, 'found address', 'found addresses') + '</button>';
    if (fuTodo && sample) h += '<button type="button" data-act="bulk-fu">Draft ' + Math.min(8, fuTodo) + ' follow-ups with Claude</button>';
    if (saveTodo) h += '<button type="button" data-act="bulk-save">Save ' + plural(saveTodo, 'draft') + ' to Gmail</button>';
  }
  if (b && b.msg) h += '<span class="' + (b.err ? 'err' : 'okm') + '">' + esc(b.msg) + '</span>';
  h += '</div>';
  const F = [['all', 'All', actions.length], ['reply', 'Replies', cnt.reply], ['followup', 'Follow-ups', cnt.followup], ['fix', 'Find addresses', cnt.fix], ['nudge', 'Check-ins', cnt.nudge]];
  h += '<div class="chips">' + F.map(([k, l, n]) => '<button type="button" data-act="actf" data-v="' + k + '" aria-pressed="' + (S.actF === k) + '">' + esc(l) + ' ' + n + '</button>').join('') + '</div>';
  if (S.err.mail || S.err.replies) h += '<p class="err">' + esc(S.err.mail || S.err.replies) + '</p>';
  if (!S.replies && !S.err.replies) h += '<p class="busy">Still reading Gmail; replies and follow-ups will appear here.</p>';
  const list = actions.filter((a) => S.actF === 'all' || a.type === S.actF || (S.actF === 'reply' && a.type === 'redirect'));
  if (!list.length) return h + '<div class="empty">Nothing in this group. Good place to be.</div>';
  if (S.actF === 'all') {
    h += '<div class="list">' + list.slice(0, 3).map(actionCard).join('') + '</div>';
    const rest = list.slice(3);
    if (rest.length) {
      h += '<div class="acts" style="margin:16px 0 10px"><button type="button" data-act="rest">' + (S.showRest ? 'Hide the rest' : 'Show everything else (' + rest.length + ')') + '</button><span class="meta">No rush. These are ranked by how much they help.</span></div>';
      if (S.showRest) { h += '<div class="list">' + rest.slice(0, S.showN).map(actionCard).join('') + '</div>'; if (rest.length > S.showN) h += '<button type="button" class="more" data-act="more">Show ' + Math.min(25, rest.length - S.showN) + ' more of ' + (rest.length - S.showN) + '</button>'; }
    }
    return h;
  }
  h += '<div class="list">' + list.slice(0, S.showN).map(actionCard).join('') + '</div>';
  if (list.length > S.showN) h += '<button type="button" class="more" data-act="more">Show ' + Math.min(25, list.length - S.showN) + ' more of ' + (list.length - S.showN) + '</button>';
  return h;
}

function editorHTML(key) {
  const e = S.ed[key];
  if (!e) return '';
  if (e.done) return '<div class="ed"><p class="okm">Saved to Gmail drafts.' + (e.url ? ' <a href="' + esc(e.url) + '" target="_blank" rel="noopener">Open in Gmail</a>' : '') + '</p></div>';
  return '<div class="ed"><p class="to">' + (e.newThread ? 'New email to ' : 'Reply to ') + esc((e.to || []).join(', ') || '...') + (e.cc && e.cc.length ? ', cc ' + esc(e.cc.join(', ')) : '') + ' · ' + esc(e.subject || '') + '</p>' +
    (e.busy ? '<p class="busy">' + esc(e.busy) + '</p>' : '') +
    '<textarea id="ta-' + esc(key) + '" data-key="' + esc(key) + '" aria-label="Email text">' + esc(e.text || '') + '</textarea>' +
    '<div class="acts"><button type="button" class="pri" data-act="save" data-key="' + esc(key) + '"' + (e.busy || !(e.to && e.to.length) ? ' disabled' : '') + '>Save to Gmail drafts</button>' +
    (sample ? '<button type="button" data-act="redraft" data-key="' + esc(key) + '"' + (e.busy ? ' disabled' : '') + '>Draft again</button>' : '') +
    '<button type="button" data-act="close" data-key="' + esc(key) + '">Close</button></div>' + (e.err ? '<p class="err">' + esc(e.err) + '</p>' : '') + '</div>';
}

/* ---------- Redirections ---------- */
function viewRedirect() {
  loadProfile();
  const needs = (S.roles || []).filter((r) => r.status === 'Needs Yudha');
  const red = actions.filter((a) => a.type === 'redirect');
  const groups = {};
  needs.forEach((r) => { const b = J.blockerOf(r.notes); (groups[b] = groups[b] || []).push(r); });
  let h = '<h2>' + plural(needs.length, 'application') + ' ready for you to finish' + (red.length ? ', and ' + plural(red.length, 'person', 'people') + ' pointed you somewhere new' : '') + '</h2>';
  h += '<p class="lede">These are the places Claude had to stop: forms behind a sign-in, CAPTCHAs, questions your profile does not answer, sites outside the approved list, and people who told you to write somewhere else. Your saved answers are on the right to copy from.</p>';
  if (S.undo) h += '<div class="undo"><span>' + esc(S.undo.label) + '</span><button type="button" data-act="undo">Undo</button></div>';
  h += '<div class="two"><div>';
  if (red.length) h += '<h3 class="h3" style="margin-top:0">People who redirected you</h3><div class="list">' + red.map(actionCard).join('') + '</div><h3 class="h3">Applications to finish by hand</h3>';
  if (!needs.length) h += '<div class="empty">Nothing waiting. The tasks got through every form they tried.</div>';
  Object.keys(groups).sort((a, b) => groups[b].length - groups[a].length).forEach((g) => {
    h += '<h3 class="h3"' + (red.length ? '' : ' style="margin-top:0"') + '>' + esc(g) + ' <span class="chip hot">' + groups[g].length + '</span></h3><div class="list">' +
      groups[g].slice().sort((a, b) => (Number(b.fit) || 0) - (Number(a.fit) || 0) || (b.found > a.found ? 1 : -1)).map((r) => {
        const link = safeUrl(r.link) || safeUrl((String(r.notes).match(/https:\/\/\S+/) || [''])[0].replace(/[).,]+$/, ''));
        return '<article class="item"><div class="ih"><b>' + esc(J.shortCo(r.company)) + '</b><span>' + esc(r.role) + '</span>' + (r.fit ? '<span class="chip">Fit ' + esc(r.fit) + '</span>' : '') + '</div>' +
          '<p class="meta">' + esc([r.type, r.location, r.found ? 'found ' + dayStr(r.found) : '', J.sourceBucket(r)].filter(Boolean).join(' · ')) + '</p>' +
          (r.notes ? '<p class="why">' + esc(r.notes.length > 360 ? r.notes.slice(0, 360) + '...' : r.notes) + '</p>' : '') +
          '<div class="acts">' + (link ? '<a class="btn" href="' + esc(link) + '" target="_blank" rel="noopener">Open the form</a>' : '') + '<button type="button" class="pri" data-act="applied" data-row="' + r.row + '">I applied</button><button type="button" data-act="skip" data-row="' + r.row + '">Skip it</button></div></article>';
      }).join('') + '</div>';
  });
  h += '</div><aside class="side">';
  const sal = (groups['Asks current salary or stipend'] || []).length;
  if (sal) h += '<h3>One answer unblocks ' + plural(sal, 'form') + '</h3><p>' + plural(sal, 'form') + ' asked for your current salary or stipend. Your profile has no answer, so the tasks stop. Add it to the Application Profile doc and they can finish these.</p>';
  const att = (groups['Resume could not be attached'] || []).length;
  if (att) h += '<h3>' + plural(att, 'resume upload') + ' failed</h3><p>The tailored PDFs are in your Tailored Resumes folder on Drive, named Yudhajit_Mondal_Resume_Company.pdf.</p>';
  h += '<h3>Your saved answers</h3>';
  if (!S.profile) h += '<p class="busy">Loading your Application Profile</p>';
  else if (S.profile.err) h += '<p class="err">' + esc(S.profile.err) + '</p>';
  else h += '<button type="button" data-act="copyprof">Copy all answers</button><div class="prof">' + esc(S.profile.text.slice(0, 12000)) + '</div>';
  return h + '</aside></div>';
}

/* ---------- Pipeline ---------- */
function pipelineRows() {
  const rows = [];
  for (const r of S.roles || []) rows.push({ date: r.appliedOn || r.found, chan: J.channelOfRole(r), company: J.shortCo(r.company), what: r.role, status: r.status, detail: [r.type, r.location].filter(Boolean).join(', '), link: safeUrl(r.link) });
  for (const r of S.out || []) rows.push({ date: r.found, chan: J.channelOfOut(r), company: J.shortCo(r.company), what: J.pocName(r.poc) || r.poc, status: r.status, detail: J.emails(r.email).join(', ') || 'no address', link: '' });
  return rows.sort((a, b) => (b.date > a.date ? 1 : b.date < a.date ? -1 : 0));
}
function statusChip(s) { const c = /^(applied|sent)/i.test(s) ? 'ok' : /needs|bounced|drafted/i.test(s) ? 'hot' : /shortlisted|queued/i.test(s) ? 'blue' : ''; return '<span class="chip ' + c + '">' + esc(s === 'Needs Yudha' ? 'Needs you' : s === 'Drafted' ? 'Not sent' : s || 'No status') + '</span>'; }
function viewPipeline() {
  const all = pipelineRows();
  const q = S.q.toLowerCase();
  const statuses = [...new Set(all.map((r) => r.status).filter(Boolean))].sort();
  const list = all.filter((r) => (S.chan === 'all' || r.chan === S.chan) && (S.stat === 'all' || r.status === S.stat) && (!q || (r.company + ' ' + r.what + ' ' + r.detail).toLowerCase().includes(q)));
  const cc = (k) => all.filter((r) => r.chan === k).length;
  let h = '<h2>Everything in one list</h2><p class="lede">Every role and every email across all four tasks, newest first. Filter by channel or status, or search a company.</p>';
  h += '<div class="chips">' + [['all', 'All', all.length], ['linkedin', 'LinkedIn applications', cc('linkedin')], ['company', 'Company site applications', cc('company')], ['founder', 'Founder reach-outs', cc('founder')], ['appmail', 'Emails about an application', cc('appmail')]].map(([k, l, n]) => '<button type="button" data-act="chan" data-v="' + k + '" aria-pressed="' + (S.chan === k) + '">' + esc(l) + ' ' + n + '</button>').join('') + '</div>';
  h += '<div class="filters"><input id="q" type="search" placeholder="Search company, role, person or address" value="' + esc(S.q) + '" autocomplete="off" aria-label="Search"><select id="stat" aria-label="Status"><option value="all">Any status</option>' + statuses.map((s) => '<option value="' + esc(s) + '"' + (S.stat === s ? ' selected' : '') + '>' + esc(s === 'Needs Yudha' ? 'Needs you' : s === 'Drafted' ? 'Not sent' : s) + '</option>').join('') + '</select></div>';
  h += '<p class="meta" style="margin-bottom:8px">' + plural(list.length, 'row') + '</p>';
  if (!list.length) return h + '<div class="empty">No match.</div>';
  h += '<div class="scroll"><table class="t stack"><thead><tr><th>Date</th><th>Channel</th><th>Company</th><th>Role or contact</th><th>Status</th><th>Details</th><th></th></tr></thead><tbody>' +
    list.slice(0, S.pipeN).map((r) => '<tr><td class="nw" data-l="Date">' + esc(dayStr(r.date)) + '</td><td data-l="Channel">' + esc(J.CHANNEL_LABEL[r.chan]) + '</td><td data-l="Company"><b>' + esc(r.company) + '</b></td><td data-l="Role or contact">' + esc(r.what) + '</td><td data-l="Status">' + statusChip(r.status) + '</td><td data-l="Details">' + esc(r.detail) + '</td><td data-l="">' + (r.link ? '<a href="' + esc(r.link) + '" target="_blank" rel="noopener">Posting</a>' : '') + '</td></tr>').join('') +
    '</tbody></table></div>';
  if (list.length > S.pipeN) h += '<button type="button" class="more" data-act="pmore">Show ' + Math.min(120, list.length - S.pipeN) + ' more</button>';
  return h;
}

/* ================= actions ================= */
const findAction = (key) => actions.find((a) => a.key === key) || S.adhoc[key];
function setBusy(key, msg) { if (msg) S.busy[key] = msg; else delete S.busy[key]; renderView(); }

/* --- Apollo budget: credits go only to the likeliest replies --- */
const AP_MIN_SCORE = 55;
function weekStartTs() { const t0 = J.startOfToday(Date.now()); return t0 - ((new Date(t0).getDay() + 6) % 7) * J.DAY; }
function apUsedWeek() { const w = weekStartTs(); return (store.apLog || []).filter((x) => x.at >= w && x.charged).length; }
function apLeft() { return Math.max(0, (store.apBudget || 10) - apUsedWeek()); }
function needsApollo(a) { return !a.ap && (a.type === 'fix' || a.type === 'nudge' || (a.type === 'followup' && (a.quality === 'generic' || a.quality === 'guessed'))); }
function apCandidates() {
  const rank = store.apRank && store.apRank.day === J.localISO(Date.now()) ? store.apRank.map : {};
  return actions.filter(needsApollo).map((a) => {
    const r = J.apolloScore(a, { roles: S.roles || [], now: Date.now() });
    const c = rank[a.key];
    const named = !!nameFor(a);
    const score = Math.min(100, (c ? Math.round(r.score * 0.5 + c.score * 0.5) : r.score) + (named ? 5 : 0));
    return { a, score, rules: r.score, why: named ? r.why.concat('name known') : r.why, claude: c || null };
  }).sort((x, y) => y.score - x.score);
}
function apShortlist() { return apCandidates().filter((c) => c.score >= AP_MIN_SCORE).slice(0, apLeft()); }
function inShortlist(a) { return apShortlist().some((c) => c.a.key === a.key); }
function apScoreOf(a) { const c = apCandidates().find((x) => x.a.key === a.key); return c ? c.score : null; }
async function loadApolloProfile() {
  try { const p = await call(AP, 'apollo_users_api_profile', { include_credit_usage: true }, { write: true }); if (p && !p.error && p.num_credits_remaining != null) { S.apProfile = { credits: p.num_credits_remaining, at: Date.now() }; renderView(); } } catch (e) {}
}
async function rankApolloWithClaude(force) {
  if (!sample) return;
  const cands = apCandidates().slice(0, 40);
  if (!cands.length) return;
  const sig = cands.map((c) => c.a.key).sort().join(',');
  if (!force && store.apRank && store.apRank.day === J.localISO(Date.now()) && store.apRank.sig === sig) return;
  S.apRankBusy = true; renderView();
  const lines = cands.map((c, i) => {
    const a = c.a;
    const d = a.row ? [a.company, a.row.what, a.row.signal, a.type === 'followup' ? 'already emailed a ' + a.quality + ' address, no reply' : a.row.status === 'Bounced' ? 'first email bounced' : 'never emailed'].join(' | ') : [a.company, 'applied for ' + a.role.role, a.role.location, 'fit ' + a.role.fit, a.role.why].join(' | ');
    return i + '. ' + d.replace(/\s+/g, ' ').slice(0, 320);
  }).join('\n');
  const prompt = 'Yudhajit Mondal is a final-year CS student in Bengaluru looking for product, growth, BizOps and GTM roles (internship or 2027 full-time). Apollo credits are scarce, so he only looks up a person\'s email where it is most worth it.\n\nScore each company 1 to 100 on just two things that matter to him: (1) the company has money to hire (a meaningful funding round, revenue or profitability, strong backing; a posted paid role counts), and (2) he is a fit there (product-led business with product, growth, ops or GTM work a student can do; a role he applied to with good fit). How old the news is does not matter on its own. Score low for deep-tech or hardware with few product roles and for companies with no sign of money.\n\nReturn ONLY a JSON array of {"id": number, "score": number, "why": "under 12 words"}.\n\n' + lines;
  try {
    const arr = J.parseJSONArray(await askClaude(prompt, 'default')) || [];
    const map = {};
    for (const o of arr) { const c = cands[Number(o && o.id)]; const sc = Number(o && o.score); if (c && sc >= 0 && sc <= 100) map[c.a.key] = { score: Math.round(sc), why: J.cleanDashes(String(o.why || '').slice(0, 90)) }; }
    store.apRank = { day: J.localISO(Date.now()), sig, map }; save();
  } catch (e) { S.err.aprank = claudeErr(e); }
  S.apRankBusy = false;
  render();
}
function apolloPanel() {
  const cands = apCandidates(), list = apShortlist(), used = apUsedWeek(), budget = store.apBudget || 10, left = apLeft();
  if (!cands.length) return '';
  let h = '<div class="plan" style="border:1px solid var(--line);background:var(--bg)"><div class="acts" style="justify-content:space-between"><b>Apollo credits go to the likeliest replies</b><span class="meta">' + used + ' of ' + budget + ' used this week' + (S.apProfile ? ' · ' + S.apProfile.credits + ' left on your account' : '') + '</span></div>';
  if (S.editBudget) h += '<div class="acts"><label class="meta">Credits a week <input id="ap-budget" type="number" min="0" max="200" value="' + esc(budget) + '" style="width:6em;margin-left:6px"></label><button type="button" data-act="budget-save">Save</button></div>';
  h += '<p class="meta">Each company is scored on two things: it has money to hire, and you are a fit there' + (sample ? ', checked by Claude' : '') + '. Only scores of ' + AP_MIN_SCORE + ' or more, up to this week\'s budget, get a credit. Everything else waits.</p>';
  if (!left) h += '<p class="okm">This week\'s budget is used. The shortlist refills on Monday.</p>';
  else if (!list.length) h += '<p class="meta">Nobody scores high enough this week. That saves your credits.</p>';
  else h += '<ol>' + list.map((c) => '<li><b>' + esc(c.a.company) + '</b> <span class="chip ok">' + c.score + '</span> <span class="meta">' + esc((c.claude && c.claude.why) || c.why.slice(0, 3).join(', ')) + '</span>' + (nameFor(c.a) ? '' : ' <span class="chip">needs a name</span>') + '</li>').join('') + '</ol>';
  const named = list.filter((c) => nameFor(c.a)).length;
  h += '<div class="acts">' + (named && !(S.bulk && S.bulk.running) ? '<button type="button" class="blue" data-act="bulk-apollo">Find emails for these ' + named + ', up to ' + named + ' credits</button>' : '') + (sample ? '<button type="button" data-act="aprank"' + (S.apRankBusy ? ' disabled' : '') + '>' + (S.apRankBusy ? 'Claude is ranking' : 'Re-rank with Claude') + '</button>' : '') + '<button type="button" data-act="budget">Change budget</button></div>';
  if (S.err.aprank) h += '<p class="err">' + esc(S.err.aprank) + '</p>';
  return h + '</div>';
}

/* --- Apollo ---
   Tools as the Apollo.io connector names them: apollo_people_match (1 credit per matched person, 0 if not found)
   and apollo_mixed_people_api_search (people search; not included on Apollo's free plan). */
const AP_MATCH = 'apollo_people_match', AP_SEARCH = 'apollo_mixed_people_api_search';
const apSchema = {};
async function apolloSchema(tool) { try { const d = await mcp.describeTool(AP, tool); return (d && d.inputSchema && d.inputSchema.properties) || null; } catch (e) { return null; } }
function apolloPayloadError(p) { if (p && typeof p === 'object' && (p.error || p.error_code)) throw { code: 'apollo_error', apolloCode: p.error_code || (p.error_details && p.error_details.code) || '', message: String(p.error || (p.error_details && p.error_details.message) || 'Apollo error') }; return p; }
async function apolloCall(tool, v, kind) {
  if (!apSchema[tool]) apSchema[tool] = await apolloSchema(tool);
  let props = apSchema[tool];
  try { return apolloPayloadError(await call(AP, tool, J.buildApolloInput(props, v, kind), { write: true })); }
  catch (e) {
    if (props || !e || e.code !== 'tool_error') throw e;
    props = apSchema[tool] = await apolloSchema(tool); /* the first call may only have been the consent step */
    if (!props) throw e;
    return apolloPayloadError(await call(AP, tool, J.buildApolloInput(props, v, kind), { write: true }));
  }
}
let apCharged = false;
function noteApolloSpend(pl) { if (pl && (pl.person || pl.match)) apCharged = true; const m = pl && pl.mcp_credits; if (m && m.balance_after != null) S.apProfile = { credits: m.balance_after, at: Date.now() }; return pl; }
async function apolloPerson(v, prefer) {
  if (v.first) return J.findEmail(noteApolloSpend(await apolloCall(AP_MATCH, v, 'enrich')));
  const titles = prefer === 'hr' ? ['head of talent', 'talent acquisition', 'recruiter', 'hr manager', 'founder', 'ceo'] : ['founder', 'co-founder', 'ceo', 'coo', 'head of growth', 'head of product'];
  const people = J.rankPeople(J.findPeople(await apolloCall(AP_SEARCH, Object.assign({}, v, { first: '', last: '', titles }), 'search')), prefer);
  const p = people[0];
  if (!p) return null;
  const n = J.splitName(p.name);
  const r = J.findEmail(noteApolloSpend(await apolloCall(AP_MATCH, Object.assign({}, v, { first: p.first || n.first, last: p.last || n.last, id: p.id, linkedin: p.linkedin }), 'enrich')));
  return r ? Object.assign({}, r, { name: r.name || p.name, title: r.title || p.title }) : null;
}
function apKey(a) { return a.row ? 'o' + a.row.row : a.role ? 'r' + a.role.row : ''; }
function nameFor(a) { const typed = (store.names || {})[a.key]; if (typed) return typed; return a.row ? J.pocName(a.row.poc) : ''; }
async function apolloFor(a) {
  const k = apKey(a); if (!k) return;
  const n = J.splitName(nameFor(a));
  const v = a.row ? { first: n.first, last: n.last, company: J.shortCo(a.row.company), domain: J.guessDomain(a.row) } : { first: n.first, last: n.last, company: J.shortCo(a.role.company), domain: J.guessDomain(a.role) };
  apCharged = false;
  let r;
  try { r = await apolloPerson(v, a.row ? 'founder' : 'hr'); }
  finally { store.apLog = (store.apLog || []).filter((x) => x.at > Date.now() - 60 * J.DAY); store.apLog.push({ at: Date.now(), key: a.key, charged: apCharged }); save(); }
  const before = a.row ? J.emails(a.row.email).map(J.norm) : [];
  store.apollo[k] = r ? Object.assign(r, { name: r.name || nameFor(a), at: Date.now(), same: before.includes(J.norm(r.email)) }) : { none: true, at: Date.now(), note: v.first ? 'Apollo had no work email for ' + nameFor(a) : 'no name to look up' };
  if (r) todayLog().found++;
  save();
}
async function apolloOne(key, force) {
  const a = findAction(key); if (!a) return;
  const inp = $('nm-' + key);
  if (inp) { const t = inp.value.trim(); store.names = store.names || {}; if (t) store.names[key] = t; else delete store.names[key]; save(); }
  if (!force && !inShortlist(a) && !confirmForce(key)) return;
  if (!nameFor(a) && !S.apSearchOk) { S.err[key] = 'Type the name of a founder or hiring person there (LinkedIn has it), then press Find email.'; renderView(); return; }
  delete S.err[key];
  setBusy(key, 'Looking up ' + (nameFor(a) || 'people') + ' on Apollo');
  try { await apolloFor(a); } catch (e) { S.err[key] = errText(e, AP); }
  delete S.busy[key];
  render();
  loadApolloProfile();
}
function confirmForce(key) { if (S.forceAsk === key) { S.forceAsk = null; return true; } S.forceAsk = key; S.err[key] = 'Not in this week\'s shortlist. Press "Use a credit anyway" again to spend 1 credit here.'; renderView(); return false; }

/* --- tracker writes --- */
async function queueFix(key, quiet) {
  const a = findAction(key); if (!a || !a.ap || a.ap.none) return false;
  const r = a.row, ap = a.ap, n = r.row;
  if (!quiet) setBusy(key, 'Writing it to your tracker');
  try {
    const chk = await call(GS, 'get_values', { spreadsheetId: SHEET, range: "'Founder Outreach'!B" + n }, { write: true });
    if (String((chk && chk.values && chk.values[0] && chk.values[0][0]) || '').trim() !== r.company) throw { code: 'moved' };
    const note = (r.notes ? r.notes + ' | ' : '') + J.localISO(Date.now()) + ': Apollo found ' + ap.email + (ap.status ? ' (' + ap.status + ')' : '') + ' for ' + (ap.name || 'this company') + ', queued from the dashboard. ' + (r.status === 'Bounced' ? 'The earlier address bounced, so nobody got the first email. OK to send.' : 'No address was found before. OK to send.');
    const who = ap.name ? ap.name + (ap.title ? ' (' + ap.title + ')' : '') : r.poc;
    await call(GS, 'update_values', { spreadsheetId: SHEET, range: "'Founder Outreach'!E" + n + ':I' + n, values: [[who, ap.email, r.subject || '', 'Queued', note]] }, { write: true });
    Object.assign(r, { poc: who, email: ap.email, status: 'Queued', notes: note });
    if (quiet) todayLog().queued++; else bump('queued', a.company + ' queued. The noon run sends it.');
    delete S.busy[key]; render();
    return true;
  } catch (e) {
    S.err[key] = e && e.code === 'moved' ? 'That row changed in the sheet since this page loaded. Refresh and try again.' : errText(e, GS);
    delete S.busy[key]; render();
    return false;
  }
}
async function setRoleStatus(n, status, restore) {
  const r = (S.roles || []).find((x) => x.row === n); if (!r) return;
  const prev = { status: r.status, appliedOn: r.appliedOn };
  try {
    const chk = await call(GS, 'get_values', { spreadsheetId: SHEET, range: 'Roles!B' + n + ':C' + n }, { write: true });
    const v = (chk && chk.values && chk.values[0]) || [];
    if (String(v[0] || '').trim() !== r.company || String(v[1] || '').trim() !== r.role) throw { code: 'moved' };
    const applied = restore ? restore.appliedOn : status === 'Applied' ? J.localISO(Date.now()) : prev.appliedOn;
    await call(GS, 'update_values', { spreadsheetId: SHEET, range: 'Roles!L' + n + ':M' + n, values: [[status, applied || '']] }, { write: true });
    r.status = status; r.appliedOn = applied || '';
    if (!restore && status === 'Applied') bump('applied', 'Marked applied. That is one more out there.');
    S.undo = restore ? null : { n, prev, label: J.shortCo(r.company) + ' marked ' + (status === 'Applied' ? 'applied' : 'skipped') + ' in your tracker.' };
  } catch (e) { toast(e && e.code === 'moved' ? 'That row changed in the sheet since this page loaded. Refresh and try again.' : errText(e, GS)); }
  render();
}

/* --- drafting --- */
function convo(msgs) { return (msgs || []).slice(-6).map((m) => 'From ' + (J.isMe(m.sender) ? 'Yudhajit' : m.sender) + ' to ' + [...(m.toRecipients || []), ...(m.ccRecipients || [])].join(', ') + ' on ' + fmtWhen(J.idTime(m.id)) + ':\n' + J.stripQuoted(m.plaintextBody || m.snippet || '').slice(0, 1500)).join('\n\n'); }
function rules(limit) { return 'Facts about him (use only these; never invent metrics, employers, dates, projects or skills):\n- ' + ABOUT + '\n\nStyle: direct and warm, sounds like a real person, short sentences, under ' + limit + ' words. No emojis, no hashtags, no em dashes or en dashes, no "I hope this finds you well", no buzzwords. Anything you do not know (times, salary, links) goes in [square brackets] for him to fill. Write only the email body, no subject line.\nEnd with exactly:\n' + SIGN; }
async function threadFull(id) {
  const th = await read(GM, 'get_thread', { threadId: id, messageFormat: 'PLAIN_TEXT' }, true);
  return ((th && th.messages) || []).slice().sort((a, b) => J.idTime(a.id) - J.idTime(b.id));
}
async function prepareDraft(a) {
  const ap = a.ap && !a.ap.none ? a.ap : null;
  if (a.type === 'reply' || a.type === 'redirect') {
    const rep = a.rep, ana = rep.ana, inThread = new Set(rep.people.map(J.norm));
    const wt = (ana && ana.write_to) || [];
    const outside = wt.filter((e) => !inThread.has(J.norm(e)));
    let to = [rep.from], cc = [], replyTo = rep.lastInboundId, newThread = false, subject = /^re:/i.test(rep.subject) ? rep.subject : 'Re: ' + rep.subject, how = '';
    if (outside.length) { to = outside; cc = []; replyTo = ''; newThread = true; subject = rep.company + ': ' + (firstOf(rep.fromName) || 'your team') + ' suggested I write'; how = 'This is a NEW email to ' + outside.join(', ') + ', because ' + (rep.fromName || rep.from) + ' told him to write there. Open by saying who pointed him there, then say what he wants in two lines.'; }
    else if (wt.length) { to = wt; cc = [rep.from]; how = 'Reply all. ' + (rep.fromName || rep.from) + ' passed him to ' + wt.join(', ') + '. Thank them in a few words, then speak to the new person directly.'; }
    const ctx = rep.ref === 'out' ? 'He cold-emailed ' + rep.company + ' (' + rep.row.what + '; ' + rep.row.signal + ') hoping for a product, growth or ops role.' : 'He applied for ' + rep.row.role + ' at ' + rep.company + '.';
    const prompt = 'Write the next email from Yudhajit Mondal in this job-hunt thread.\n\n' + rules(110) + '\n\nWhat Claude understood: ' + (ana ? ana.summary + ' Next step: ' + ana.next_step : 'not analysed yet') + '\n' + (how || 'Answer exactly what they said or asked. If they propose a call or ask for times, accept and offer two [day, time] slots. If they ask for a resume, say it is attached. If it is a rejection, thank them in two lines and ask to stay in touch.') + '\n\nContext: ' + ctx + '\n\nThe thread, oldest first:\n---\n' + convo(rep.msgs) + '\n---';
    return { to, cc, replyTo, newThread, subject, prompt };
  }
  if (a.type === 'followup') {
    const msgs = await threadFull(a.hit.threadId);
    const mine = msgs.filter((m) => J.isMe(m.sender));
    if (!mine.length) throw { message: 'could not find your original email' };
    if (msgs.some((m) => !J.isMe(m.sender))) throw { message: 'someone already replied in this thread, check Gmail' };
    const orig = mine[0];
    const toPerson = ap && !ap.same;
    const base = 'Original email he sent ' + ago(a.hit.at) + ' to ' + (orig.toRecipients || []).join(', ') + ', subject "' + (orig.subject || a.hit.subject) + '":\n---\n' + J.stripQuoted(orig.plaintextBody || orig.snippet || '').slice(0, 1800) + '\n---\nCompany: ' + a.company + '. What they do: ' + a.row.what + '. Their news: ' + a.row.signal + '.';
    if (toPerson) return { to: [ap.email], cc: [], replyTo: '', newThread: true, subject: orig.subject || a.hit.subject, prompt: 'Write a short first email from Yudhajit Mondal to ' + ap.name + (ap.title ? ' (' + ap.title + ')' : '') + ' at ' + a.company + '. Last week he wrote to a ' + (a.quality === 'generic' ? 'generic company inbox' : 'guessed address') + ' and got no answer, so this goes to the right person directly. Say that in half a line, then make the case fresh in 2 or 3 lines tied to their news, and ask for 15 minutes. Open with "Hi ' + firstOf(ap.name) + ',".\n\n' + rules(100) + '\n\n' + base };
    return { to: orig.toRecipients || [], cc: orig.ccRecipients || [], replyTo: msgs[msgs.length - 1].id, newThread: false, subject: /^re:/i.test(orig.subject || '') ? orig.subject : 'Re: ' + (orig.subject || a.hit.subject), prompt: 'Write a follow-up from Yudhajit Mondal that will sit as a reply on top of his original email below. Do not repeat the original. Add one new reason to talk, tied to their news or what they do (a question or a concrete idea), and ask for 15 minutes. Open with "Hi ' + (firstOf(J.pocName(a.row.poc)) || 'there') + ',".\n\n' + rules(80) + '\n\n' + base };
  }
  if (a.type === 'fix') {
    if (!ap) throw { message: 'find a person on Apollo first' };
    return { to: [ap.email], cc: [], replyTo: '', newThread: true, subject: a.row.subject || a.company + ': product, growth or ops help', prompt: 'Write a first cold email from Yudhajit Mondal to ' + ap.name + (ap.title ? ' (' + ap.title + ')' : '') + ' at ' + a.company + '. Open with "Hi ' + firstOf(ap.name) + ',". One line on why their news caught his eye, one or two lines on what he has done that fits, then ask for 15 minutes about a product, growth or ops role.\n\n' + rules(120) + '\n\nWhat they do: ' + a.row.what + '\nTheir news: ' + a.row.signal };
  }
  if (a.type === 'nudge') {
    if (!ap) throw { message: 'find a person on Apollo first' };
    const r = a.role;
    return { to: [ap.email], cc: [], replyTo: '', newThread: true, subject: 'Applied for ' + r.role + ': Yudhajit Mondal', prompt: 'Write a short email from Yudhajit Mondal to ' + ap.name + (ap.title ? ' (' + ap.title + ')' : '') + ' at ' + a.company + '. He applied for ' + r.role + ' (' + [r.type, r.location].filter(Boolean).join(', ') + ') on ' + dayStr(r.appliedOn) + '. Say so, give the one or two facts about him that fit this role best, and ask whether he can share more or set up a short call. Open with "Hi ' + firstOf(ap.name) + ',".\n\n' + rules(100) + '\n\nWhy the role fits him, from his tracker: ' + (r.why || 'not noted') };
  }
  throw { message: 'nothing to draft' };
}
async function draftItem(key, quiet) {
  const a = findAction(key); if (!a) return false;
  delete S.err[key];
  if (!quiet) setBusy(key, a.rep ? 'Claude is drafting from the thread' : 'Reading the thread and drafting');
  try {
    const p = await prepareDraft(a);
    const text = J.cleanDashes(await askClaude(p.prompt, 'default'));
    S.ed[key] = { to: p.to, cc: p.cc, replyTo: p.replyTo, newThread: p.newThread, subject: p.subject, text };
    store.texts[key] = { text, to: p.to, cc: p.cc, replyTo: p.replyTo, newThread: p.newThread, subject: p.subject };
    save();
    delete S.busy[key];
    if (!quiet) render();
    return true;
  } catch (e) {
    S.err[key] = e && e.code ? (e.code === 'no_claude' || e.code === 'rate_limited' || e.code === 'not_granted' ? claudeErr(e) : errText(e, GM)) : 'Could not draft: ' + String((e && e.message) || e);
    delete S.busy[key];
    if (!quiet) render();
    return false;
  }
}
function openDraft(key) {
  const t = store.texts[key];
  if (t) { S.ed[key] = Object.assign({}, t); render(); return; }
  draftItem(key, false);
}
async function saveDraft(key, quiet) {
  const e = S.ed[key] || (store.texts[key] && Object.assign({}, store.texts[key]));
  if (!e) return false;
  const ta = $('ta-' + key); if (ta) e.text = ta.value;
  if (!String(e.text || '').trim()) { e.err = 'The email is empty.'; S.ed[key] = e; renderView(); return false; }
  e.busy = 'Saving to Gmail'; e.err = ''; S.ed[key] = e; if (!quiet) renderView();
  try {
    const input = { to: e.to, subject: e.subject, body: J.cleanDashes(e.text) };
    if (e.cc && e.cc.length) input.cc = e.cc;
    if (e.replyTo) input.replyToMessageId = e.replyTo;
    const res = await call(GM, 'create_draft', input, { write: true });
    e.url = safeUrl(res && res.viewUrl); e.done = true; e.busy = '';
    if (quiet) todayLog().drafts++; else bump('drafts', 'Draft saved to Gmail. One more conversation moving.');
    store.drafts[key] = { at: Date.now() }; delete store.texts[key]; save();
    if (!quiet) render();
    return true;
  } catch (err) {
    const c = err && err.code;
    e.busy = ''; e.err = errText(err, GM) + (c === 'server_unavailable' || c === 'upstream_error' ? ' It may have saved anyway, so check your Gmail drafts before trying again.' : '');
    if (!quiet) render();
    return false;
  }
}
async function autoDraftTop() {
  if (!sample) return;
  const top = actions.filter((a) => (a.type === 'reply' || a.type === 'redirect') && !store.texts[a.key] && !store.drafts[a.key]).slice(0, 4);
  for (const a of top) { await draftItem(a.key, true); }
  if (top.length) render();
}

/* --- bulk --- */
async function runBulk(label, items, fn) {
  if (!items.length) return;
  S.bulk = { running: true, label, done: 0, total: items.length, stop: false, msg: '' };
  renderView();
  let ok = 0, fail = 0, last = '';
  for (const a of items) {
    if (S.bulk.stop) break;
    try { if (await fn(a)) ok++; else { fail++; last = S.err[a.key] || ''; } }
    catch (e) { fail++; last = (e && e.message) || ''; if (e && e.code !== 'tool_error' && !e.retryable) break; }
    S.bulk.done = ok + fail;
    derive(); renderView();
  }
  S.bulk = { running: false, msg: label + ': ' + ok + ' done' + (fail ? ', ' + fail + ' not done. ' + String(last).slice(0, 140) : '.'), err: fail > 0 && !ok };
  save();
  if (ok) celebrate(label + ': ' + ok + ' done. Nice.');
  render();
}
const bulkApollo = () => runBulk('Apollo lookups', apShortlist().map((c) => c.a).filter((a) => nameFor(a)), async (a) => { try { await apolloFor(a); return true; } catch (e) { S.err[a.key] = errText(e, AP); throw Object.assign({}, e, { message: errText(e, AP) }); } }).then(loadApolloProfile);
const bulkQueue = () => runBulk('Queued', actions.filter((a) => a.type === 'fix' && a.ap && !a.ap.none), (a) => queueFix(a.key, true));
const bulkFollowups = () => runBulk('Follow-ups drafted', actions.filter((a) => a.type === 'followup' && !store.texts[a.key] && (!(a.quality === 'generic' || a.quality === 'guessed') || a.ap)).slice(0, 8), (a) => draftItem(a.key, true));
const bulkSave = () => runBulk('Saved to Gmail', actions.filter((a) => store.texts[a.key] && !store.drafts[a.key]), (a) => saveDraft(a.key, true));

/* ================= events ================= */
function setTab(t) {
  if (!TABS.some((x) => x.id === t)) t = 'numbers';
  S.tab = t;
  if (location.hash !== '#' + t) { try { history.replaceState(null, '', '#' + t); } catch (e) { location.hash = t; } }
  render();
}
document.addEventListener('click', (ev) => {
  const tb = ev.target.closest('[data-tab]');
  if (tb) { if (S.drill && tb.dataset.tab === 'numbers') S.drill = null; setTab(tb.dataset.tab); return; }
  const dr = ev.target.closest('[data-drill]');
  if (dr && !ev.target.closest('a')) { openDrill(dr.dataset.drill); return; }
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const act = b.dataset.act, key = b.dataset.key, n = Number(b.dataset.row);
  switch (act) {
    case 'refresh': loadAll(true); break;
    case 'install': {
      if (!desk || !desk.install) return;
      const fn = S.install === 'installed' && desk.install.open ? desk.install.open : desk.install.request;
      fn.call(desk.install).then((r) => { if (r === 'installed') S.install = 'installed'; renderTop(); }, () => toast('Use Install as app in the artifact menu of the Claude desktop app.'));
      break;
    }
    case 'apollo': apolloOne(key, true); break;
    case 'apollo-force': apolloOne(key, false); break;
    case 'aprank': rankApolloWithClaude(true); break;
    case 'budget': S.editBudget = !S.editBudget; renderView(); break;
    case 'budget-save': { const v = Math.max(0, Math.min(200, Number(($('ap-budget') || {}).value) || 0)); store.apBudget = v; save(); S.editBudget = false; render(); break; }
    case 'queue': queueFix(key, false); break;
    case 'draft': openDraft(key); break;
    case 'redraft': draftItem(key, false); break;
    case 'save': saveDraft(key, false); break;
    case 'close': { const ta = $('ta-' + key); if (ta && store.texts[key]) { store.texts[key].text = ta.value; save(); } delete S.ed[key]; render(); break; }
    case 'snooze': store.snooze[key] = Date.now() + 3 * J.DAY; save(); render(); toast('Snoozed for 3 days.'); break;
    case 'done': store.handled[key] = Date.now(); save(); render(); break;
    case 'plan': makePlan(true); break;
    case 'actf': S.actF = b.dataset.v; S.showN = 25; renderView(); break;
    case 'more': S.showN += 25; renderView(); break;
    case 'pmore': S.pipeN += 120; renderView(); break;
    case 'chan': S.chan = b.dataset.v; S.pipeN = 120; renderView(); break;
    case 'bulk-apollo': bulkApollo(); break;
    case 'bulk-queue': bulkQueue(); break;
    case 'bulk-fu': bulkFollowups(); break;
    case 'bulk-save': bulkSave(); break;
    case 'stop': if (S.bulk) S.bulk.stop = true; break;
    case 'back': S.drill = null; S.bulk = null; render(); break;
    case 'rest': S.showRest = !S.showRest; renderView(); break;
    case 'goals': S.editGoals = true; renderTop(); break;
    case 'goals-save': { const a1 = Math.max(1, Math.min(500, Number(($('g-apps') || {}).value) || 20)), p1 = Math.max(1, Math.min(2000, Number(($('g-people') || {}).value) || 60)); store.goals = { apps: a1, people: p1 }; save(); S.editGoals = false; renderTop(); break; }
    case 'dmore': S.dN += 60; renderView(); break;
    case 'd-apollo': if (S.drillBulk && S.drillBulk.apollo) runBulk('Apollo lookups', S.drillBulk.apollo.slice(0, apLeft()), async (a) => { try { await apolloFor(a); return true; } catch (e) { S.err[a.key] = errText(e, AP); throw Object.assign({}, e, { message: errText(e, AP) }); } }); break;
    case 'd-queue': if (S.drillBulk && S.drillBulk.queue) runBulk('Queued', S.drillBulk.queue, (a) => queueFix(a.key, true)); break;
    case 'applied': b.disabled = true; setRoleStatus(n, 'Applied'); break;
    case 'skip': b.disabled = true; setRoleStatus(n, 'Skipped'); break;
    case 'undo': if (S.undo) { const u = S.undo; S.undo = null; setRoleStatus(u.n, u.prev.status, u.prev); } break;
    case 'copyprof': if (S.profile && S.profile.text && navigator.clipboard) navigator.clipboard.writeText(S.profile.text).then(() => toast('Answers copied.'), () => toast('Copy was blocked here. Select the text and copy it.')); break;
  }
});
document.addEventListener('input', (ev) => {
  const t = ev.target;
  if (t.dataset && t.dataset.key && S.ed[t.dataset.key]) { S.ed[t.dataset.key].text = t.value; if (store.texts[t.dataset.key]) { store.texts[t.dataset.key].text = t.value; save(); } }
  else if (t.id === 'dq') { S.dq = t.value; S.dN = 60; const pos = t.selectionStart; renderView(); const q = $('dq'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (e) {} } }
  else if (t.id === 'q') { S.q = t.value; S.pipeN = 120; const pos = t.selectionStart; renderView(); const q = $('q'); if (q) { q.focus(); try { q.setSelectionRange(pos, pos); } catch (e) {} } }
});
document.addEventListener('change', (ev) => { if (ev.target.id === 'stat') { S.stat = ev.target.value; S.pipeN = 120; renderView(); } });
document.addEventListener('keydown', (ev) => { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches && ev.target.matches('div[data-drill]')) { ev.preventDefault(); openDrill(ev.target.dataset.drill); } });
window.addEventListener('hashchange', () => { const t = location.hash.slice(1); if (t && t !== S.tab) setTab(t); });

/* ================= desktop app ================= */
function drawIcon() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const rr = (x, y, w, h, r) => { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); g.fill(); };
  g.fillStyle = '#0b1f4b'; rr(8, 8, 240, 240, 56);
  [[60, 150, 68, '#7aa0ff'], [104, 120, 104, '#62d8a5'], [148, 92, 140, '#ffffff']].forEach(([x, h, y, col]) => { g.fillStyle = col; rr(x - 20, 200 - h, 34, h, 8); });
  g.fillStyle = '#e0115f'; g.beginPath(); g.arc(196, 70, 22, 0, Math.PI * 2); g.fill();
  return c.toDataURL('image/png');
}
function badge(n) { if (S.inApp && desk && desk.app && desk.app.dock) desk.app.dock.setBadge(n > 0 ? String(n) : '').catch(() => {}); }
async function initDesktop() {
  desk = await cap('desktop');
  if (desk && desk.app && desk.app.dock) { S.inApp = true; desk.app.dock.setIcon(drawIcon()).catch(() => {}); render(); return; }
  try { S.install = (desk && desk.install && (await desk.install.state())) || 'unavailable'; } catch (e) { S.install = 'unavailable'; }
  renderTop();
}

/* ================= start ================= */
S.tab = TABS.some((t) => t.id === location.hash.slice(1)) ? location.hash.slice(1) : 'numbers';
render();
(async () => {
  [mcp, sample] = await Promise.all([cap('mcp'), cap('sample')]);
  initDesktop();
  if (!mcp) { S.err.sheet = 'Open this page in Claude (web or desktop app) to load your tracker and Gmail.'; render(); return; }
  loadAll(false);
})();
}
