// Serenity dashboard — replaces the original dashboard() (inserted by scripts/build.mjs).
// Every number comes from the CRM data the signed-in user is allowed to see.
const SV_HERO_SVG = __HERO_SVG__;
const svMonth = (d, off = 0) => { const x = new Date(); x.setDate(1); x.setMonth(x.getMonth() + off); return String(d || '').slice(0, 7) === x.toISOString().slice(0, 7); };
const svDelta = (n) => `<b class="${n >= 0 ? 'sv-up' : 'sv-down'}"><bdi dir="ltr">${n >= 0 ? '+' : '−'}${number(Math.abs(n))}</bdi></b>`;
const svArDate = (d) => { try { return new Date(d).toLocaleDateString('ar-IQ-u-nu-latn', { day: 'numeric', month: 'long' }); } catch (_) { return d; } };
const svDayKey = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };
const svArrow = (to) => `<button class="sv-card-go" type="button" aria-label="فتح" onclick="event.stopPropagation();go('${to}')"><svg viewBox="0 0 24 24"><path d="M17 17 7 7M7 15V7h8"/></svg></button>`;
window.svStage = (s) => { stageFilter = s; currentFilter = ''; go('clients'); };
window.svStep = (dir) => { const ids = navItems.filter(([id]) => zjuView(id)).map(([id]) => id); const i = ids.indexOf(view); go(ids[(i + dir + ids.length) % ids.length]); };

