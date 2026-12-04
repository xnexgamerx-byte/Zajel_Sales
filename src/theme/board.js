// ═══ Acquisition board (6 stages) + labelled sidebar + its settings card ═══════════════════
// Inserted by scripts/build.mjs into the app script. Stage moves go through the app's own
// changeStage(), so permissions, win/loss reasons, stage history and the audit log all still apply.

const SVB_FLOW = ['جديد', 'تم التواصل', 'مؤهل', 'تم إرسال العرض', 'تفاوض', 'تعاقد'];
const SVB_META = {
  'جديد': { c: '#9a9ca3', icon: 'plus', hint: 'أضيف إلى السجل' },
  'تم التواصل': { c: '#f2b33d', icon: 'phone', hint: 'محادثة موثّقة' },
  'مؤهل': { c: '#f58d82', icon: 'target', hint: 'احتياجه مناسب' },
  'تم إرسال العرض': { c: '#ef6a5e', icon: 'send', hint: 'العرض لدى التاجر' },
  'تفاوض': { c: '#df4337', icon: 'message', hint: 'نقاش الشروط' },
  'تعاقد': { c: '#2fa45a', icon: 'check', hint: 'اتفاق موثّق' },
};
window.svbMode = (() => { try { return localStorage.getItem('svbMode') || 'board'; } catch (_) { return 'board'; } })();
window.svbQuery = ''; window.svbOwnerId = ''; window.svbMoved = null;
const svbNext = (s) => { const i = SVB_FLOW.indexOf(s); return i >= 0 && i < SVB_FLOW.length - 1 ? SVB_FLOW[i + 1] : null; };
const svbCanMove = (c) => zjuCan('changeStage') && (isManager() || c.rep === session.id);
const svbMatch = (c, q) => !q || [c.name, c.city, c.phone, c.category, c.owner].some((v) => String(v || '').toLowerCase().includes(q));

