// AI provider layer attached to `app` via Object.assign. All model traffic goes through callTextModel.
// DEBUG: Settings -> Fetch Models first; 401 = key, CORS error = endpoint blocks browsers.
// ------------------------------------------------------------
    // AI provider layer: model lookup, connection test, and text generation.
    // Attached to `app` here so it lives in its own file; methods still run with `this` = app.
    Object.assign(app, {
      // model name for a role (narration/recap/memory), falling back to the main model
      getEffectiveModel(role = 'narration') {
        const base = (this.cfg.model || '').trim();
        if (role === 'recap') return (this.cfg.recapModel || '').trim() || base;
        if (role === 'memory') return (this.cfg.memoryModel || '').trim() || base;
        return (this.cfg.narrationModel || '').trim() || base;
      },

      // loads the model list from the provider
      async fetchAvailableModels(provOverride, urlOverride, keyOverride) {
        const prov = provOverride || this.cfg.prov || 'openai';
        const key = (keyOverride ?? this.cfg.key ?? '').trim();
        const url = (urlOverride ?? this.cfg.url ?? '').trim();

        if (prov === 'gemini') {
          const base = (url || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/$/, '');
          const res = await fetch(`${base}/models?key=${encodeURIComponent(key)}`);
          const data = await readJson(res);
          if (!res.ok) throw new Error(data.error?.message || `Gemini HTTP ${res.status}`);
          const models = (data.models || [])
            .map(m => String(m.name || '').replace(/^models\//, ''))
            .filter(Boolean);
          return [...new Set(models)].sort();
        } else if (prov === 'anthropic') {
          const base = (url || 'https://api.anthropic.com/v1').replace(/\/$/, '');
          try {
            const res = await fetch(`${base}/models`, {
              headers: {
                'x-api-key': key,
                'anthropic-version': '2023-06-01',
                'anthropic-dangerous-direct-browser-access': 'true'
              }
            });
            const data = await readJson(res);
            if (res.ok && Array.isArray(data.data)) {
              return data.data.map(m => m.id).filter(Boolean).sort();
            }
          } catch (_) {}
          return [
            'claude-sonnet-4-20250514',
            'claude-3-7-sonnet-20250219',
            'claude-3-5-sonnet-20241022',
            'claude-3-5-haiku-20241022',
            'claude-3-opus-20240229'
          ];
        } else {
          const base = (url || 'https://openrouter.ai/api/v1').replace(/\/$/, '');
          const headers = {};
          if (key) headers['Authorization'] = `Bearer ${key}`;
          const res = await fetch(`${base}/models`, { headers });
          const data = await readJson(res);
          if (!res.ok) throw new Error(data.error?.message || `API HTTP ${res.status}`);
          const list = Array.isArray(data.data) ? data.data : Array.isArray(data) ? data : [];
          return list.map(m => m.id || m.name).filter(Boolean).sort();
        }
      },

      // sends a tiny test request to check key/URL/model
      async testModelConnection(testOpts = {}) {
        const prov = testOpts.prov || this.cfg.prov || 'openai';
        const url = (testOpts.url ?? this.cfg.url ?? '').trim();
        const key = (testOpts.key ?? this.cfg.key ?? '').trim();
        const model = (testOpts.model || this.getEffectiveModel('narration') || '').trim();
        if (!model) throw new Error('Enter or select a Model ID first.');

        const t0 = performance.now();
        const origCfg = { ...this.cfg };
        Object.assign(this.cfg, { prov, url, key, model, narrationModel: model });
        try {
          const res = await this.callTextModel(
            'narration',
            'You are a connection test probe. Reply briefly.',
            [{ role: 'user', content: 'Say "Connection verified." and nothing else.' }],
            64,
            null,
            { disableThinking: true }
          );
          const ms = Math.round(performance.now() - t0);
          return { ok: true, ms, text: res.text || '(Empty response)', thinking: res.thinking || '' };
        } finally {
          Object.assign(this.cfg, origCfg);
        }
      },

      // ONE entry point for all providers (openai-compatible, anthropic, gemini); returns {text, thinking}. DEBUG: 401/CORS/format errors surface here
      async callTextModel(role, sysPrompt, msgs, maxTokensOverride = null, onDelta = null, callOpts = {}) {
        const prov = this.cfg.prov || 'openai';
        const key = (this.cfg.key || '').trim();
        const model = this.getEffectiveModel(role);
        if (!model) return null;

        const maxTok = cl(
          Math.round(Number(maxTokensOverride ?? (role === 'recap' ? this.cfg.recapMaxTokens : this.cfg.maxTokens)) || 2200),
          64,
          96000
        );
        const temp = cl(num(this.cfg.temperature, 0.8), 0, 2);
        const topP = cl(num(this.cfg.topP, 1.0), 0, 1);
        const topK = Math.max(0, Math.round(Number(this.cfg.topK) || 0));
        const repPen = cl(num(this.cfg.repetitionPenalty, 1.0), 0.1, 2.5);
        const freqPen = cl(num(this.cfg.frequencyPenalty, 0), -2, 2);
        const presPen = cl(num(this.cfg.presencePenalty, 0), -2, 2);
        const rawLevel = String(this.cfg.thinkingLevel || (this.cfg.thinkingEnabled ? 'medium' : 'off')).toLowerCase();
        const thinkLevel = ['off', 'low', 'medium', 'high'].includes(rawLevel) ? rawLevel : 'off';
        const useThinking = !callOpts.disableThinking && thinkLevel !== 'off' && role === 'narration';
        const levelBudgetMap = { low: 1024, medium: 4096, high: 12288 };
        const thinkBudget = cl(Math.round(levelBudgetMap[thinkLevel] || Number(this.cfg.thinkingBudget) || 2048), 256, 32768);
        const wantStream = Boolean(this.cfg.streaming && typeof onDelta === 'function');

        if (prov === 'gemini') {
          const base = (this.cfg.url || 'https://generativelanguage.googleapis.com/v1beta').replace(/\/$/, '');
          const cleanModel = model.replace(/^models\//, '');
          const url = `${base}/models/${encodeURIComponent(cleanModel)}:generateContent?key=${encodeURIComponent(key)}`;
          const genCfg = {
            temperature: temp,
            topP: topP,
            maxOutputTokens: maxTok
          };
          if (topK > 0) genCfg.topK = topK;
          if (useThinking) {
            genCfg.thinkingConfig = { thinkingBudget: thinkBudget, includeThoughts: true };
          }
          const body = {
            systemInstruction: { parts: [{ text: sysPrompt }] },
            contents: msgs.map(m => ({
              role: m.role === 'assistant' ? 'model' : 'user',
              parts: [{ text: m.content }]
            })),
            generationConfig: genCfg
          };
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
          });
          const data = await readJson(res);
          if (!res.ok) throw new Error(data.error?.message || `Gemini HTTP ${res.status}`);
          const parts = data.candidates?.[0]?.content?.parts || [];
          const thinkingText = parts.filter(p => p.thought).map(p => p.text).join('\n');
          const outText = parts.filter(p => !p.thought).map(p => p.text).join('') || '';
          if (wantStream && (outText || thinkingText)) onDelta(outText, thinkingText);
          return { text: outText, thinking: thinkingText };
        } else if (prov === 'anthropic') {
          const base = (this.cfg.url || 'https://api.anthropic.com/v1').replace(/\/$/, '');
          const body = {
            model,
            max_tokens: useThinking ? Math.max(maxTok, thinkBudget + 512) : maxTok,
            system: sysPrompt,
            messages: msgs.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: m.content })),
            stream: wantStream
          };
          if (useThinking) {
            body.thinking = { type: 'enabled', budget_tokens: thinkBudget };
          } else {
            body.temperature = cl(temp, 0, 1);
            if (topP < 1) body.top_p = topP;
            if (topK > 0) body.top_k = topK;
          }
          const res = await fetch(`${base}/messages`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              'x-api-key': key,
              'anthropic-version': '2023-06-01',
              'anthropic-dangerous-direct-browser-access': 'true'
            },
            body: JSON.stringify(body)
          });
          if (!res.ok) {
            const errData = await readJson(res);
            throw new Error(errData.error?.message || `Anthropic HTTP ${res.status}`);
          }
          const data = wantStream ? await readStreamed(res, 'anthropic', onDelta) : await readJson(res);
          const blocks = Array.isArray(data.content) ? data.content : [];
          const thinkingText = blocks.filter(b => b.type === 'thinking').map(b => b.thinking || b.text || '').join('\n');
          const outText = blocks.filter(b => b.type === 'text' || !b.type).map(b => b.text || '').join('');
          return { text: outText, thinking: thinkingText };
        } else {
          const base = (this.cfg.url || 'https://openrouter.ai/api/v1').replace(/\/$/, '');
          const headers = { 'Content-Type': 'application/json' };
          if (key) headers['Authorization'] = `Bearer ${key}`;
          const payload = {
            model,
            temperature: temp,
            top_p: topP,
            max_tokens: maxTok,
            stream: wantStream,
            messages: [{ role: 'system', content: sysPrompt }, ...msgs]
          };
          if (topK > 0) payload.top_k = topK;
          if (repPen !== 1.0) payload.repetition_penalty = repPen;
          if (freqPen !== 0) payload.frequency_penalty = freqPen;
          if (presPen !== 0) payload.presence_penalty = presPen;
          if (useThinking) {
            payload.reasoning = { effort: thinkLevel, max_tokens: thinkBudget };
            payload.reasoning_effort = thinkLevel;
          }
          const res = await fetch(`${base}/chat/completions`, {
            method: 'POST',
            headers,
            body: JSON.stringify(payload)
          });
          if (!res.ok) {
            const errData = await readJson(res);
            throw new Error(errData.error?.message || `API HTTP ${res.status}`);
          }
          const data = wantStream ? await readStreamed(res, 'openai', onDelta) : await readJson(res);
          const msgObj = data.choices?.[0]?.message || {};
          let outText = msgObj.content || '';
          let thinkingText = msgObj.reasoning_content || msgObj.reasoning || '';
          const thinkTagMatch = outText.match(/<think>([\s\S]*?)<\/think>/i);
          if (thinkTagMatch) {
            thinkingText = [thinkingText, thinkTagMatch[1].trim()].filter(Boolean).join('\n');
            outText = outText.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
          }
          return { text: outText, thinking: thinkingText };
        }
      },
    });
