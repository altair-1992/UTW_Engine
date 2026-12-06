import re
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def sub(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:70]); return s.replace(old, new)

# 1. util: toast supports error style + tap to dismiss
p='src/core/util.js'; s=rd(p)
s=sub(s,"""    function notify(msg) {
      const el = $('#toast');
      if (!el) return;
      el.textContent = safeUiText(msg);
      el.hidden = false;
      clearTimeout(notify._t);
      notify._t = setTimeout(() => { el.hidden = true; }, 2400);""","""    function notify(msg, kind) {
      const el = $('#toast');
      if (!el) return;
      el.textContent = safeUiText(msg);
      el.classList.toggle('err', kind === 'error');   // red small popup for API/runtime errors
      el.onclick = () => { el.hidden = true; };       // tap to dismiss
      el.hidden = false;
      clearTimeout(notify._t);
      notify._t = setTimeout(() => { el.hidden = true; }, kind === 'error' ? 6000 : 2400);""")
wr(p,s)

# 2. paint.js
p='src/app/paint.js'; s=rd(p)
s=sub(s,"""                h('div', {}, t.input)
              ) : null,""","""                h('div', { class: 'turn-you-txt' }, t.input),
                h('div', { class: 'you-actions' },
                  h('button', { class: 'icon-btn', type: 'button', title: 'Edit this action and replay from here', 'aria-label': 'Edit', onclick: () => {
                    const v = window.prompt('Edit your action:', t.input);
                    if (v && v.trim() && v.trim() !== t.input) this.editTurnAndContinue(t.id, v.trim());
                  } }, '✎'),
                  h('button', { class: 'icon-btn', type: 'button', title: 'Copy action', 'aria-label': 'Copy', onclick: () => copyToClipboard(t.input, 'Action copied') }, '⧉'),
                  t.id === turns[turns.length - 1]?.id ? h('button', { class: 'icon-btn', type: 'button', title: 'Regenerate the reply', 'aria-label': 'Regenerate', onclick: () => this.redoLastTurn() }, '↻') : null,
                  t.id === turns[turns.length - 1]?.id ? h('button', { class: 'icon-btn', type: 'button', title: 'Undo this turn (action returns to the input box)', 'aria-label': 'Undo', onclick: () => this.undoLastTurn() }, '↶') : null
                )
              ) : null,""")
s=sub(s,"""          if (this.busy) {
            appendNonNull(main,
              h('div', { class: 'card t' },
                h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' },
                  `${(this.cfg.aiName || 'NARRATOR').toUpperCase()} IS WEAVING THE SCENE${this.cfg.streaming ? ' (STREAMING)' : ''}...`
                ),""","""          if (this.busy) {
            // Player's message appears immediately; the narrator card below shows a spinner until the reply lands.
            appendNonNull(main,
              (this.pendingInput && !String(this.pendingInput).startsWith('[BEGIN]')) ? h('div', { class: 'turn-you pending' },
                h('div', { class: 'turn-you-lbl' }, `YOU (${S.char.name.toUpperCase()})`),
                h('div', { class: 'turn-you-txt' }, this.pendingInput)
              ) : null,
              h('div', { class: 'card t' },
                h('div', { class: 'hdr-kicker wait-row' },
                  h('span', { class: 'spin' }),
                  `${(this.cfg.aiName || 'NARRATOR').toUpperCase()} IS WEAVING THE SCENE${this.cfg.streaming ? ' (STREAMING)' : ''}...`
                ),""")
s=sub(s,"""          if (this.err) {
            appendNonNull(main,""","""          if (this.busy) setTimeout(() => document.getElementById('stream-live')?.scrollIntoView({ block: 'center' }), 30);
          // Errors show as a small red popup (tap to dismiss); the big card is opt-in via cfg.errorCard.
          if (this.err && this.err !== this._errShown) { this._errShown = this.err; notify('⚠ ' + String(this.err).slice(0, 220), 'error'); }
          if (!this.err) this._errShown = '';
          appendNonNull(main, h('div', { class: 'story-end-gap' }));
          if (this.err && this.cfg.errorCard === true) {
            appendNonNull(main,""")
s=sub(s,"""                class: 'suggestion-chip',
                title: sg,
                onclick: () => {
                  actionTa.value = sg;
                  this.draft = sg;
                  actionTa.focus();
                }""","""                class: 'suggestion-chip' + ((this.draft || '').split('\\n').includes(sg) ? ' selected' : ''),
                title: sg,
                onclick: (ev) => {
                  // Multi-select: tap adds this action as a new line, tap again removes it.
                  const lines = actionTa.value.split('\\n').filter(l => l.trim());
                  const at = lines.indexOf(sg);
                  if (at >= 0) lines.splice(at, 1); else lines.push(sg);
                  actionTa.value = lines.join('\\n');
                  this.draft = actionTa.value;
                  ev.currentTarget.classList.toggle('selected', at < 0);
                  actionTa.focus();
                }""")
s=sub(s,"""                type: 'button',
                class: 'btn sm',
                disabled: this.busy,""","""                type: 'button',
                id: 'act-btn',
                class: 'btn sm send-btn',
                'aria-label': 'Send action',
                title: 'Send action',
                disabled: this.busy,""")
s=sub(s,"}, this.busy ? '...' : 'Act ▸')","}, this.busy ? h('span', { class: 'spin' }) : '▶')")
s=sub(s,"onclick: () => this.editNpcDossier(id) }, 'Dossier'),","""onclick: () => this.editNpcDossier(id) }, 'Dossier'),
                      h('button', { class: 'btn g sm', type: 'button', title: 'Fill blank dossier fields with AI (manual edit stays available)', onclick: () => this.autoFillDossier(id).catch(e => notify('⚠ ' + (e?.message || e), 'error')) }, '✨ Auto'),""")
