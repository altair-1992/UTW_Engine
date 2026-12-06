// app methods: protagonist cheat / secret inheritance card (Status -> Overview) and its editor. New in v1.1.
// DEBUG: card missing -> `app.state.char.cheat` (null = none defined); edits not saved -> editCheat() calls this.save().
// -----------------------------------------------------------
    Object.assign(app, {
      // Status card: shows the cheat, or an optional "add" button when none is defined
      renderCheatCard() {
        const c = this.state?.char?.cheat;
        if (!c) {
          return h('div', { class: 'card elev cheat-card' },
            h('div', { class: 'hdr-kicker', style: 'margin-bottom:4px' }, '\ud83d\udddd CHEAT & SECRET INHERITANCE'),
            h('div', { class: 'm', style: 'margin-bottom:8px' }, 'No cheat defined. Optional: add a hidden ability or inheritance the narrator will respect.'),
            h('button', { class: 'btn g sm', type: 'button', onclick: () => this.editCheat() }, '+ Add Cheat / Secret')
          );
        }
        const row = (label, val) => val ? h('div', { class: 'm', style: 'margin-top:4px' }, h('strong', {}, label + ': '), val) : null;
        const stages = c.stages || CHEAT_DEFAULT_STAGES;
        const stageIdx = Math.max(0, stages.indexOf(c.stage));
        return h('div', { class: 'card elev cheat-card' },
          h('div', { class: 'hdr-kicker', style: 'margin-bottom:4px' }, '\ud83d\udddd CHEAT & SECRET INHERITANCE'),
          h('div', { style: 'font-weight:700' }, c.name || c.type || 'Unnamed Cheat'),
          h('div', { class: 'm' }, `${c.type || 'Custom'} \u00b7 Stage: ${c.stage}${stages.includes(c.stage) ? ` (${stageIdx + 1}/${stages.length})` : ''}`),
          row('Effect', c.description.length > 600 ? c.description.slice(0, 600) + '\u2026' : c.description), row('Limits / Cost', c.limits), row('Growth', c.trigger),
          row('Short version', c.summary),
          c.full ? h('div', { class: 'm', style: 'margin-top:4px' }, h('strong', {}, 'Full details: '), `about ${Math.ceil(c.full.length / 4)} tokens, sent when the story touches the cheat (or always, if set in Settings)`) : null,
          (c.secretName || c.secretSource) ? h('div', { class: 'm', style: 'margin-top:8px' }, h('strong', {}, 'Secret Inheritance: '), `${c.secretName || 'Unnamed'}${c.secretSource ? ` \u2014 ${c.secretSource}` : ''}`) : null,
          row('Known by', c.secretKnownBy), row('If exposed', c.secretRisk),
          h('div', { class: 'row', style: 'margin-top:8px;margin-bottom:0' },
            h('button', { class: 'btn g sm', type: 'button', onclick: () => this.editCheat() }, 'Edit'),
            h('button', { class: 'btn g sm', type: 'button', title: 'Let the AI write the short version from everything you wrote', onclick: () => this.condenseCheat().catch(e => notify('\u26a0 ' + (e?.message || e), 'error')) }, '\u2728 Condense'),
            h('button', { class: 'btn g sm', type: 'button', onclick: () => this.removeCheat() }, 'Remove')
          )
        );
      },

      // opens the cheat form (add or edit) and saves the result
      async editCheat() {
        const S = this.state; if (!S?.char) return;
        const c = { ...emptyCheat(), ...(S.char.cheat || {}) };
        const res = await uiForm(S.char.cheat ? 'Edit Cheat' : 'Add Cheat / Secret Inheritance', [
          { key: 'name', label: 'Cheat name', value: c.name },
          { key: 'type', label: 'Type', value: c.type },
          { key: 'stage', label: 'Stage (' + (c.stages || CHEAT_DEFAULT_STAGES).join(' \u2192 ') + ')', value: c.stage },
          { key: 'stages', label: 'Growth stages in order (comma separated)', value: (c.stages || CHEAT_DEFAULT_STAGES).join(', ') },
          { key: 'description', label: 'What it does', value: c.description, multiline: true, rows: 3 },
          { key: 'limits', label: 'Limits, cost & weaknesses', value: c.limits, multiline: true, rows: 2 },
          { key: 'trigger', label: 'How it grows / unlock conditions', value: c.trigger, multiline: true, rows: 2 },
          { key: 'summary', label: 'Short version (always sent to the narrator; \u2728 Condense can draft it)', value: c.summary, multiline: true, rows: 3 },
          { key: 'full', label: 'Full details (any length: one line to several pages)', value: c.full, multiline: true, rows: 8 },
          { key: 'secretName', label: 'Secret inheritance', value: c.secretName },
          { key: 'secretSource', label: 'Source / origin', value: c.secretSource },
          { key: 'secretKnownBy', label: 'Who knows', value: c.secretKnownBy },
          { key: 'secretRisk', label: 'If exposed', value: c.secretRisk, multiline: true, rows: 2 }
        ]);
        if (!res) return;
        S.char.cheat = normalizeCheat({ ...res, enabled: true });
        await this.save();
        this.paint();
        notify(S.char.cheat ? 'Cheat saved' : 'Nothing to save');
      },

      // AI drafts the short always-sent version from the whole cheat (long fields and full details); stored in cheat.summary and editable
      async condenseCheat() {
        const c = this.state?.char?.cheat; if (!c) return;
        if (!this.getEffectiveModel('narration') || !(this.cfg.key || '').trim()) { notify('Set up an AI model first (\ud83e\udd16)'); return; }
        notify('Condensing cheat...');
        const src = [`Name: ${c.name}`, `Type: ${c.type}`, `Effect: ${c.description}`, `Limits: ${c.limits}`, `Growth: ${c.trigger}`, c.secretName ? `Secret: ${c.secretName} (${c.secretSource}); known by: ${c.secretKnownBy}; if exposed: ${c.secretRisk}` : '', c.full ? `Full details:\n${c.full}` : ''].filter(Boolean).join('\n');
        const res = await this.callTextModel('memory', 'You condense an RPG protagonist cheat ability for a narrator prompt. Output ONLY a faithful summary of at most 150 words that keeps every rule, limit, cost, growth condition and secret that matters. No preface.', [{ role: 'user', content: src.slice(0, 120000) }], 600, null, { disableThinking: true });
        const text = String(res?.text || '').trim();
        if (!text) throw new Error('The AI returned nothing to use as a summary.');
        const live = this.state.char?.cheat; if (!live) return;
        live.summary = text.slice(0, 6000);
        await this.save(); this.paint(); notify('Short version saved');
      },

      // removes the cheat after confirmation
      async removeCheat() {
        if (!(await uiConfirm('Remove this cheat from the protagonist?'))) return;
        this.state.char.cheat = null;
        await this.save();
        this.paint();
      }
    });