function svbCard(c, k) {
  const move = svbCanMove(c), nx = svbNext(c.stage), late = c.next && c.next < today();
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  return `<article class="svb-card ${window.svbMoved === c.id ? 'svb-pop' : ''}" data-id="${c.id}" data-q="${esc([c.name, c.city, c.phone, c.category, c.owner].join(' ').toLowerCase())}" style="--i:${k}" ${move ? `draggable="true" ondragstart="svbDrag(event,'${c.id}')" ondragend="svbDragEnd(event)"` : ''}>
    <div class="svb-card-top">
      <span class="svb-ava">${esc(String(c.name || '؟').trim().slice(0, 1))}</span>
      <div class="svb-ttl"><b title="${esc(c.name)}">${esc(c.name)}</b><small>${esc(c.category || c.businessType || 'غير محدد')} · ${esc(c.city || 'غير محدد')}</small></div>
      ${move && c.stage !== 'تعاقد' ? `<button class="svb-x" type="button" title="رفض (يُطلب السبب)" aria-label="رفض" onclick="svbReject('${c.id}')">${icon('<path d="M18 6 6 18M6 6l12 12"/>')}</button>` : ''}
    </div>
    <div class="svb-meta">
      <span class="svb-pill">${icon('<path d="M21 8 12 3 3 8l9 5 9-5zM3 8v8l9 5 9-5V8"/>')}${number(c.orders || 0)} طلب/يوم</span>
      <span class="svb-pill">${icon('<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>')}${esc(c.rep === 'manager' ? 'مدير المبيعات' : repName(c.rep))}</span>
      ${c.next ? `<span class="svb-pill ${late ? 'late' : ''}">${icon('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>')}${esc(c.next)}</span>` : ''}
    </div>
    <div class="svb-score" title="أولوية ${score(c)}%"><i style="width:${score(c)}%"></i></div>
    <div class="svb-actions">
      ${c.phone && zjuCan('whatsapp') ? `<button class="svb-wa" type="button" title="واتساب ${esc(c.phone)} (رسالة جاهزة، الإرسال يدوي)" aria-label="واتساب" onclick="openWA('${c.id}')"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21h.01c5.46 0 9.91-4.45 9.91-9.91a9.85 9.85 0 0 0-2.9-7.01A9.85 9.85 0 0 0 12.04 2zm0 18.15h-.01a8.23 8.23 0 0 1-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 2.2 0 4.27.86 5.83 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.55-3.7 8.24-8.24 8.24zm4.52-6.17c-.25-.12-1.47-.72-1.69-.81-.23-.08-.39-.12-.56.13-.17.25-.64.81-.78.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-1.99-1.23-.74-.66-1.23-1.47-1.38-1.72-.14-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.12-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.23.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/></svg></button>` : ''}
      <button class="svb-btn ghost" type="button" onclick="openClient('${c.id}')">التفاصيل</button>
      ${move && nx ? `<button class="svb-btn promote" type="button" title="نقل إلى ${nx}" onclick="svbPromote('${c.id}')">ترقية<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19 12H5M11 6l-6 6 6 6"/></svg></button>` : c.stage === 'تعاقد' ? '<span class="svb-done">✓ متعاقد</span>' : ''}
    </div>
  </article>`;
}

function svbBoard() {
  let cs = assigned();
  if (window.svbOwnerId) cs = cs.filter((c) => c.rep === window.svbOwnerId);
  const q = window.svbQuery.trim().toLowerCase(), live = cs.filter((c) => SVB_FLOW.includes(c.stage));
  const max = Math.max(1, ...SVB_FLOW.map((s) => live.filter((c) => c.stage === s).length));
  setTimeout(() => { window.svbMoved = null; }, 900);
  return `<div class="svb-board" role="list" ondragover="svbEdge(event)">${SVB_FLOW.map((s, ci) => {
    const list = live.filter((c) => c.stage === s).sort((a, b) => score(b) - score(a)), m = SVB_META[s];
    return `<section class="svb-col" role="listitem" data-stage="${s}" style="--c:${m.c};--ci:${ci}" ondragover="svbOver(event)" ondragleave="svbLeave(event)" ondrop="svbDrop(event,'${s}')">
      <header class="svb-col-head"><span class="svb-badge">${ic(m.icon)}</span><div><b>${s}</b><small>${m.hint}</small></div><span class="svb-count">${list.length}</span></header>
      <div class="svb-col-bar"><i style="width:${(100 * list.length) / max}%"></i></div>
      <div class="svb-list">${list.map((c, k) => (svbMatch(c, q) ? svbCard(c, k) : svbCard(c, k).replace('class="svb-card', 'hidden class="svb-card'))).join('') || '<div class="svb-empty">اسحب تاجراً إلى هنا</div>'}</div>
      ${ci === 0 && zjuCan('addClient') ? `<button class="svb-add" type="button" onclick="openModal('newClient')">+ إضافة تاجر</button>` : ''}
    </section>`;
  }).join('')}</div>`;
}

function operationsPage() {
  const all = assigned(), rejected = all.filter((c) => c.stage === 'مرفوض').length;
  const reps = isManager() || zjuCan('viewAll') ? DB.reps.filter((r) => r.active !== false) : [];
  const board = window.svbMode !== 'list';
  return `${sectionHeader('تحليل دورة اكتساب التجار', board ? 'اسحب البطاقة إلى المرحلة التالية أو اضغط «ترقية»؛ الرفض يطلب السبب ويبقى في شاشة الرافضين.' : 'تحليل أسباب الفوز والخسارة واقتراحات مبيعات مرتبطة بملفات فعلية.')}
  <div class="svb-toolbar">
    <label class="svb-search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><input type="search" placeholder="ابحث بالاسم أو المدينة أو الهاتف…" value="${esc(window.svbQuery)}" oninput="svbSearch(this.value)" ${board ? '' : 'disabled'}></label>
    ${reps.length ? `<select class="svb-owner" onchange="svbOwner(this.value)" ${board ? '' : 'disabled'}><option value="">المسؤول: الكل</option>${reps.map((r) => `<option value="${r.id}" ${window.svbOwnerId === r.id ? 'selected' : ''}>${esc(r.name)}</option>`).join('')}</select>` : ''}
    <button class="svb-rej" type="button" onclick="go('rejected')" title="التجار الرافضون">مرفوض <b>${rejected}</b></button>
    <div class="svb-spacer"></div>
    <div class="svb-toggle" role="tablist"><button type="button" class="${board ? 'on' : ''}" onclick="svbSetMode('board')">${ic('columns')}لوحة</button><button type="button" class="${board ? '' : 'on'}" onclick="svbSetMode('list')">${ic('menu')}قائمة</button></div>
    ${zjuCan('addClient') ? iconButton('تاجر جديد', "openModal('newClient')", 'coral', 'plus') : ''}
  </div>
  ${board ? svbBoard() : operationsPanel(false) + socialOperationsSummary()}`;
}

window.svbSetMode = (m) => { window.svbMode = m; try { localStorage.setItem('svbMode', m); } catch (_) {} render(); };
window.svbOwner = (id) => { window.svbOwnerId = id; render(); };
window.svbSearch = (v) => {
  window.svbQuery = v; const q = v.trim().toLowerCase();
  document.querySelectorAll('.svb-card').forEach((el) => { el.hidden = !!q && !el.dataset.q.includes(q); });
};
window.svbPromote = (id) => { const c = getClient(id), nx = c && svbNext(c.stage); if (!nx) return; window.svbMoved = id; changeStage(id, nx); };
window.svbReject = (id) => changeStage(id, 'مرفوض');
window.svbDrag = (e, id) => { e.dataTransfer.setData('text/plain', id); e.dataTransfer.effectAllowed = 'move'; requestAnimationFrame(() => e.target.classList.add('is-drag')); document.querySelector('.svb-board')?.classList.add('is-dragging'); };
window.svbDragEnd = (e) => { e.target.classList.remove('is-drag'); document.querySelector('.svb-board')?.classList.remove('is-dragging'); document.querySelectorAll('.svb-col.is-over').forEach((x) => x.classList.remove('is-over')); };
// While dragging near the board's edge, scroll it so columns that are off-screen become drop targets.
window.svbEdge = (e) => { const b = e.currentTarget, r = b.getBoundingClientRect(), x = e.clientX; if (x < r.left + 80) b.scrollBy({ left: -24 }); else if (x > r.right - 80) b.scrollBy({ left: 24 }); };
window.svbOver = (e) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; e.currentTarget.classList.add('is-over'); };
window.svbLeave = (e) => { if (!e.currentTarget.contains(e.relatedTarget)) e.currentTarget.classList.remove('is-over'); };
window.svbDrop = (e, stage) => {
  e.preventDefault(); e.currentTarget.classList.remove('is-over');
  const id = e.dataTransfer.getData('text/plain'), c = getClient(id);
  if (!c || c.stage === stage) return;
  window.svbMoved = id; changeStage(id, stage);
};

// ── labelled sidebar ──────────────────────────────────────────────────────────────────────
const SV_GROUPS = [
  { id: 'home', label: 'الرئيسية', icon: 'home', items: ['dashboard'] },
  { id: 'merchants', label: 'التجار', icon: 'users', items: ['clients', 'pipeline', 'contracted', 'rejected', 'qualification', 'retention'] },
  { id: 'acq', label: 'الاكتساب', icon: 'target', items: ['operations', 'radar', 'cadences', 'social'] },
  { id: 'tasks', label: 'المتابعات', icon: 'clock', items: ['tasks'] },
  { id: 'sales', label: 'المبيعات', icon: 'spark', items: ['quotes', 'enrich', 'ask', 'coach', 'templates'] },
  { id: 'mkt', label: 'التسويق', icon: 'chart', items: ['marketing', 'library', 'knowledge'] },
  { id: 'reports', label: 'التقارير', icon: 'file', items: ['reports', 'audit'] },
  { id: 'admin', label: 'الإعدادات', icon: 'settings', items: ['team', 'settings'] },
];
window.svOpen = window.svOpen || new Set();
const svNavMode = () => (DB.uiPrefs && DB.uiPrefs.nav) || 'labeled';
const svNavName = (id) => (navItems.find(([x]) => x === id) || [id, id])[1];

function svSidebar() {
  if (svNavMode() === 'rail') return svRailMarkup();
  const chev = '<svg class="sv-chev" viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>';
  const badge = (id) => (id === 'tasks' && countTasks() > 0 ? `<span class="sv-sbadge">${countTasks()}</span>` : '');
  const groups = SV_GROUPS.map((g) => ({ ...g, items: g.items.filter((id) => zjuView(id)) })).filter((g) => g.items.length);
  for (const g of groups) if (g.items.includes(view)) window.svOpen.add(g.id);
  return `<aside class="zj-rail sv-side" aria-label="قائمة أقسام زاجل">
    <div class="sv-side-head"><div class="zj-brand" title="زاجل CRM"><svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5c.5 4.9 2.9 8.6 10.5 10.5C14.9 13.9 12.5 17.6 12 22.5 11.5 17.6 9.1 13.9 1.5 12 9.1 10.1 11.5 6.4 12 1.5z"/></svg></div><div><b>زاجل</b><small>مركز المبيعات</small></div></div>
    ${zjuCan('addClient') ? `<button class="sv-newbtn" type="button" onclick="openModal('newClient')"><span>+</span> تاجر جديد</button>` : ''}
    <nav class="sv-nav" id="zj-rail-scroll" aria-label="الأقسام">${groups.map((g) => {
      if (g.items.length === 1) {
        const id = g.items[0];
        return `<button type="button" class="sv-item ${view === id ? 'active' : ''}" ${view === id ? 'aria-current="page"' : ''} onclick="go('${id}')"><span class="sv-ico">${ic(g.icon)}</span><span class="sv-lbl">${g.label}</span>${badge(id)}</button>`;
      }
      const open = window.svOpen.has(g.id), act = g.items.includes(view);
      return `<div class="sv-group ${open ? 'open' : ''} ${act ? 'has-active' : ''}" data-g="${g.id}">
        <button type="button" class="sv-item" aria-expanded="${open}" onclick="svToggleGroup('${g.id}')"><span class="sv-ico">${ic(g.icon)}</span><span class="sv-lbl">${g.label}</span>${chev}</button>
        <div class="sv-sub"><div>${g.items.map((id) => `<button type="button" class="sv-subitem ${view === id ? 'active' : ''}" ${view === id ? 'aria-current="page"' : ''} onclick="go('${id}')"><i></i>${svNavName(id)}${badge(id)}</button>`).join('')}</div></div>
      </div>`;
    }).join('')}</nav>
  </aside>`;
}
window.svToggleGroup = (g) => {
  const el = document.querySelector(`.sv-group[data-g="${g}"]`);
  const open = !window.svOpen.has(g);
  if (open) window.svOpen.add(g); else window.svOpen.delete(g);
  if (el) { el.classList.toggle('open', open); el.querySelector('.sv-item')?.setAttribute('aria-expanded', String(open)); }
};

function svNavSettingsCard() {
  const m = svNavMode(), can = isManager() || zjuCan('settingsEdit');
  return `<section class="panel sv-navpref"><div class="panel-head"><div><div class="panel-title">شكل القائمة الجانبية</div><div class="panel-sub">يُطبَّق على جميع الموظفين فوراً.</div></div></div>
  <div class="sv-navopts">
    <button type="button" class="sv-navopt ${m === 'labeled' ? 'on' : ''}" ${can ? '' : 'disabled'} onclick="svSetNav('labeled')"><span class="sv-prev sv-prev-l"><i></i><i></i><i></i><i></i></span><b>قائمة بالأسماء والمجموعات</b><small>أيقونة واسم لكل قسم، ومجموعات قابلة للطي</small></button>
    <button type="button" class="sv-navopt ${m === 'rail' ? 'on' : ''}" ${can ? '' : 'disabled'} onclick="svSetNav('rail')"><span class="sv-prev sv-prev-r"><i></i><i></i><i></i><i></i></span><b>أيقونات دائرية</b><small>الشريط المضغوط السابق</small></button>
  </div></section>`;
}
window.svSetNav = (m) => {
  if (!(isManager() || zjuCan('settingsEdit'))) { toast('تغيير شكل القائمة للمدير'); return; }
  DB.uiPrefs = { ...(DB.uiPrefs || {}), nav: m }; log('تغيير شكل القائمة الجانبية'); save(); render();
};
