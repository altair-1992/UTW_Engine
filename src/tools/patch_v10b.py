import re
def rd(p): return open(p, encoding='utf-8').read()
def wr(p, s): open(p, 'w', encoding='utf-8').write(s)
def sub(s, old, new, n=1):
    assert s.count(old) == n, (s.count(old), old[:80]); return s.replace(old, new)

# ---- paint.js: scroll memory, failed bubble, undo icons on the last 10 player chats
p='src/app/paint.js'; s=rd(p)
s=sub(s,"        root.innerHTML = '';\n","""        // Remember where each tab was left (window scroll) so switching screens never jumps back to the top.
        this.scrollByTab = this.scrollByTab || {};
        const prevTabPainted = this._paintedTab;
        const wasNearBottom = (document.documentElement.scrollHeight - window.scrollY - window.innerHeight) < 160;
        if (prevTabPainted) this.scrollByTab[prevTabPainted] = window.scrollY;
        root.innerHTML = '';
""")
s=sub(s,"        const restoreMainSubtabScroll = () => {","""        // Restore scroll: stay at the bottom if you were there (follows new chat), otherwise return to the saved spot. Story defaults to the latest chat.
        const tabNow = this.tab;
        const savedY = this.scrollByTab[tabNow];
        const followBottom = (prevTabPainted === tabNow && wasNearBottom) || (tabNow === 'Story' && !Number.isFinite(savedY));
        this._paintedTab = tabNow;
        document.body.dataset.tab = tabNow;
        const restoreScroll = () => {
          if (followBottom) window.scrollTo(0, document.documentElement.scrollHeight);
          else window.scrollTo(0, Number.isFinite(savedY) ? savedY : 0);
        };
        restoreScroll();
        requestAnimationFrame(() => { restoreScroll(); updateScrollButtons(); });
        const restoreMainSubtabScroll = () => {""")
s=sub(s,"          if (this.busy) setTimeout(() => document.getElementById('stream-live')","""          // A failed send stays on screen so you can retry, edit and retry, or dismiss it.
          if (!this.busy && this.failedInput) {
            appendNonNull(main, h('div', { class: 'turn-you failed' },
              h('div', { class: 'turn-you-lbl' }, `YOU (${S.char.name.toUpperCase()}) · NOT SENT`),
              h('div', { class: 'turn-you-txt' }, this.failedInput),
              h('div', { class: 'you-actions' },
                h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Retry', title: 'Send again', onclick: () => { const t = this.failedInput; this.failedInput = ''; this.play(t); } }, '↻ Retry'),
                h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Edit and retry', title: 'Edit, then send', onclick: async () => {
                  const v = await uiPrompt('Edit your action:', this.failedInput);
                  if (v && v.trim()) { this.failedInput = ''; this.play(v.trim()); }
                } }, '✎ Edit'),
                h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Dismiss', title: 'Discard this message', onclick: () => { this.failedInput = ''; this.paint(); } }, '✕'))));
          }
          if (this.busy) setTimeout(() => document.getElementById('stream-live')""")
s=sub(s,"t.id === turns[turns.length - 1]?.id ? h('button', { class: 'icon-btn', type: 'button', title: 'Undo this turn (action returns to the input box)', 'aria-label': 'Undo', onclick: () => this.undoLastTurn() }, '↶') : null",
        "(turns.length - turns.indexOf(t) <= 10) ? h('button', { class: 'icon-btn', type: 'button', title: 'Undo back to before this action (last 10 turns)', 'aria-label': 'Undo', onclick: () => this.undoToTurn(t.id) }, '↶') : null")
wr(p,s)

# ---- turns.js: keep last 10 undo snapshots; keep failed message
p='src/app/turns.js'; s=rd(p); i=s.index('async play('); j=s.index('async redoLastTurn(')
pl=s[i:j]
pl=sub(pl,"        this.pendingInput = cleanInput;","        this.pendingInput = cleanInput;\n        this.failedInput = '';")
pl=sub(pl,"""              codex: clone(await all('codex'))
            });
            await this.saveUndoHistory();""","""              codex: clone(await all('codex'))
            });
            if (this.undoStack.length > 10) this.undoStack.splice(0, this.undoStack.length - 10);   // keep the last 10 turns
            await this.saveUndoHistory();""")
pl=sub(pl,"          this.err = err?.message || String(err);","          this.err = err?.message || String(err);\n          this.failedInput = cleanInput;   // stays on screen (red) so it can be retried or edited")
wr(p,s[:i]+pl+s[j:])

