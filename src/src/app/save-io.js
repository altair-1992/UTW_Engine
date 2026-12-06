// app methods: export/import of full campaign saves.
// ------------------------------------------------------------
    // Campaign export / import.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // downloads the save; the API key is blanked
      async exportJSON() {
        sanitizeCampaignState(this.state);
        const turns = (await all('turns')).sort((a, b) => a.id - b.id);
        const ents = await all('ents');
        const codex = await all('codex');
        const payload = {
          version: '2.8',
          dataSchema: 'uwe-campaign-2.8',
          exportedAt: new Date().toISOString(),
          state: this.state,
          cfg: { ...this.cfg, key: '' },
          profile: this.profile,
          turns,
          ents,
          codex
        };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
        const a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = `uwe-save-${(this.state.char?.name || 'world').toLowerCase().replace(/[^a-z0-9]+/g, '-')}.json`;
        a.click();
        URL.revokeObjectURL(a.href);
        notify('Save exported');
      },

      // replaces everything with a save file
      async importJSON(file) {
        if (!file) return;
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data || typeof data !== 'object' || !data.state) {
          throw new Error('Invalid save file');
        }
        for (const t of await all('turns')) await del('turns', t.id);
        for (const e of await all('ents')) await del('ents', e.id);
        for (const e of await all('codex')) await del('codex', e.id);
        this.state = normalizeState(data.state);
        if (data.cfg) {
          const keepKey = this.cfg.key;
          Object.assign(this.cfg, data.cfg);
          if (!this.cfg.key) this.cfg.key = keepKey;
          this.cfg.systemPrompts = normalizeSystemPrompts(this.cfg.systemPrompts);
        }
        if (data.profile) Object.assign(this.profile, data.profile);
        for (const t of data.turns || []) await put('turns', t);
        for (const e of data.ents || []) await put('ents', e);
        for (const record of data.codex || []) if (record?.id) await put('codex', record);
        this.applyAppearance();
        await this.save();
        this.paint();
        notify('Save imported');
      },
    });
