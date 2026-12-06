// app methods: profiles and multiple save slots. A profile holds many saves (campaigns); each save is a full snapshot
// (state + turns + entities + codex). Settings -> "Profiles & Saves" is the UI. Storage: kv 'profiles' (index) and kv 'slot:<profile>:<slot>'.
// DEBUG: a slot that will not load -> read its record with `await get('kv','slot:<profileId>:<slotId>')` in the console.
// -----------------------------------------------------------
    Object.assign(app, {
      // loads (or creates) the profile index; always call this first
      async ensureProfiles() {
        if (this.profiles) return this.profiles;
        let p = (await get('kv', 'profiles'))?.v;
        if (!p || !Array.isArray(p.list) || !p.list.length) p = { active: 'prof_default', activeSlot: '', list: [{ id: 'prof_default', name: 'Default', created: Date.now(), slots: [] }] };
        if (!p.list.some(x => x.id === p.active)) p.active = p.list[0].id;
        this.profiles = p;
        return p;
      },
      // writes the profile index
      async persistProfiles() { await put('kv', { k: 'profiles', v: clone(this.profiles) }); },
      // the currently selected profile object
      activeProfile() { return this.profiles.list.find(x => x.id === this.profiles.active); },
      // saves the CURRENT game into a slot (new slot when slotId is null)
      async saveSlot(slotId, name) {
        const P = await this.ensureProfiles(); const prof = this.activeProfile();
        sanitizeCampaignState(this.state);
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const id = slotId || ('slot_' + Date.now().toString(36));
        const old = prof.slots.find(s => s.id === id);
        const meta = { id, name: String(name || old?.name || 'Save').slice(0, 60), savedAt: Date.now(), world: getWorld(this.state).name || '', hero: this.state.char?.name || '', turns: turns.length, clock: formatClock(this.state, this.state.t || 0) };
        await put('kv', { k: `slot:${prof.id}:${id}`, v: { state: clone(this.state), turns: clone(turns), ents: clone(await all('ents')), codex: clone(await all('codex')) } });
        if (old) Object.assign(old, meta); else prof.slots.push(meta);
        P.activeSlot = id;
        await this.persistProfiles();
        return meta;
      },
      // v1.1: schedules a rotating slot autosave a moment after a turn finishes (debounced; waits while a turn is running)
      scheduleSlotAutosave() {
        if (this.cfg.slotAutosave === false || !this.state?.char) return;
        const every = cl(Math.round(Number(this.cfg.slotAutosaveEvery) || 1), 1, 50);   // v1.1b: only every N-th turn
        if (every > 1 && (this.state.n || 0) % every !== 0) return;
        clearTimeout(this._slotAutoTimer);
        this._slotAutoTimer = setTimeout(() => { this.runSlotAutosave().catch(e => console.warn('Slot autosave failed:', e)); }, 2500);
      },
      // writes the autosave ring (oldest ring slot is overwritten); never changes which slot is "active"; optionally also updates the active manual slot
      async runSlotAutosave() {
        if (this._slotAutoRunning || !this.state?.char) return;
        if (this.busy) { this.scheduleSlotAutosave(); return; }
        this._slotAutoRunning = true;
        try {
          const P = await this.ensureProfiles(); const prof = this.activeProfile();
          const keep = cl(Math.round(Number(this.cfg.slotAutosaveKeep) || 3), 1, 10);
          const prevActive = P.activeSlot;
          let ring = prof.slots.filter(s => s.auto).sort((a, b) => a.savedAt - b.savedAt);
          while (ring.length > keep) { await this.deleteSlot(ring.shift().id); }
          P.activeSlot = prevActive;
          const target = ring.length >= keep ? ring[0].id : ('auto_' + Date.now().toString(36));
          const name = `\u27f3 Autosave \u00b7 ${this.state.char.name || 'Hero'} \u00b7 Turn ${this.state.n || 0}`;
          await this.saveSlot(target, name);
          const slot = prof.slots.find(s => s.id === target); if (slot) slot.auto = true;
          P.activeSlot = prevActive;
          const active = prof.slots.find(s => s.id === prevActive && !s.auto);
          if (this.cfg.slotAutosaveActive === true && active) await this.saveSlot(active.id);
          P.activeSlot = prevActive;
          await this.persistProfiles();
        } finally { this._slotAutoRunning = false; }
      },
      // replaces the current game with a slot's snapshot (settings/API key are kept)
      async loadSlot(slotId) {
        const P = await this.ensureProfiles(); const prof = this.activeProfile();
        const d = (await get('kv', `slot:${prof.id}:${slotId}`))?.v;
        if (!d?.state) throw new Error('That save slot is empty or missing.');
        for (const t of await all('turns')) await del('turns', t.id);
        for (const e of await all('ents')) await del('ents', e.id);
        for (const e of await all('codex')) await del('codex', e.id);
        this.state = normalizeState(clone(d.state));
        for (const t of d.turns || []) await put('turns', t);
        for (const e of d.ents || []) await put('ents', e);
        for (const r of d.codex || []) if (r?.id) await put('codex', r);
        this.undoStack = []; await this.saveUndoHistory();
        P.activeSlot = slotId; await this.persistProfiles();
        this.failedInput = ''; this.err = ''; this.draft = ''; this.scrollByTab = {};
        this.applyAppearance();
        await this.save();
      },
      // renames a slot
      async renameSlot(slotId, name) { const s = this.activeProfile().slots.find(x => x.id === slotId); if (s && name) { s.name = String(name).slice(0, 60); await this.persistProfiles(); } },
      // deletes a slot and its snapshot
      async deleteSlot(slotId) {
        const prof = this.activeProfile();
        await del('kv', `slot:${prof.id}:${slotId}`);
        prof.slots = prof.slots.filter(x => x.id !== slotId);
        if (this.profiles.activeSlot === slotId) this.profiles.activeSlot = '';
        await this.persistProfiles();
      },
      // creates a profile and makes it active
      async newProfile(name) {
        const P = await this.ensureProfiles();
        const id = 'prof_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
        P.list.push({ id, name: String(name || 'Profile').slice(0, 40), created: Date.now(), slots: [] });
        P.active = id; P.activeSlot = '';
        await this.persistProfiles();
      },
      // switches the active profile (the running game is untouched until you load a slot)
      async switchProfile(id) { const P = await this.ensureProfiles(); if (P.list.some(x => x.id === id)) { P.active = id; P.activeSlot = ''; await this.persistProfiles(); } },
      // renames the active profile
      async renameProfile(name) { await this.ensureProfiles(); if (name) { this.activeProfile().name = String(name).slice(0, 40); await this.persistProfiles(); } },
      // deletes the active profile with all its saves (the last profile cannot be deleted)
      async deleteProfile() {
        const P = await this.ensureProfiles();
        if (P.list.length < 2) throw new Error('You need at least one profile.');
        const prof = this.activeProfile();
        for (const s of prof.slots) await del('kv', `slot:${prof.id}:${s.id}`);
        P.list = P.list.filter(x => x.id !== prof.id); P.active = P.list[0].id; P.activeSlot = '';
        await this.persistProfiles();
      },
      // downloads the active profile with ALL its saves as one JSON file (no API key inside)
      async exportProfile() {
        await this.ensureProfiles(); const prof = this.activeProfile();
        const slots = [];
        for (const s of prof.slots) { const d = (await get('kv', `slot:${prof.id}:${s.id}`))?.v; if (d) slots.push({ meta: s, data: d }); }
        const blob = new Blob([JSON.stringify({ format: 'uwe-profile', version: 1, exportedAt: new Date().toISOString(), profile: { name: prof.name }, slots }, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `uwe-profile-${prof.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
        a.click(); URL.revokeObjectURL(a.href);
        notify(`Profile exported (${slots.length} saves)`);
      },
      // imports a profile file as a NEW profile (never overwrites an existing one)
      async importProfile(file) {
        const data = JSON.parse(await file.text());
        if (data?.format !== 'uwe-profile' || !Array.isArray(data.slots)) throw new Error('Not a profile file (use Import on the Gameplay tab for single saves).');
        const P = await this.ensureProfiles();
        let name = String(data.profile?.name || 'Imported'); if (P.list.some(x => x.name === name)) name += ' (imported)';
        await this.newProfile(name);
        const prof = this.activeProfile();
        for (const s of data.slots) {
          if (!s?.data?.state) continue;
          const id = 'slot_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
          await put('kv', { k: `slot:${prof.id}:${id}`, v: s.data });
          prof.slots.push({ ...(s.meta || {}), id });
        }
        await this.persistProfiles();
        notify(`Imported profile "${name}" with ${prof.slots.length} saves`);
      },
      // Settings panel: profile picker, save slots (save / load / overwrite / rename / delete), export / import
      renderProfilesPanel(body) {
        const box = h('div', {}, h('div', { class: 'm' }, 'Loading profiles...'));
        body.append(box);
        const redo = () => this.openSettingsPopup('profiles');
        const guard = (fn) => async () => { try { await fn(); } catch (e) { notify('⚠ ' + (e?.message || e), 'error'); } };
        (async () => {
          const P = await this.ensureProfiles(); const prof = this.activeProfile();
          const fileIn = h('input', { type: 'file', accept: '.json,application/json', style: 'display:none' });
          fileIn.onchange = guard(async () => { if (fileIn.files[0]) { await this.importProfile(fileIn.files[0]); } fileIn.value = ''; redo(); });
          const profSel = h('select', {}, ...P.list.map(x => h('option', { value: x.id }, `${x.name} (${x.slots.length} saves)`)));
          profSel.value = P.active;
          profSel.onchange = guard(async () => { await this.switchProfile(profSel.value); redo(); });
          const slotCards = prof.slots.slice().sort((a, b) => b.savedAt - a.savedAt).map(s => h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 8px' },
            h('div', { style: 'display:flex;justify-content:space-between;gap:8px;align-items:flex-start' },
              h('div', {}, h('strong', {}, s.name + (P.activeSlot === s.id ? '  ● active' : '')),
                h('div', { class: 'm', style: 'margin-top:3px' }, `${s.hero || 'Hero'} · ${s.world || 'World'} · Turn ${s.turns} · ${s.clock || ''}`),
                h('div', { class: 'm' }, new Date(s.savedAt).toLocaleString())),
              h('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end' },
                h('button', { class: 'btn sm', type: 'button', onclick: guard(async () => {
                  if (!(await uiConfirm(`Load "${s.name}"? Unsaved progress in the current game is replaced.`))) return;
                  await this.loadSlot(s.id); const pop = $('#pop'); if (pop) pop.hidden = true; this.paint(); notify('Save loaded');
                }) }, 'Load'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { if (await uiConfirm(`Overwrite "${s.name}" with the current game?`)) { await this.saveSlot(s.id); redo(); notify('Slot overwritten'); } }) }, 'Overwrite'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { const n = await uiPrompt('Rename save:', s.name); if (n && n.trim()) { await this.renameSlot(s.id, n.trim()); redo(); } }) }, 'Rename'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { if (await uiConfirm(`Delete save "${s.name}"?`)) { await this.deleteSlot(s.id); redo(); } }) }, '🗑')))));
          const autoChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          autoChk.checked = this.cfg.slotAutosave !== false;
          autoChk.onchange = () => { this.cfg.slotAutosave = autoChk.checked; };
          const keepIn = h('input', { type: 'number', min: '1', max: '10', value: String(cl(Math.round(Number(this.cfg.slotAutosaveKeep) || 3), 1, 10)), style: 'max-width:90px' });
          keepIn.onchange = () => { this.cfg.slotAutosaveKeep = cl(Math.round(Number(keepIn.value) || 3), 1, 10); keepIn.value = String(this.cfg.slotAutosaveKeep); };
          const everyIn = h('input', { type: 'number', min: '1', max: '50', style: 'width:70px;margin:0', value: String(cl(Math.round(Number(this.cfg.slotAutosaveEvery) || 1), 1, 50)) });
          everyIn.onchange = () => { this.cfg.slotAutosaveEvery = cl(Math.round(Number(everyIn.value) || 1), 1, 50); everyIn.value = String(this.cfg.slotAutosaveEvery); };
          const activeChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          activeChk.checked = this.cfg.slotAutosaveActive === true;
          activeChk.onchange = () => { this.cfg.slotAutosaveActive = activeChk.checked; };
          const autoCard = h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 10px' },
            h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, '\u27f3 AUTO-SAVE TO SLOTS'),
            h('label', { style: 'display:flex;align-items:center;gap:6px;margin:0 0 6px;color:var(--fg);cursor:pointer' }, autoChk, h('span', {}, 'Save to a rotating autosave slot after every turn')),
            h('div', { style: 'display:flex;align-items:center;gap:8px;margin-bottom:6px' }, h('span', { class: 'm' }, 'Autosave slots to keep (1\u201310)'), keepIn),
            h('div', { style: 'display:flex;align-items:center;gap:8px;margin-bottom:6px' }, h('span', { class: 'm' }, 'Autosave every N turns (1 = every turn)'), everyIn),
            h('label', { style: 'display:flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' }, activeChk, h('span', {}, 'Also overwrite the active manual slot (off by default so a bad turn cannot erase a good save)')),
            h('div', { class: 'm', style: 'margin-top:6px;font-size:11px' }, 'Autosave slots are marked \u27f3 and rotate oldest-first. They never change your active slot.'));
          box.replaceChildren(
            autoCard,
            h('div', { class: 'card elev', style: 'padding:10px;margin:0 0 10px' },
              h('label', {}, 'Profile'), profSel,
              h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-top:8px' },
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { const n = await uiPrompt('New profile name:', ''); if (n && n.trim()) { await this.newProfile(n.trim()); redo(); } }) }, '＋ New'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { const n = await uiPrompt('Rename profile:', prof.name); if (n && n.trim()) { await this.renameProfile(n.trim()); redo(); } }) }, 'Rename'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { if (await uiConfirm(`Delete profile "${prof.name}" and all ${prof.slots.length} saves in it?`)) { await this.deleteProfile(); redo(); } }) }, 'Delete'),
                h('button', { class: 'btn g sm', type: 'button', onclick: guard(() => this.exportProfile()) }, '⬇ Export'),
                h('button', { class: 'btn g sm', type: 'button', onclick: () => fileIn.click() }, '⬆ Import'), fileIn)),
            h('div', { style: 'display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px' },
              h('button', { class: 'btn sm', type: 'button', onclick: guard(async () => {
                const n = await uiPrompt('Name this save:', `${this.state.char?.name || 'Hero'} · Turn ${this.state.n || 0}`);
                if (n && n.trim()) { await this.saveSlot(null, n.trim()); redo(); notify('Saved to a new slot'); }
              }) }, '💾 Save as new slot'),
              P.activeSlot && prof.slots.some(s => s.id === P.activeSlot) ? h('button', { class: 'btn g sm', type: 'button', onclick: guard(async () => { await this.saveSlot(P.activeSlot); redo(); notify('Quick saved'); }) }, '⚡ Quick save') : null),
            ...(slotCards.length ? slotCards : [h('div', { class: 'm' }, 'No saves in this profile yet. Use "Save as new slot".')]));
        })();
      },
    });

    // Best-effort save when the page is hidden or closed (the main game state is also saved normally after every turn).
    (function initLeaveSave() {
      const leave = () => {
        const a = window.app;
        if (!a?.state?.char) return;
        Promise.resolve(a.save()).catch(() => {});
        if (a.cfg.slotAutosave !== false && a.runSlotAutosave) a.runSlotAutosave().catch(() => {});
      };
      document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') leave(); });
      window.addEventListener('pagehide', leave);
    })();