# ---- chat-actions.js: undo back to any of the last 10 turns
p='src/app/chat-actions.js'; s=rd(p)
i=s.index('      // undoes the last turn'); j=s.index('    });',i)
s=s[:i]+"""      // reverts the whole game (time, location, resources, notes, entities, codex) to just before the given turn; keeps up to 10 turns of history
      async undoToTurn(turnId) {
        if (this.busy) return;
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const idx = turns.findIndex(t => Number(t.id) === Number(turnId));
        if (idx < 0) { notify('That turn no longer exists'); return; }
        const target = turns[idx];
        if (String(target.input || '').startsWith('[BEGIN]')) { notify('The opening scene cannot be undone'); return; }
        const prefix = turns.slice(0, idx);
        const snapIdx = this.undoStack.findIndex(sn => Array.isArray(sn?.turns) && sn.turns.length === prefix.length && sn.turns.every((t, i) => Number(t.id) === Number(prefix[i].id)));
        if (snapIdx < 0) { notify('No snapshot for that turn (only the last 10 turns can be undone)'); return; }
        const count = turns.length - idx;
        if (count > 1 && !(await uiConfirm(`Undo ${count} turns? Time, location, resources and notes go back to before this action.`))) return;
        const snap = this.undoStack[snapIdx];
        for (const t of turns.slice(idx)) await del('turns', t.id);
        this.state = parseSnap(snap.state);
        if (snap.ents) await this.restoreEntities(snap.ents);
        if (snap.codex) await this.restoreCodex(snap.codex);
        this.undoStack.length = snapIdx;
        await this.saveUndoHistory();
        this.draft = String(target.input || '');
        this.err = ''; this.failedInput = '';
        await this.save();
        this.paint();
        notify(count > 1 ? `Undid ${count} turns` : 'Turn undone. Your action is back in the input box.');
      },

      // undoes the most recent turn
      async undoLastTurn() {
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        if (turns.length) await this.undoToTurn(turns[turns.length - 1].id); else notify('Nothing to undo');
      },
"""+s[j:]
wr(p,s)

# ---- idle gains
p='src/engine/mechanics.js'; s=rd(p)
s=sub(s,"milestoneCount: 20, choiceCount: 4, textLength: 240","milestoneCount: 20, choiceCount: 4, textLength: 240,\n      idleGainScale: 0.1   // XP / resource gains are multiplied by this when the player is just waiting")
s=sub(s,"    function awardXP(S, requestedDelta) {","""    // true when the player is only passing time (wait / rest / look around) with no productive action word
    function isIdleInput(input) {
      const t = String(input || '').toLowerCase();
      const idle = /\\b(wait|waits|waiting|rest|resting|sleep|nap|idle|loiter|linger|relax|stay|hang\\s+out|nothing|pass(?:es)?\\s+(?:the\\s+)?time|look\\s+around|watch|observe|wander|daydream|sit)\\b/.test(t);
      const active = /\\b(fight|attack|train|spar|meditat|cultivat|study|research|craft|forge|brew|trade|sell|buy|hunt|mine|explore|travel|investigate|search|negotiate|steal|heal|practice|work|build|gather|quest|battle|duel)\\b/.test(t);
      return idle && !active;
    }

    function awardXP(S, requestedDelta) {""")
wr(p,s)
p='src/engine/narration-support.js'; s=rd(p)
s=sub(s,"      const xpGain = Math.max(6, Math.min(400, Math.round(days * 28)));","      // Doing nothing earns almost no XP; real actions earn a reduced baseline.\n      const xpGain = isIdleInput(input) ? Math.round(days * 28 * MECHANIC_LIMITS.idleGainScale) : Math.max(4, Math.min(300, Math.round(days * 20)));")
wr(p,s)
p='src/app/prompt-and-patch.js'; s=rd(p)
s=sub(s,"        log.push(`+${stepMins}m`);\n\n        if (parsedPatch && typeof parsedPatch === 'object') {","        log.push(`+${stepMins}m`);\n        const idleK = isIdleInput(userInput) ? MECHANIC_LIMITS.idleGainScale : 1;   // idle turns get tiny XP/resource gains\n\n        if (parsedPatch && typeof parsedPatch === 'object') {")
s=sub(s,"const g = awardXP(S, parsedPatch.xpDelta);","const g = awardXP(S, parsedPatch.xpDelta > 0 ? Math.round(parsedPatch.xpDelta * idleK) : parsedPatch.xpDelta);")
s=sub(s,"const applied = applyResourceDelta(S, rk, rv);","const applied = applyResourceDelta(S, rk, rv > 0 ? Math.round(rv * idleK) : rv);")
wr(p,s)

# ---- settings: Profiles & Saves tab
p='src/app/settings-popup.js'; s=rd(p)
s=sub(s,"          { id: 'appearance', icon: '🎨', label: 'Appearance' },","          { id: 'profiles', icon: '👤', label: 'Profiles & Saves' },\n          { id: 'appearance', icon: '🎨', label: 'Appearance' },")
s=sub(s,"        } else if (this.settingsSubtab === 'appearance') {","        } else if (this.settingsSubtab === 'profiles') {\n          this.renderProfilesPanel(body);\n        } else if (this.settingsSubtab === 'appearance') {")
wr(p,s)

# ---- includes, version
p='src/main.js'; s=rd(p)
s=sub(s,"    //@include ui/entity-links.js","    //@include ui/entity-links.js\n    //@include ui/scroll-buttons.js")
s=sub(s,"    //@include app/dossier-autofill.js","    //@include app/dossier-autofill.js\n    //@include app/profiles.js")
wr(p,s)
p='src/index.html'; s=rd(p)
s=sub(s,'<title>Universal World Engine v1.0a</title>','<title>Universal World Engine v1.0b</title>')
s=sub(s,'<!-- UWE v1.0a:','<!-- UWE v1.0b: scroll memory + scroll buttons, failed message kept, in-app dialogs, profiles & save slots, 10-turn undo, idle gain reduction. v1.0a:')
wr(p,s)
print('patched')
