/* Pure data logic for the job hunt control room. No DOM, no network. */
(function (root) {
  const ME = 'yudhajitmondal24@gmail.com';
  const DAY = 86400000;
  const EMAIL_RE = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
  const GENERIC = new Set(['gmail.com', 'googlemail.com', 'yahoo.com', 'yahoo.in', 'outlook.com', 'hotmail.com', 'icloud.com', 'proton.me', 'protonmail.com', 'rediffmail.com']);
  const NOT_COMPANY = /(linkedin|inc42|entrackr|yourstory|techcrunch|producthunt|startupfeed|indianstartupnews|indianstartuptimes|lapaasvoice|convergence-now|bwdisrupt|startupreader|enablersinvestment|scommerce|altbollywood|analyticsindiamag|techstartups|techfundingnews|happenrecently|theorg|specialeinvest|jsv|keka|lever|greenhouse|ashbyhq|wellfound|cutshort|weekday|builtin|indiaai|google|dns|rippling|kula|ycombinator|crunchbase|foundit|internshala|tally|stackforce|gust|prospeo|leadiq|rocketreach|bounceban|contactout|roundfunded|seedcamp|accel|blume|freehire|hiredoor|instahyre|naukri|indeed)\./i;
  const INBOX_LOCAL = /^(hello|hi|hey|info|contact|contactus|careers|career|jobs|job|join|joinus|team|founders|founder|hr|talent|people|recruit|recruiting|recruitment|hiring|support|care|connect|admin|sales|office|wecare|enquiry|enquiries|query|queries|mail|po|business|partnerships|press|media)$/i;
  const APPLIED = new Set(['Applied', 'Applied by email']);

  const s = (v) => (v == null ? '' : String(v));
  const emails = (v) => [...new Set((s(v).match(EMAIL_RE) || []).map((e) => e.toLowerCase()))];
  const norm = (e) => { e = s(e).toLowerCase().trim(); const i = e.indexOf('@'); return i < 0 ? e : e.slice(0, i).replace(/\./g, '') + e.slice(i); };
  const domainOf = (e) => { e = s(e); const i = e.indexOf('@'); return i < 0 ? '' : e.slice(i + 1).toLowerCase(); };
  const localOf = (e) => s(e).split('@')[0].toLowerCase();
  const isMe = (e) => norm(e) === norm(ME);
  const isGenericAddr = (e) => INBOX_LOCAL.test(localOf(e).replace(/[._-]/g, ''));
  function idTime(id) { try { return Number(BigInt('0x' + s(id)) >> 20n); } catch (e) { return 0; } }
  function localISO(t) { const d = new Date(t); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function startOfToday(now) { const d = new Date(now); d.setHours(0, 0, 0, 0); return d.getTime(); }
  function isoTime(iso) { if (!/^\d{4}-\d{2}-\d{2}/.test(s(iso))) return 0; const [y, m, d] = s(iso).slice(0, 10).split('-').map(Number); return new Date(y, m - 1, d, 12).getTime(); }
  function countBy(arr, fn) { const m = new Map(); for (const x of arr) { const k = fn(x); if (k == null || k === '') continue; m.set(k, (m.get(k) || 0) + 1); } return [...m.entries()].map(([k, v]) => ({ k, v })).sort((a, b) => b.v - a.v); }
  function median(a) { if (!a.length) return null; const b = a.slice().sort((x, y) => x - y); const m = Math.floor(b.length / 2); return b.length % 2 ? b[m] : (b[m - 1] + b[m]) / 2; }

  /* ---------- sheets ---------- */
  function rowsOf(values, map) {
    const out = [];
    (values || []).slice(1).forEach((r, i) => {
      if (!r || !r.some((c) => s(c).trim())) return;
      const o = { row: i + 2 };
      map.forEach((k, j) => { o[k] = s(r[j]).trim(); });
      out.push(o);
    });
    return out;
  }
  const parseRoles = (v) => rowsOf(v, ['found', 'company', 'role', 'type', 'location', 'signal', 'source', 'link', 'fit', 'why', 'resume', 'status', 'appliedOn', 'notes']);
  const parseOutreach = (v) => rowsOf(v, ['found', 'company', 'what', 'signal', 'poc', 'email', 'subject', 'status', 'notes']);
  const parseAlerts = (v) => rowsOf(v, ['date', 'jobId', 'company', 'role', 'location', 'decision', 'reason']);

  /* ---------- channels and buckets ---------- */
  function channelOfRole(r) { return /linkedin/i.test(r.source) && !/funded startups/i.test(r.source) ? 'linkedin' : 'company'; }
  function channelOfOut(r) { return /^(applied|needs yudha)\b/i.test(r.signal) || /\b(intern|internship|analyst|associate|manager|founder'?s office|role)\b[^.]*\bposted\b/i.test(r.signal) ? 'appmail' : 'founder'; }
  const CHANNEL_LABEL = { linkedin: 'LinkedIn applications', company: 'Company site applications', founder: 'Founder reach-outs', appmail: 'Emails about an application' };
  function sourceBucket(r) {
    const x = s(r.source);
    if (/linkedin alert/i.test(x)) return 'LinkedIn alerts';
    if (/funded startups/i.test(x)) return 'Funded startups sweep';
    if (/linkedin/i.test(x)) return 'LinkedIn search';
    if (/lever|greenhouse|ashby|workable|smartrecruiters|keka|kula|jazzhr|oracle/i.test(x)) return 'Company ATS pages';
    if (/wellfound/i.test(x)) return 'Wellfound';
    if (/y ?combinator|yc /i.test(x)) return 'YC jobs';
    return 'Other boards';
  }
  function cityOf(loc) {
    const l = s(loc);
    if (!l) return 'Not stated';
    if (/bangalore|bengaluru/i.test(l)) return 'Bengaluru';
    if (/gurgaon|gurugram/i.test(l)) return 'Gurugram';
    if (/remote/i.test(l)) return 'Remote';
    if (/mumbai|thane|navi mumbai/i.test(l)) return 'Mumbai';
    if (/delhi|noida|ncr/i.test(l)) return 'Delhi NCR';
    if (/pune/i.test(l)) return 'Pune';
    if (/hyderabad/i.test(l)) return 'Hyderabad';
    if (/chennai/i.test(l)) return 'Chennai';
    return l.split(/[,(\/|;]/)[0].trim() || 'Not stated';
  }
  function typeOf(r) { return /intern/i.test(r.type + ' ' + r.role) ? 'Internship' : /full/i.test(r.type) ? 'Full-time' : (r.type || 'Not stated'); }
  function blockerOf(notes) {
    const n = s(notes).toLowerCase();
    if (/current (salary|stipend|ctc)|salary|ctc/.test(n)) return 'Asks current salary or stipend';
    if (/resume file|attach|upload|file upload|folder on/.test(n)) return 'Resume could not be attached';
    if (/sign.?in|log.?in|register|account|password/.test(n)) return 'Sign-in or account wall';
    if (/captcha/.test(n)) return 'CAPTCHA';
    if (/internshala|google form|forms\.gle|jobvite|tally|not an approved|not on the approved|shortener|agency/.test(n)) return 'Form on an unapproved site';
    if (/offline|unreachable/.test(n)) return 'Laptop was offline';
    return 'Something else';
  }
  function skipReasonOf(reason) {
    const x = s(reason).toLowerCase();
    if (/no longer accepting|closed|expired|404/.test(x)) return 'Posting closed';
    if (/\d+\s*\+?\s*(-|to)?\s*\d*\s*(yrs|years)|yrs|years|experience/.test(x)) return 'Needs 2+ years';
    if (/senior|lead|head|director|principal|group pm|manager role|vp/.test(x)) return 'Too senior a title';
    if (/engineer|engineering|developer|sde|software|mechanical|design role|technical|data scien/.test(x)) return 'Engineering or other track';
    if (/outside india|location|relocat|us only|uk|usa/.test(x)) return 'Location';
    if (/stipend|unpaid|pay/.test(x)) return 'Pay too low';
    if (/fee|scam|genuine|bank|pan|aadhaar/.test(x)) return 'Looked unsafe';
    if (/sales|marketing|hr|recruit|content|support|ops/.test(x)) return 'Different function';
    return 'Other';
  }
  function addrQuality(r) {
    const es = emails(r.email);
    if (!es.length) return 'missing';
    if (/apollo found/i.test(r.notes)) return 'apollo';
    if (isGenericAddr(es[0])) return 'generic';
    if (/guess|pattern|prospeo|leadiq|bounceban|contactout|low confidence|inferred|mx.?check|mx confirmed|to left empty|no published/i.test(r.notes)) return 'guessed';
    return 'published';
  }
  const QUALITY_LABEL = { published: 'Named person, published', guessed: 'Named person, guessed', generic: 'Generic inbox', apollo: 'Found on Apollo', missing: 'No address yet' };

  /* ---------- gmail ---------- */
  function sentIndex(threads, now) {
    const byAddr = new Map(), msgs = [];
    const t0 = startOfToday(now || Date.now());
    let today = 0;
    for (const t of threads || []) {
      const mine = (t.messages || []).filter((m) => isMe(m.sender));
      if (!mine.length) continue;
      for (const m of mine) { const at = idTime(m.id); if (at >= t0) today++; const raw = [...(m.toRecipients || []), ...(m.ccRecipients || [])]; msgs.push({ at, to: raw.map(norm), toRaw: raw, subject: s(m.subject), threadId: t.id || m.threadId, id: m.id }); }
      const first = mine.reduce((a, m) => (idTime(m.id) < idTime(a.id) ? m : a));
      const last = mine.reduce((a, m) => (idTime(m.id) > idTime(a.id) ? m : a));
      const info = { threadId: t.id || first.threadId, firstId: first.id, lastId: last.id, at: idTime(first.id), subject: s(first.subject), count: mine.length };
      for (const r of [...(first.toRecipients || []), ...(first.ccRecipients || [])]) {
        const k = norm(r), prev = byAddr.get(k);
        if (!prev || prev.at < info.at) byAddr.set(k, info);
      }
    }
    return { byAddr, today, msgs };
  }
  function sentHit(sent, row) { if (!sent) return null; for (const e of emails(row.email)) { const h = sent.byAddr.get(norm(e)); if (h) return h; } return null; }
  function outreachDomains(out) {
    const m = new Map();
    for (const r of out) for (const e of emails(r.email)) {
      const d = domainOf(e), key = GENERIC.has(d) ? norm(e) : d;
      const arr = m.get(key) || [];
      if (!arr.includes(r)) arr.push(r);
      m.set(key, arr);
    }
    return m;
  }
  function rowForSender(domMap, sender) {
    const d = domainOf(sender), arr = domMap.get(GENERIC.has(d) ? norm(sender) : d);
    if (!arr || !arr.length) return null;
    return arr.reduce((a, r) => (r.found > a.found ? r : a));
  }
  function companyKey(name) { return s(name).toLowerCase().replace(/\(.*?\)/g, ' ').replace(/\b(pvt|private|ltd|limited|inc|llp|technologies|technology|labs|group|india|\.com|\.ai)\b/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function matchCompany(roles, text, senderDomain) {
    const t = ' ' + s(text).toLowerCase().replace(/[^a-z0-9 ]/g, ' ') + ' ', dom = s(senderDomain).replace(/[^a-z0-9]/g, '');
    let best = null;
    for (const r of roles) {
      if (!APPLIED.has(r.status) && r.status !== 'Needs Yudha') continue;
      const k = companyKey(r.company);
      if (k.length < 4) continue;
      if ((t.includes(' ' + k + ' ') || (dom && dom.includes(k.replace(/ /g, '')))) && (!best || k.length > companyKey(best.company).length)) best = r;
    }
    return best;
  }
  function stripQuoted(text) {
    let t = s(text).replace(/\r/g, '');
    const cut = t.search(/\n\s*On [^\n]{3,200}\n?[^\n]{0,80}wrote:|\n-{2,}\s*Original Message|\nFrom: [^\n]+\n(Sent|Date): /i);
    if (cut > 0) t = t.slice(0, cut);
    return t.split('\n').filter((l) => !/^\s*>/.test(l)).join('\n').replace(/https:\/\/www\.google\.com\/url\?q=(\S+?)&\S*/g, '$1').trim();
  }
  function classify(subject, body) {
    const b = stripQuoted(body).slice(0, 2500), all = s(subject) + '\n' + b;
    if (/out of (the )?office|automatic reply|auto.?reply|away from (the )?office|on (annual |sick |maternity |paternity )?leave|limited access to (my )?e-?mail|will be back on|currently travell?ing/i.test(all)) return 'ooo';
    if (/unfortunately|not (be )?moving forward|won'?t be moving|will not be moving|regret to|no (open )?(roles|positions|openings)|not (currently )?hiring|aren'?t hiring|position (has been|is) filled|decided to (go|proceed|move forward) with|not a (good )?fit|keep your (profile|resume|cv) on file|not able to (take|offer)/i.test(b)) return 'no';
    if (/\b(call|chat|connect|meet|meeting|schedule|calendly|interview|available|availability|slot|resume|cv|portfolio|assignment|task|send (me|over|us)|let'?s|would love|happy to|share more|tell me more|email the team|reach out|apply|hiring|join us)\b|join@|careers@|jobs@/i.test(b)) return 'warm';
    return 'look';
  }
  const INTENT_LABEL = { interview: 'Interview', call: 'Wants a call', redirect: 'Pointed you somewhere', forwarded: 'Passed you on', asks_for_info: 'Asked for something', positive: 'Interested', rejection: 'Not now', auto_reply: 'Auto-reply', other: 'Read it', warm: 'Wants something', look: 'Read it', no: 'Not now', ooo: 'Auto-reply', answered: 'You replied' };

  /* ---------- people ---------- */
  function pocName(v) {
    let t = s(v);
    if (/not named|not found|unknown|team$/i.test(t)) return '';
    t = t.split('(')[0].split(/,|;|\band\b|&/)[0];
    return t.replace(/\b(Dr|Prof|Mr|Ms|Mrs)\.?\s+/gi, '').replace(/\s+/g, ' ').trim();
  }
  function splitName(n) { const p = s(n).split(/\s+/).filter(Boolean); return { first: p[0] || '', last: p.slice(1).join(' ') }; }
  function guessDomain(row) {
    for (const e of emails(row.email)) { const d = domainOf(e); if (!GENERIC.has(d)) return d; }
    const found = (s(row.notes) + ' ' + s(row.what) + ' ' + s(row.link)).match(/\b(?:[a-z0-9-]+\.)+(?:com|in|ai|co|io|club|live|app|tech|so|dev|space|bio|money|market|health|us|xyz|org)\b/gi) || [];
    for (const x of found) if (!NOT_COMPANY.test(x + '.') && !NOT_COMPANY.test(x)) return x.toLowerCase().replace(/^www\./, '');
    return '';
  }
  function cleanDashes(t) { return s(t).replace(/\s*[—–]\s*/g, ', ').replace(/ ,/g, ','); }
  function shortCo(c) { return s(c).split('(')[0].trim(); }

  /* ---------- outcomes ---------- */
  const humanReply = (r) => { const i = r.ana && r.ana.intent; return i ? i !== 'auto_reply' : r.cls !== 'ooo'; };
  const replyKind = (r) => (r.answered ? 'answered' : (r.ana && r.ana.intent) || r.cls);
  function outcomeOf(row, outReplies) {
    if (row.status === 'Bounced') return 'bounced';
    if (row.status === 'Drafted') return 'unsent';
    if (row.status === 'Queued') return 'queued';
    if (row.status !== 'Sent') return '';
    const rs = outReplies.filter((x) => x.row.row === row.row);
    if (!rs.length) return 'silent';
    const k = rs.map(replyKind);
    if (k.some((x) => /rejection|^no$/.test(x))) return 'no';
    if (k.every((x) => /auto_reply|ooo/.test(x))) return 'auto';
    return 'warm';
  }
  const OUTCOME_LABEL = { warm: 'Positive or open reply', no: 'Said not now', auto: 'Auto-reply only', silent: 'Still in their inbox', bounced: 'Needs a new address', unsent: 'Waiting for an address', queued: 'Queued to send' };

  /* ---------- stats ---------- */
  function computeStats(c) {
    const roles = c.roles || [], out = c.out || [], reps = c.replies || [], alerts = c.alerts || [], now = c.now || Date.now();
    const st = {};
    const rc = { total: roles.length, waiting: 0, applied: 0, needs: 0, closed: 0 };
    for (const r of roles) { if (r.status === 'Shortlisted') rc.waiting++; else if (APPLIED.has(r.status)) rc.applied++; else if (r.status === 'Needs Yudha') rc.needs++; else if (/closed|skipped/i.test(r.status)) rc.closed++; }
    st.roles = rc;
    const oc = { total: out.length, sent: 0, bounced: 0, unsent: 0, queued: 0, missing: 0 };
    for (const r of out) { if (r.status === 'Sent') oc.sent++; else if (r.status === 'Bounced') oc.bounced++; else if (r.status === 'Drafted') { oc.unsent++; if (!emails(r.email).length) oc.missing++; } else if (r.status === 'Queued') oc.queued++; }
    st.out = oc;

    const outReplies = reps.filter((r) => r.ref === 'out');
    const human = humanReply;
    const repliedRows = new Set(outReplies.filter(human).map((r) => r.row.row));
    const repliedRoleRows = new Set(reps.filter((r) => r.ref === 'roles' && human(r)).map((r) => r.row.row));
    st.repliedRows = repliedRows; st.repliedRoleRows = repliedRoleRows;
    const kind = replyKind;
    st.replyKinds = countBy(reps, kind);
    st.replies = reps.length;
    st.humanReplies = reps.filter(human).length;
    st.replyRate = oc.sent ? repliedRows.size / oc.sent : 0;
    st.bounceRate = oc.sent + oc.bounced ? oc.bounced / (oc.sent + oc.bounced) : 0;

    /* time to reply */
    const waits = [];
    for (const r of reps) { if (human(r) && r.wait > 0) waits.push(r.wait / 3600000); }
    st.medianReplyHours = median(waits);

    /* sent volume */
    const outAddr = new Set(); out.forEach((r) => emails(r.email).forEach((e) => outAddr.add(norm(e))));
    const msgs = (c.sent && c.sent.msgs) || [];
    const t0 = startOfToday(now);
    st.sentToday = msgs.filter((m) => m.at >= t0).length;
    st.sent7 = msgs.filter((m) => m.at >= t0 - 6 * DAY).length;
    st.cold7 = msgs.filter((m) => m.at >= t0 - 6 * DAY && m.to.some((x) => outAddr.has(x))).length;
    st.drafts = c.drafts == null ? null : c.drafts;
    st.bounces30 = c.bounces ? c.bounces.length : null;

    /* last 14 days */
    const days = [];
    for (let i = 13; i >= 0; i--) { const d0 = t0 - i * DAY; days.push({ key: localISO(d0), t: d0, apps: 0, emails: 0, cold: 0, bounces: 0 }); }
    const byKey = new Map(days.map((d) => [d.key, d]));
    for (const r of roles) if (APPLIED.has(r.status) && r.appliedOn) { const d = byKey.get(r.appliedOn.slice(0, 10)); if (d) d.apps++; }
    for (const m of msgs) { const d = byKey.get(localISO(m.at)); if (d) { d.emails++; if (m.to.some((x) => outAddr.has(x))) d.cold++; } }
    for (const b of c.bounces || []) { const d = byKey.get(localISO(b && b.at != null ? b.at : b)); if (d) d.bounces++; }
    st.days = days;

    /* channels */
    const ch = {};
    for (const k of ['linkedin', 'company']) ch[k] = { found: 0, done: 0, waiting: 0, stuck: 0, closed: 0, replied: 0 };
    for (const r of roles) {
      const x = ch[channelOfRole(r)];
      x.found++;
      if (APPLIED.has(r.status)) x.done++; else if (r.status === 'Shortlisted') x.waiting++; else if (r.status === 'Needs Yudha') x.stuck++; else x.closed++;
      if (repliedRoleRows.has(r.row)) x.replied++;
    }
    for (const k of ['founder', 'appmail']) ch[k] = { found: 0, done: 0, waiting: 0, stuck: 0, closed: 0, replied: 0 };
    for (const r of out) {
      const x = ch[channelOfOut(r)];
      x.found++;
      if (r.status === 'Sent') x.done++; else if (r.status === 'Queued') x.waiting++; else if (r.status === 'Bounced' || r.status === 'Drafted') x.stuck++;
      if (repliedRows.has(r.row)) x.replied++;
    }
    st.channels = ch;

    /* outcomes of cold emails */
    const oc2 = countBy(out, (r) => outcomeOf(r, outReplies));
    const ov = (k) => (oc2.find((x) => x.k === k) || { v: 0 }).v;
    const OC = { warm: 'ok', no: 'mut', auto: 'mut', silent: 'blue', bounced: 'hot', unsent: 'hot', queued: 'blue2' };
    st.outcome = ['warm', 'no', 'auto', 'silent', 'bounced', 'unsent', 'queued'].map((k) => ({ k: OUTCOME_LABEL[k], code: k, v: ov(k), c: OC[k] }));

    /* address quality */
    const q = {};
    for (const r of out) {
      if (r.status !== 'Sent' && r.status !== 'Bounced') continue;
      const k = addrQuality(r), e = q[k] || (q[k] = { k, n: 0, bounced: 0, replied: 0 });
      e.n++; if (r.status === 'Bounced') e.bounced++; if (repliedRows.has(r.row)) e.replied++;
    }
    st.quality = Object.values(q).sort((a, b) => b.n - a.n);
    st.genericSent = (q.generic && q.generic.n) || 0;

    /* applications breakdowns */
    const appliedRoles = roles.filter((r) => APPLIED.has(r.status));
    st.bySource = countBy(roles, sourceBucket);
    st.appliedBySource = countBy(appliedRoles, sourceBucket);
    st.byCity = countBy(roles, (r) => cityOf(r.location)).slice(0, 7);
    st.byType = countBy(roles, typeOf);
    st.byFit = [5, 4, 3, 2, 1].map((f) => ({ k: 'Fit ' + f, v: roles.filter((r) => Number(r.fit) === f).length }));
    st.blockers = countBy(roles.filter((r) => r.status === 'Needs Yudha'), (r) => blockerOf(r.notes));
    st.appliedLinkedIn = appliedRoles.filter((r) => channelOfRole(r) === 'linkedin').length;
    st.appliedCompany = appliedRoles.length - st.appliedLinkedIn;
    st.applied7 = appliedRoles.filter((r) => isoTime(r.appliedOn) >= t0 - 6 * DAY).length;
    st.found7 = roles.filter((r) => isoTime(r.found) >= t0 - 6 * DAY).length;

    /* this week (Monday start), progress and milestones */
    const dow = (new Date(now).getDay() + 6) % 7, wk0 = t0 - dow * DAY;
    st.weekStart = wk0; st.daysElapsed = dow + 1;
    st.appliedWeek = appliedRoles.filter((r) => isoTime(r.appliedOn) >= wk0).length;
    st.coldWeek = msgs.filter((m) => m.at >= wk0 && m.to.some((x) => outAddr.has(x))).length;
    const active = new Set();
    msgs.filter((m) => m.at >= wk0).forEach((m) => active.add(localISO(m.at)));
    appliedRoles.filter((r) => isoTime(r.appliedOn) >= wk0).forEach((r) => active.add(r.appliedOn.slice(0, 10)));
    st.activeDays = active.size;
    const WARM = /interview|call|positive|asks_for_info|redirect|forwarded/;
    st.warmLeads = reps.filter((r) => human(r) && (r.ana ? WARM.test(r.ana.intent) : r.cls === 'warm')).length;
    const ms = (label, value, steps, unit) => { const got = steps.filter((x) => value >= x); const next = steps.find((x) => value < x); return { label, value, got, next, unit }; };
    st.milestones = [ms('people reached', oc.sent, [10, 25, 50, 100, 250, 500], 'people'), ms('applications', rc.applied, [5, 10, 25, 50, 100, 200], 'applications'), ms('conversations', reps.filter(human).length, [1, 3, 5, 10, 25, 50], 'conversations')];

    /* LinkedIn alerts */
    st.alerts = { total: alerts.length, short: alerts.filter((a) => /short/i.test(a.decision)).length, skipped: alerts.filter((a) => /skip/i.test(a.decision)).length, already: alerts.filter((a) => /already/i.test(a.decision)).length };
    st.skipReasons = countBy(alerts.filter((a) => /skip/i.test(a.decision)), (a) => skipReasonOf(a.reason)).slice(0, 7);
    return st;
  }

  /* ---------- actions ---------- */
  function buildActions(c) {
    const { roles = [], out = [], replies = [], sent = null, store = {}, apollo = {}, now = Date.now() } = c;
    const items = [], snooze = store.snooze || {}, handled = store.handled || {};
    const drafts = store.drafts || {};
    const live = (k, at) => !(snooze[k] && snooze[k] > now) && !handled[k] && !(drafts[k] && (!at || drafts[k].at > at));
    const replyThreads = new Set(replies.map((r) => r.threadId));
    const humanRows = new Set(replies.filter((r) => r.ref === 'out' && !(r.ana ? r.ana.intent === 'auto_reply' : r.cls === 'ooo')).map((r) => r.row.row));
    for (const rep of replies) {
      const k = 'r-' + rep.threadId;
      if (rep.answered || !live(k, rep.at) || !live(rep.threadId)) continue;
      const a = rep.ana;
      const needs = a ? (a.needs_reply || (a.write_to || []).length > 0) : (rep.cls === 'warm' || rep.cls === 'look');
      if (!needs) continue;
      const prio = a ? (a.urgency === 1 ? 100 : a.urgency === 2 ? 88 : 72) : (rep.cls === 'warm' ? 90 : 76);
      items.push({ key: k, type: (a && /redirect|forwarded/.test(a.intent)) ? 'redirect' : 'reply', prio, at: rep.at, company: shortCo(rep.row.company), rep });
    }
    for (const r of out) {
      if (r.status === 'Sent') {
        if (humanRows.has(r.row)) continue;
        const h = sentHit(sent, r);
        if (!h || h.count > 1 || replyThreads.has(h.threadId)) continue;
        const age = (now - h.at) / DAY;
        if (age < 5 || age > 21) continue;
        const k = 'f-' + h.threadId;
        if (!live(k)) continue;
        const q = addrQuality(r);
        items.push({ key: k, type: 'followup', prio: 40 + Math.min(age, 14) + (q === 'generic' || q === 'guessed' ? 3 : 0), at: h.at, age, company: shortCo(r.company), row: r, hit: h, quality: q, ap: apollo['o' + r.row] || null });
      } else if (r.status === 'Bounced' || r.status === 'Drafted') {
        const k = 'x-' + r.row;
        if (!live(k)) continue;
        items.push({ key: k, type: 'fix', prio: r.status === 'Bounced' ? 62 : 54, at: isoTime(r.found), company: shortCo(r.company), row: r, ap: apollo['o' + r.row] || null });
      }
    }
    const emailedCos = new Set(out.filter((r) => r.status === 'Sent' || r.status === 'Queued').map((r) => companyKey(r.company)));
    const repliedRoles = new Set(replies.filter((r) => r.ref === 'roles').map((r) => r.row.row));
    for (const r of roles) {
      if (!APPLIED.has(r.status)) continue;
      const t = isoTime(r.appliedOn); if (!t) continue;
      const age = (now - t) / DAY;
      if (age < 5 || age > 30 || repliedRoles.has(r.row) || emailedCos.has(companyKey(r.company))) continue;
      const k = 'n-' + r.row;
      if (!live(k)) continue;
      items.push({ key: k, type: 'nudge', prio: 34 + (Number(r.fit) || 3) * 2 + Math.min(age, 10) / 2, at: t, age, company: shortCo(r.company), role: r, ap: apollo['r' + r.row] || null });
    }
    return items.sort((a, b) => b.prio - a.prio || a.at - b.at);
  }
  const ACTION_LABEL = { reply: 'Reply', redirect: 'New lead', followup: 'Follow up', fix: 'Find address', nudge: 'Check in' };

  /* ---------- Apollo worthiness: who deserves a credit ---------- */
  const DEEPTECH = /robot|space|satellite|semiconductor|fusion|drone|rocket|aerospace|biotech|chemical|materials|hardware|venom|diesel|reactor|propulsion|actuator|sensor|defen[cs]e|jet engine/i;
  const HIRING = /hiring|expand(ing)? (the )?team|strategic hires|plans to hire|team build|founder'?s office|leadership team|growing .*team|india hiring|sales, ops/i;
  /* Money: how much they raised, in rough USD millions (Rs 1 Cr is about $0.12M). */
  function fundingUSDm(signal) {
    const t = s(signal).replace(/,/g, '');
    let best = 0, m;
    const usd = /\$\s?(\d+(?:\.\d+)?)\s?(m|mn|million|k|b|bn|billion)\b/gi;
    while ((m = usd.exec(t))) { const v = parseFloat(m[1]) * (/^k/i.test(m[2]) ? 0.001 : /^b/i.test(m[2]) ? 1000 : 1); if (v > best) best = v; }
    const inr = /(?:rs\.?|inr|₹)\s?(\d+(?:\.\d+)?)\s?(cr|crore|lakh)/gi;
    while ((m = inr.exec(t))) { const v = parseFloat(m[1]) * (/lakh/i.test(m[2]) ? 0.0012 : 0.12); if (v > best) best = v; }
    return best;
  }
  /* Who deserves an Apollo credit: the company has money to hire, and he fits. Age of the news does not matter on its own. */
  function apolloScore(a, c) {
    const roles = (c && c.roles) || [];
    const why = [];
    let sc;
    if (a.type === 'nudge') {
      const fit = Number(a.role.fit) || 3;
      sc = 20 + fit * 10; why.push('applied, fit ' + fit);
      sc += 10; why.push('posted a paid role, so has budget');
      if (/bengaluru|bangalore|remote/i.test(a.role.location)) { sc += 5; why.push(/remote/i.test(a.role.location) ? 'remote' : 'Bengaluru'); }
    } else {
      const r = a.row;
      const text = [r.what, r.signal, r.notes].join(' ');
      sc = 20;
      const usd = fundingUSDm(r.signal);
      if (usd >= 10) { sc += 24; why.push('well funded, about $' + Math.round(usd) + 'M'); }
      else if (usd >= 3) { sc += 18; why.push('funded, about $' + usd.toFixed(1) + 'M'); }
      else if (usd >= 1) { sc += 12; why.push('seed money, about $' + usd.toFixed(1) + 'M'); }
      else if (usd > 0) { sc += 5; why.push('small round'); }
      else if (/invest|acquir|stake|grant|backed/i.test(r.signal)) { sc += 8; why.push('fresh backing'); }
      if (/profitab|revenue|arr\b/i.test(text)) { sc += 6; why.push('has revenue'); }
      const posted = roles.find((x) => companyKey(x.company) === companyKey(r.company));
      if (posted) { const f = Number(posted.fit) || 3; sc += 10 + f * 4; why.push('has a ' + posted.role + ' role, fit ' + f); }
      else if (channelOfOut(r) === 'appmail') { sc += 18; why.push('role posted for you'); }
      if (HIRING.test(text)) { sc += 10; why.push('says it is hiring'); }
      if (DEEPTECH.test(text)) { sc -= 24; why.push('deep-tech, few product roles'); }
      else if (/consumer|d2c|app|platform|marketplace|saas|fintech|wealth|lending|commerce|ai\b|software|edtech|health ?tech|mobility|gaming|tech-led|technology/i.test(text)) { sc += 8; why.push('product-led business'); }
      if (/bengaluru|bangalore|hsr|koramangala/i.test(text)) { sc += 5; why.push('Bengaluru'); }
      if (a.quality === 'generic') { sc += 3; why.push('only a generic inbox so far'); }
    }
    return { score: Math.max(0, Math.min(100, Math.round(sc))), why };
  }

  /* ---------- Claude output parsing ---------- */
  function parseJSONArray(text) {
    const t = s(text);
    const a = t.indexOf('['), b = t.lastIndexOf(']');
    if (a < 0 || b <= a) return null;
    try { const v = JSON.parse(t.slice(a, b + 1)); return Array.isArray(v) ? v : null; } catch (e) { return null; }
  }
  const INTENTS = ['interview', 'call', 'redirect', 'forwarded', 'asks_for_info', 'positive', 'rejection', 'auto_reply', 'other'];
  function cleanAnalysis(o, allowedEmails) {
    if (!o || typeof o !== 'object') return null;
    const allow = new Set((allowedEmails || []).map(norm));
    return {
      summary: cleanDashes(s(o.summary).slice(0, 200)),
      intent: INTENTS.includes(o.intent) ? o.intent : 'other',
      needs_reply: o.needs_reply !== false && o.intent !== 'auto_reply',
      next_step: cleanDashes(s(o.next_step).slice(0, 140)),
      write_to: (Array.isArray(o.write_to) ? o.write_to : []).map((e) => s(e).toLowerCase().trim()).filter((e) => /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/.test(e) && allow.has(norm(e)) && !isMe(e)).slice(0, 3),
      urgency: [1, 2, 3].includes(Number(o.urgency)) ? Number(o.urgency) : 2
    };
  }

  /* ---------- Apollo ---------- */
  function buildApolloInput(props, v, kind) {
    const clean = (o) => { for (const k of Object.keys(o)) if (o[k] == null || o[k] === '' || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; return o; };
    if (!props) {
      if (kind === 'search') return clean({ q_organization_domains_list: v.domain ? [v.domain] : [], person_titles: v.titles || [], q_keywords: v.domain ? '' : v.company, per_page: 8 });
      return clean({ first_name: v.first, last_name: v.last, organization_name: v.company, domain: v.domain, linkedin_url: v.linkedin, id: v.id });
    }
    const keys = Object.keys(props);
    const find = (c) => keys.find((k) => c.includes(k.toLowerCase()));
    const isArr = (k) => props[k] && (props[k].type === 'array' || (Array.isArray(props[k].type) && props[k].type.includes('array')));
    const put = (o, k, val) => { if (!k || val == null || val === '' || (Array.isArray(val) && !val.length)) return; o[k] = isArr(k) ? (Array.isArray(val) ? val : [val]) : (Array.isArray(val) ? val[0] : val); };
    const o = {};
    if (kind === 'search') {
      put(o, find(['q_organization_domains_list', 'q_organization_domains', 'organization_domains', 'organization_domain', 'domains', 'domain', 'company_domain']), v.domain || null);
      if (!v.domain) put(o, find(['q_organization_name', 'organization_name', 'organization_names', 'company', 'company_name', 'q_keywords']), v.company);
      put(o, find(['person_titles', 'titles', 'title', 'person_title']), v.titles);
      const pp = find(['per_page', 'limit', 'page_size']); if (pp) o[pp] = 8;
      return clean(o);
    }
    const fk = find(['first_name', 'firstname']), lk = find(['last_name', 'lastname']), nk = find(['name', 'full_name', 'fullname', 'person_name']);
    if (fk && v.first) put(o, fk, v.first);
    if (lk && v.last) put(o, lk, v.last);
    if (nk && (!fk || !v.first)) put(o, nk, [v.first, v.last].filter(Boolean).join(' '));
    put(o, find(['organization_name', 'company', 'company_name', 'organization']), v.company);
    put(o, find(['domain', 'organization_domain', 'company_domain', 'email_domain', 'website', 'organization_website']), v.domain);
    put(o, find(['linkedin_url', 'linkedin', 'linkedinurl', 'linkedin_profile_url']), v.linkedin);
    const idk = find(['id', 'person_id']); if (idk && v.id) o[idk] = v.id;
    const rp = find(['reveal_personal_emails']); if (rp) o[rp] = false;
    return clean(o);
  }
  function findEmail(obj) {
    let best = null;
    const seen = new Set();
    (function walk(o, key, parent) {
      if (best || o == null) return;
      if (typeof o !== 'object') {
        if (typeof o === 'string' && /email/i.test(key || '') && !/status|domain|source/i.test(key || '')) {
          const e = (o.match(EMAIL_RE) || [])[0];
          if (e && !/not_unlocked|example\.com|@domain\.com/i.test(e) && !isGenericAddr(e)) {
            const p = parent || {};
            best = { email: e.toLowerCase(), status: s(p.email_status || p.emailStatus || ''), name: s(p.name || [p.first_name, p.last_name].filter(Boolean).join(' ')), title: s(p.title || p.headline || '') };
          }
        }
        return;
      }
      if (seen.has(o)) return;
      seen.add(o);
      if (Array.isArray(o)) { o.forEach((x) => walk(x, key, parent)); return; }
      for (const k of Object.keys(o)) walk(o[k], k, o);
    })(obj, '', null);
    return best;
  }
  function findPeople(obj) {
    let arr = null;
    (function walk(o) {
      if (arr || !o || typeof o !== 'object') return;
      if (Array.isArray(o) && o.length && o.every((x) => x && typeof x === 'object') && o.some((x) => x.first_name || x.name) && o.some((x) => x.title || x.headline)) { arr = o; return; }
      for (const v of Object.values(o)) walk(v);
    })(obj);
    return (arr || []).slice(0, 8).map((p) => ({ name: s(p.name || [p.first_name, p.last_name].filter(Boolean).join(' ')), first: s(p.first_name), last: s(p.last_name || p.last_name_obfuscated), title: s(p.title || p.headline), linkedin: s(p.linkedin_url), id: s(p.id) }));
  }
  function rankPeople(people, prefer) {
    const score = (p) => {
      const t = p.title.toLowerCase();
      const order = prefer === 'hr' ? [/talent|recruit|hiring|people|hr\b|human/, /founder|ceo|chief executive/, /product|growth|operations|coo/] : [/founder|ceo|chief executive/, /coo|operations|product|growth/, /talent|recruit|hiring|people|hr\b/];
      const i = order.findIndex((re) => re.test(t));
      return i < 0 ? 9 : i;
    };
    return people.slice().sort((a, b) => score(a) - score(b));
  }

  const api = { ME, DAY, emails, norm, domainOf, isMe, isGenericAddr, idTime, localISO, startOfToday, isoTime, countBy, parseRoles, parseOutreach, parseAlerts, channelOfRole, channelOfOut, CHANNEL_LABEL, sourceBucket, cityOf, typeOf, blockerOf, skipReasonOf, addrQuality, QUALITY_LABEL, sentIndex, sentHit, outreachDomains, rowForSender, companyKey, matchCompany, stripQuoted, classify, INTENT_LABEL, pocName, splitName, guessDomain, cleanDashes, shortCo, computeStats, buildActions, outcomeOf, OUTCOME_LABEL, humanReply, replyKind, ACTION_LABEL, parseJSONArray, cleanAnalysis, apolloScore, fundingUSDm, buildApolloInput, findEmail, findPeople, rankPeople, APPLIED };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.JH = api;
})(typeof window !== 'undefined' ? window : globalThis);
