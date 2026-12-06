// Shared UI components ("uw" design system, v1.2). Every new screen should be built from these so the app stays visually uniform.
// They use only the design tokens in styles.css (--sp-*, --r-*, --fs-*, --shadow-*) plus the theme variables (--ac, --bd, --surface, --fg, --mut),
// so all colour themes and per-genre labels keep working.
// DEBUG: a section that will not open -> open state lives in app.wizOpen[id]; "reviewed" state in app.wizSeen[id].
// ------------------------------------------------------------
    // labelled control wrapper: label on top, optional hint below
    function uwField(label, control, hint) {
      return h('div', { class: 'uw-field' }, h('label', {}, label), control, hint ? h('div', { class: 'm', style: 'margin-top:4px' }, hint) : null);
    }

    // collapsible section card: icon + title + live one-line summary; opening or editing marks it as "reviewed"
    // spec: {id, icon, title, summary: string|fn, open, body: Node[], onSeen}; the returned element has .uwToggle(bool)
    function uwSection(app, spec) {
      app.wizOpen = app.wizOpen || {}; app.wizSeen = app.wizSeen || {};
      const isOpen = app.wizOpen[spec.id] ?? !!spec.open;
      if (isOpen) app.wizSeen[spec.id] = true;
      const text = () => String(typeof spec.summary === 'function' ? spec.summary() : (spec.summary || ''));
      const sum = h('span', { class: 'uw-sec-sum' }, text());
      const head = h('button', { type: 'button', class: 'uw-sec-head', 'aria-expanded': String(isOpen) },
        h('span', { class: 'uw-sec-ico' }, spec.icon || '•'), h('span', { class: 'uw-sec-title' }, spec.title), sum, h('span', { class: 'uw-sec-chev' }, '▾'));
      const el = h('section', { class: 'uw-sec' + (isOpen ? ' open' : ''), 'data-sec': spec.id }, head, h('div', { class: 'uw-sec-body' }, ...(spec.body || [])));
      const seen = () => { if (!app.wizSeen[spec.id]) { app.wizSeen[spec.id] = true; spec.onSeen?.(); } };
      el.uwToggle = (force) => {
        const o = force === undefined ? !el.classList.contains('open') : !!force;
        el.classList.toggle('open', o); head.setAttribute('aria-expanded', String(o)); app.wizOpen[spec.id] = o;
        if (o) seen();
      };
      head.onclick = () => el.uwToggle();
      const touch = () => { sum.textContent = text(); seen(); };
      el.addEventListener('input', touch); el.addEventListener('change', touch);
      return el;
    }

    // progress bar with a caption; call .update(done, total)
    function uwProgress(done, total, label) {
      const bar = h('i', {}), cap = h('span', { class: 'm' }, '');
      const el = h('div', { class: 'uw-progress' }, cap, h('div', { class: 'uw-bar' }, bar));
      el.update = (d, t) => { cap.textContent = `${d}/${t} ${label}`; bar.style.width = (t ? Math.round(100 * d / t) : 0) + '%'; };
      el.update(done, total);
      return el;
    }