function dashboard() {
  const clients = assigned(), ids = new Set(clients.map((c) => c.id));
  const total = clients.length, by = (s) => clients.filter((c) => c.stage === s).length;
  const won = by('تعاقد'), qual = by('مؤهل') + by('تم إرسال العرض') + by('تفاوض'), fresh = by('جديد');
  const rate = total ? Math.round((100 * won) / total) : 0;
  const tasks = DB.tasks.filter((t) => !t.done && (isManager() || t.rep === session.id)).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const t0 = today(), overdue = tasks.filter((t) => t.date < t0).length, dueToday = tasks.filter((t) => t.date === t0).length;
  const acts = DB.activities.filter((a) => ids.has(a.client));
  const actThis = acts.filter((a) => svMonth(a.date)).length, actLast = acts.filter((a) => svMonth(a.date, -1)).length;
  const newThis = clients.filter((c) => svMonth(c.created)).length, newLast = clients.filter((c) => svMonth(c.created, -1)).length;
  const wonThis = clients.filter((c) => c.stage === 'تعاقد' && svMonth(c.closedAt || c.activatedAt || c.last)).length;
  const orders = clients.filter((c) => c.stage === 'تعاقد').reduce((n, c) => n + (Number(c.orders) || 0), 0);
  const recent = clients.slice().sort((a, b) => String(b.created || '').localeCompare(String(a.created || ''))).slice(0, 3);
  const weekNew = clients.filter((c) => String(c.created || '') >= svDayKey(6)).length;
  const stars = total ? Math.max(1, Math.round(rate / 20)) : 0;
  const next = tasks[0], nextClient = next && getClient(next.client);
  const navIds = navItems.filter(([id]) => zjuView(id)).map(([id]) => id);
  const pos = String(navIds.indexOf(view) + 1).padStart(2, '0') + '/' + String(navIds.length).padStart(2, '0');

  // gauges ----------------------------------------------------------------------------------
  const semi = (pct) => `<svg class="sv-semi" viewBox="0 0 200 110" aria-hidden="true"><defs><linearGradient id="svg1" x1="0" x2="1"><stop offset="0" stop-color="#ef4b3f"/><stop offset="1" stop-color="#f8b1a9"/></linearGradient></defs><path d="M14 100 A86 86 0 0 1 186 100" pathLength="100" class="sv-track"/><path d="M14 100 A86 86 0 0 1 186 100" pathLength="100" class="sv-prog" stroke="url(#svg1)" stroke-dasharray="${Math.max(0.5, pct)} 100"/></svg>`;
  const days = Array.from({ length: 9 }, (_, i) => svDayKey(8 - i));
  const perDay = days.map((d) => acts.filter((a) => String(a.date || '').slice(0, 10) === d).length);
  const maxDay = Math.max(1, ...perDay);
  const bars = days.map((d, i) => { const h = Math.round((perDay[i] / maxDay) * 100); return `<div class="sv-bar ${i === 8 ? 'is-today' : ''}" title="${svArDate(d)}: ${perDay[i]} نشاط"><s></s><i style="--h:${Math.max(h, perDay[i] ? 14 : 0)}%"></i></div>`; }).join('');
  const pill = (pct) => `<svg class="sv-pill" viewBox="0 0 240 104" aria-hidden="true"><defs><linearGradient id="svg3" x1="0" x2="1"><stop offset="0" stop-color="#f8b1a9"/><stop offset="1" stop-color="#ef4b3f"/></linearGradient></defs><rect x="6" y="6" width="228" height="92" rx="46" pathLength="100" class="sv-track"/><rect x="6" y="6" width="228" height="92" rx="46" pathLength="100" class="sv-prog" stroke="url(#svg3)" stroke-dasharray="${Math.max(0.5, pct)} 100" transform="rotate(180 120 52)"/></svg>`;
  const timer = (pct) => { const ticks = Array.from({ length: 31 }, (_, i) => { const a = Math.PI * (1.15 - (i / 30) * 1.3); const r1 = 84, r2 = i % 5 ? 78 : 74; return `<line x1="${(100 + r1 * Math.cos(a)).toFixed(1)}" y1="${(100 - r1 * Math.sin(a)).toFixed(1)}" x2="${(100 + r2 * Math.cos(a)).toFixed(1)}" y2="${(100 - r2 * Math.sin(a)).toFixed(1)}"/>`; }).join(''); return `<svg class="sv-timer" viewBox="0 0 200 142" aria-hidden="true"><defs><linearGradient id="svg4" x1="0" x2="1"><stop offset="0" stop-color="#ef4b3f"/><stop offset="1" stop-color="#f8b1a9"/></linearGradient></defs><g class="sv-ticks">${ticks}</g><path d="M37.6 131.8 A70 70 0 1 1 162.4 131.8" pathLength="100" class="sv-track sv-thin"/><path d="M37.6 131.8 A70 70 0 1 1 162.4 131.8" pathLength="100" class="sv-prog sv-thick" stroke="url(#svg4)" stroke-dasharray="${Math.max(0.5, pct)} 100"/></svg>`; };
  const catTop = Object.entries(clients.filter((c) => c.stage === 'تعاقد').reduce((m, c) => { const k = c.category || c.businessType || 'أخرى'; m[k] = (m[k] || 0) + 1; return m; }, {})).sort((a, b) => b[1] - a[1]).slice(0, 3);

  return `<section class="sv-dash">
  <div class="sv-hero">
    <div class="sv-hero-text">
      <div class="sv-stars" title="مؤشر الأداء: نسبة التعاقد ${rate}%">${[1, 2, 3, 4, 5].map((i) => `<span class="${i <= stars ? 'on' : ''}">★</span>`).join('')}</div>
      <h1 class="sv-title">زاجل للمبيعات</h1>
      <p class="sv-addr">مركز إدارة التجار والمتابعات،<br>زاجل إكسبرس · ${svArDate(t0)}</p>
      <div class="sv-checkin">
        <div class="sv-checkin-label">آخر التجار المضافين</div>
        <div class="sv-checkin-row">
          <div class="sv-mini" aria-hidden="true"><svg viewBox="0 0 80 52"><path d="M-4 40 C16 30 26 44 44 30 S70 18 86 22" /><path d="M10 -4 C16 14 8 30 22 56"/><path d="M52 -4 C48 18 60 34 54 56"/></svg><span class="sv-redchip"><bdi dir="ltr">+${weekNew}</bdi> هذا الأسبوع</span></div>
          <button class="sv-circle sv-sm" type="button" title="كل التجار" onclick="go('clients')"><svg viewBox="0 0 24 24"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l-5-5 5-5M5 12h12"/></svg></button>
          ${recent.length ? recent.map((c) => `<button class="sv-guest" type="button" onclick="openClient('${c.id}')"><b>${esc(c.name)}</b><span>${esc(c.city || 'غير محدد')} · ${esc(c.stage || '')}</span></button>`).join('') : `<div class="sv-guest sv-empty"><b>لا يوجد تجار بعد</b><span>أضف أول تاجر من زر +</span></div>`}
        </div>
      </div>
    </div>
    <div class="sv-hero-art">
      <div class="sv-art">${SV_HERO_SVG}</div>
      <div class="sv-float">
        <div class="sv-float-head"><span class="sv-ava">${esc((nextClient?.name || session.name || 'ز').slice(0, 1))}</span><div><b>${esc(nextClient?.name || 'لا متابعات قادمة')}</b><small>${next ? esc(nextClient?.phone || '') + (nextClient?.city ? ' · ' + esc(nextClient.city) : '') : 'جدولك نظيف اليوم'}</small></div></div>
        <ul>${tasks.slice(0, 3).map((t, i) => `<li class="c${i}"><i></i>${esc(t.title || 'متابعة')}</li>`).join('') || '<li class="c2"><i></i>أضف متابعة من ملف التاجر</li>'}</ul>
        <div class="sv-float-time"><b>${next ? svArDate(next.date) : '—'}</b><span>· ${next ? (next.date < t0 ? 'متأخرة' : next.date === t0 ? 'اليوم' : 'موعد المتابعة') : 'لا موعد'}</span></div>
      </div>
      <button class="sv-circle sv-zoom sv-minus" type="button" title="المتابعات" onclick="go('tasks')"><svg viewBox="0 0 24 24"><path d="M6 12h12"/></svg></button>
      <button class="sv-circle sv-zoom sv-plus" type="button" title="تاجر جديد" onclick="openModal('newClient')"><svg viewBox="0 0 24 24"><path d="M12 6v12M6 12h12"/></svg></button>
    </div>
  </div>

  <div class="sv-filters">
    <button class="sv-circle" type="button" title="بحث في التجار" onclick="go('clients')"><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
    ${['جديد', 'تم التواصل', 'مؤهل'].map((s) => `<button class="sv-chip" type="button" onclick="svStage('${s}')">${s}<span aria-hidden="true">×</span></button>`).join('')}
    <div class="sv-spacer"></div>
    <div class="sv-pager"><button type="button" aria-label="القسم السابق" onclick="svStep(-1)"><svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button><span>${pos}</span><button type="button" aria-label="القسم التالي" onclick="svStep(1)"><svg viewBox="0 0 24 24"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button></div>
    <button class="sv-datepill" type="button" title="التقارير" onclick="go('reports')">${svArDate(svDayKey(29))} - ${svArDate(t0)}<svg viewBox="0 0 24 24"><path d="M4 5h16l-6 7v6l-4 2v-8z"/></svg></button>
  </div>

  <div class="sv-cards">
    <article class="sv-card" onclick="go('clients')">
      <header><span class="sv-circle sv-sm sv-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/></svg></span><h3>التجار</h3>${svArrow('clients')}</header>
      <div class="sv-num"><strong>${number(total)}</strong>${svDelta(newThis - newLast)}<em>/ عن الشهر الماضي</em></div>
      <div class="sv-gauge">${semi(total ? (100 * (qual + won)) / total : 0)}<div class="sv-gauge-label"><small>مؤهلون ومتعاقدون</small><b>${number(qual + won)}</b></div></div>
      <div class="sv-legend"><span><i class="l1"></i>جديد ${fresh}</span><span><i class="l2"></i>مؤهل وتفاوض ${qual}</span><span><i class="l3"></i>متعاقد ${won}</span></div>
    </article>
    <article class="sv-card" onclick="go('operations')">
      <header><span class="sv-circle sv-sm sv-ic"><svg viewBox="0 0 24 24"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 21l1.9-5.6A8.5 8.5 0 1 1 21 11.5z"/></svg></span><h3>نشاط الفريق</h3>${svArrow('operations')}</header>
      <div class="sv-num"><strong>${number(actThis)}</strong>${svDelta(actThis - actLast)}<em>/ عن الشهر الماضي</em></div>
      <div class="sv-bars">${bars}</div>
      <div class="sv-axis"><span>${svArDate(days[0])}</span><span>${svArDate(days[4])}</span><span>اليوم</span></div>
    </article>
    <article class="sv-card" onclick="go('contracted')">
      <header><span class="sv-circle sv-sm sv-ic"><svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8"/></svg></span><h3>نسبة التعاقد</h3>${svArrow('contracted')}</header>
      <div class="sv-num"><strong><bdi dir="ltr">${rate}%</bdi></strong>${svDelta(wonThis)}<em>/ تعاقد هذا الشهر</em></div>
      <div class="sv-pillgauge">${pill(rate)}<div class="sv-gauge-label"><small>طلبات يومية من المتعاقدين</small><b>${number(orders)}</b></div></div>
      <div class="sv-legend">${catTop.length ? catTop.map(([k, n], i) => `<span><i class="l${i + 1}"></i>${esc(k)} ${n}</span>`).join('') : '<span><i class="l3"></i>لا يوجد متعاقدون بعد</span>'}</div>
    </article>
    <article class="sv-card" onclick="go('tasks')">
      <header><span class="sv-circle sv-sm sv-ic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg></span><h3>المتابعات</h3>${svArrow('tasks')}</header>
      <div class="sv-num"><strong>${number(tasks.length)}</strong><b class="${overdue ? 'sv-down' : 'sv-up'}">${overdue ? number(overdue) + ' متأخرة' : 'لا متأخرات'}</b><em>/ المفتوحة حالياً</em></div>
      <div class="sv-timerwrap">${timer(tasks.length ? (100 * (overdue + dueToday)) / tasks.length : 0)}<span class="sv-t1">متأخرة</span><span class="sv-t2">اليوم</span><span class="sv-t3">قادمة</span><div class="sv-gauge-label"><small>مستحقة اليوم</small><b>${number(dueToday)}</b></div></div>
    </article>
  </div>
</section>`;
}
window.svBack = () => go(window.svPrev && window.svPrev !== view ? window.svPrev : 'dashboard');
