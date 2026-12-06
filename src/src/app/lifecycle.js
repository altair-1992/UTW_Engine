// app methods: init (startup), save, applyAppearance.
// ------------------------------------------------------------
    // Startup, save, and appearance.
    // Attached to `app` so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // STARTUP: loads cfg/state/turns from storage, applies theme, first paint
      async init() {
        const savedCfg = await get('kv', 'cfg');
        if (savedCfg?.v) Object.assign(this.cfg, savedCfg.v);
        if (!this.cfg.thinkingLevel) {
          this.cfg.thinkingLevel = this.cfg.thinkingEnabled ? 'medium' : 'off';
        }
        this.cfg.thinkingEnabled = this.cfg.thinkingLevel !== 'off';
        this.cfg.systemPrompts = normalizeSystemPrompts(this.cfg.systemPrompts);
        const savedProf = await get('kv', 'profile');
        if (savedProf?.v) Object.assign(this.profile, savedProf.v);
        const savedState = await get('kv', 'state');
        if (savedState?.v) this.state = normalizeState(savedState.v);
        const savedUndo = await get('kv', 'undo');
        if (Array.isArray(savedUndo?.v)) this.undoStack = savedUndo.v;
        this.applyAppearance();
        this.paint();
      },

      // writes state, cfg and profile to storage; call after any state change
      async save() {
        sanitizeCampaignState(this.state);
        const records = [
          { k: 'state', v: clone(this.state) },
          { k: 'cfg', v: clone(this.cfg) },
          { k: 'profile', v: clone(this.profile) }
        ];
        // IndexedDB commits all three primary campaign records in one transaction.
        // The individual LocalStorage mirrors remain for backward compatibility.
        await putMany('kv', records);
      },

      // applies theme, text style and font settings to the page
      applyAppearance() {
        const root = document.documentElement;
        root.setAttribute('data-theme', this.cfg.themeMode || 'dark');
        if (this.cfg.genreThemeSync !== false) {
          root.setAttribute('data-genre', getWorld(this.state)?.id || 'blank');
        } else {
          root.removeAttribute('data-genre');
        }
        if ((this.cfg.accentColor || '').trim()) {
          root.style.setProperty('--ac', this.cfg.accentColor.trim());
        } else {
          root.style.removeProperty('--ac');
        }
        const fontMap = {
          sans: 'Inter, system-ui, -apple-system, sans-serif',
          serif: 'Georgia, "Times New Roman", serif',
          mono: 'ui-monospace, SFMono-Regular, Menlo, monospace'
        };
        document.body.style.fontFamily = fontMap[this.cfg.fontFamily] || fontMap.sans;
        document.body.style.fontSize = `${cl(Number(this.cfg.fontSize) || 15, 12, 22)}px`;
        document.body.style.lineHeight = String(cl(Number(this.cfg.lineHeight) || 1.55, 1.2, 2.1));
        root.setAttribute('data-tstyle', this.cfg.textStyle || 'classic');
        root.setAttribute('data-chat', this.cfg.chatStyle || 'classic');      // chat display style
        root.setAttribute('data-sysstyle', this.cfg.sysStyle || 'window');    // system message style
      },
    });