wr(p,s)

# 3. turns.js (play only)
p='src/app/turns.js'; s=rd(p); i=s.index('async play('); j=s.index('async redoLastTurn(')
pl=s[i:j]
pl=sub(pl,"""        this.err = '';
        let transactionSnapshot = null;
""","""        this.err = '';
        let transactionSnapshot = null;
        this.pendingInput = cleanInput;   // show the player's message on screen right away
        this.paint();
""")
pl=sub(pl,"""          if (this.cfg.autoSave !== false) {
            await this.save();
          }""","""          // Background: fill blank dossiers of NPCs mentioned this turn (one per turn, only if a model is configured).
          if (this.cfg.autoDossier !== false && hasKey && effectiveNarrationModel) {
            this.autoFillMentionedDossiers(outText).catch(() => {});
          }

          if (this.cfg.autoSave !== false) {
            await this.save();
          }""")
pl=sub(pl,"""          this.busy = false;
          this.paint();""","""          this.busy = false;
          this.pendingInput = '';
          this.paint();""")
wr(p,s[:i]+pl+s[j:])

# 4. appearance attributes
p='src/app/lifecycle.js'; s=rd(p)
s=sub(s,"        root.setAttribute('data-tstyle', this.cfg.textStyle || 'classic');","""        root.setAttribute('data-tstyle', this.cfg.textStyle || 'classic');
        root.setAttribute('data-chat', this.cfg.chatStyle || 'classic');      // chat display style
        root.setAttribute('data-sysstyle', this.cfg.sysStyle || 'window');    // system message style""")
wr(p,s)

# 5. settings
p='src/app/settings-popup.js'; s=rd(p)
s=sub(s,"""          const fontSel = h('select', {},""","""          const chatSel = h('select', {},
            ...[['classic', 'Classic cards'], ['bubbles', 'Chat bubbles'], ['terminal', 'Terminal log'], ['novel', 'Novel page']].map(([id, lbl]) => h('option', { value: id }, lbl))
          );
          chatSel.value = this.cfg.chatStyle || 'classic';
          chatSel.onchange = () => { this.cfg.chatStyle = chatSel.value; this.applyAppearance(); };
          const sysSel = h('select', {},
            ...[['window', 'System window'], ['banner', 'Banner'], ['plain', 'Plain text']].map(([id, lbl]) => h('option', { value: id }, lbl))
          );
          sysSel.value = this.cfg.sysStyle || 'window';
          sysSel.onchange = () => { this.cfg.sysStyle = sysSel.value; this.applyAppearance(); };
          const autoDosChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
          autoDosChk.checked = this.cfg.autoDossier !== false;
          autoDosChk.onchange = () => { this.cfg.autoDossier = autoDosChk.checked; };

          const fontSel = h('select', {},""")
s=sub(s,"h('div', {}, h('label', {}, 'Prose Layout Style'), styleSel)","""h('div', {}, h('label', {}, 'Prose Layout Style'), styleSel),
                h('div', {}, h('label', {}, 'Chat Display Style'), chatSel),
                h('div', {}, h('label', {}, 'System Message Style'), sysSel)""")
s=sub(s,"""                  h('span', {}, 'Press Enter to send action')
                )""","""                  h('span', {}, 'Press Enter to send action')
                ),
                h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
                  autoDosChk,
                  h('span', {}, 'Auto-fill blank NPC dossiers with AI (uses 1 extra call per new NPC)')
                )""")
wr(p,s)

# 6. story text: generic system windows + clickable names
p='src/ui/story-text.js'; s=rd(p)
old=r"""        if (/^\[SYSTEM\s+NOTICE:/i.test(trimmed)) {
          container.append(h('div', { class: 'fx-system' }, trimmed.replace(/^\[SYSTEM\s+NOTICE:\s*|\]$/gi, '')));
          continue;
        }"""
new=r"""        // [SYSTEM ...], [QUEST ...], [STATUS ...] etc. render as a titled system message (style: Settings -> Appearance)
        const sysM = trimmed.match(/^\[(SYSTEM NOTICE|SYSTEM|QUEST|STATUS|NOTICE|SKILL|ALERT)\s*:?\s*([\s\S]*?)\]$/i);
        if (sysM) {
          container.append(h('div', { class: 'fx-system' },
            h('div', { class: 'fx-system-title' }, sysM[1].toUpperCase()),
            h('div', { class: 'fx-system-body' }, parseInline(sysM[2]))));
          continue;
        }"""
s=sub(s,old,new)
s=sub(s,"      return container;\n    }","      return linkEntities(container);   // makes known NPC/place names tappable\n    }")
wr(p,s)

# 7. includes
p='src/main.js'; s=rd(p)
s=sub(s,"    //@include ui/story-text.js","    //@include ui/story-text.js\n    //@include ui/entity-links.js")
inc=[m for m in re.finditer(r'^    //@include .*$', s, re.M)][-1]
s=s[:inc.end()]+"\n    //@include app/chat-actions.js\n    //@include app/dossier-autofill.js"+s[inc.end():]
wr(p,s)

# 8. version
p='src/index.html'; s=rd(p)
s=sub(s,'<title>Universal World Engine v1.0</title>','<title>Universal World Engine v1.0a</title>')
s=sub(s,'<!-- UWE v1.0 (stable):','<!-- UWE v1.0a: chat UI pass (instant player message, spinner, multi-select suggestions, action icons, chat/system styles, clickable names, dossier auto-fill, error popups). v1.0 (stable):')
wr(p,s)
print('patched')
