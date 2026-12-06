// Core app file: wizard, render helpers and the `app` object's state fields. Methods live in src/app/*.js and src/ai/providers.js.
// DEBUG: in the browser console, `app.state` (campaign), `app.cfg` (settings), `await app.callTextModel(...)` all work. Errors show in the red overlay.
// ------------------------------------------------------------
    //@include core/util.js

    //@include core/storage.js

    //@include data/creation-options.js

    //@include data/preset-creation-schema.js
    //@include data/cheat-library.js

    //@include data/presets.js

    // starting bodies/aptitudes/techniques/professions offered for a preset
    function getPresetCreationPool(preset) {
      const id = preset?.id || 'blank';
      const extra = PRESET_CREATION_EXTRAS[id] || PRESET_CREATION_EXTRAS.blank;
      const traitA = (preset?.traits?.optionsA || []).map(o => o.name);
      const traitB = (preset?.traits?.optionsB || []).map(o => o.name);
      return {
        namingConvention: extra.namingConvention || 'English',
        sampleNames: extra.sampleNames || ['Alex Mercer', 'Aria Thorne'],
        bodies: [...new Set([...(extra.bodies || []), ...STARTING_BODY_OPTIONS])],
        aptitudes: [...new Set([...traitA, ...(extra.aptitudes || []), ...STARTING_APTITUDE_OPTIONS])],
        techniques: [...new Set([...(extra.techniques || []), ...STARTING_TECHNIQUE_OPTIONS])],
        professions: [...new Set([...(extra.professions || []), ...STARTING_PROFESSION_OPTIONS])],
        traitsA: traitA.length ? traitA : STARTING_APTITUDE_OPTIONS,
        traitsB: traitB.length ? [...new Set([...traitB, ...(extra.bodies || [])])] : STARTING_BODY_OPTIONS,
        regions: extra.regions || ['Borderland Frontier', 'Central Hub', 'Outer Wilds'],
        places: extra.places || ['Starting Outpost', 'Central Square', 'Ancient Ruin']
      };
    }

    // default editable system-prompt blocks
    function createDefaultSystemPrompts() {
      return [
        {
          id: 'sp_agency',
          title: 'Player Agency & Consequence',
          enabled: true,
          role: 'system',
          position: 'first',
          text: 'Never speak or decide actions for the player character. Let every choice carry realistic world and relationship consequences.'
        },
        {
          id: 'sp_sensory',
          title: 'Atmospheric & Character Voice',
          enabled: true,
          role: 'system',
          position: 'first',
          text: 'Ground scenes in vivid sensory details, distinct character speech rhythms, and clear emotional subtext.'
        },
        {
          id: 'sp_pacing',
          title: 'Scene Momentum & Hooks',
          enabled: false,
          role: 'user',
          position: 'last',
          text: 'End scenes with concrete developments, immediate choices, or active hooks without deciding the player’s own actions.'
        }
      ];
    }

    // cleans a saved prompt list (ids, roles, positions)
    function normalizeSystemPrompts(list) {
      if (!Array.isArray(list) || !list.length) return createDefaultSystemPrompts();
      return list.map((item, idx) => {
        const role = item?.role === 'user' ? 'user' : 'system';
        const pos = ['first', 'in_chat', 'last'].includes(item?.position) ? item.position : 'first';
        return {
          id: item?.id || `sp_${idx + 1}`,
          title: String(item?.title || `Prompt Block ${idx + 1}`).trim() || `Prompt Block ${idx + 1}`,
          enabled: item?.enabled !== false,
          role,
          position: pos,
          collapsed: item?.collapsed === true,
          text: String(item?.text || '')
        };
      });
    }

    // active world definition for a state (custom config or PRESETS entry); used everywhere
    function getWorld(S) {
      if (S && S.worldConfig && typeof S.worldConfig === 'object') {
        return S.worldConfig;
      }
      return PRESETS.blank;
    }

    //@include data/genre-ui-dictionary.js

    // genre-specific UI wording from GENRE_UI_DICTIONARY
    function getUIStrings(S) {
      const id = getWorld(S)?.id || 'blank';
      return GENRE_UI_DICTIONARY[id] || GENRE_UI_DICTIONARY.generic;
    }

    //@include engine/world-sim.js

    //@include engine/state.js

    //@include ui/dialogs.js
    //@include ui/components.js
    //@include ui/story-text.js
    //@include ui/entity-links.js
    //@include ui/scroll-buttons.js
    //@include ui/atlas-map.js

    //@include engine/mechanics.js
    //@include engine/narration-support.js

    // makes sure the wizard draft has every field
    function ensureSetupDraft(S) {
      const preset = getWorld(S);
      if (!S._setupDraft || S._setupDraft.presetId !== preset.id) {
        const pool = getPresetCreationPool(preset);
        const optsA = preset.traits?.optionsA || [];
        const optsB = preset.traits?.optionsB || [];
        const ranks = preset.factionRanks || ['Outsider', 'Initiate', 'Member', 'Senior', 'Elder', 'Leader'];
        const origins = preset.origins || [{ name: 'Wanderer' }];
        const schema = getCreationSchema(preset);
        const extrasDefaults = {};
        for (const f of schema.extras || []) extrasDefaults[f.id] = f.def ?? '';
        S._setupDraft = {
          presetId: preset.id,
          worldName: preset.name || '',
          presetLabel: preset.presetLabel || preset.genre || '',
          namingConvention: pool.namingConvention || 'English',
          aiOutline: '',
          aiTone: 'Epic & Atmospheric',
          aiComplexity: 'Rich Factions, Bonds & Atlas',
          name: '',
          age: 18,
          gender: 'Unspecified',
          appearance: '',
          body: pool.bodies[0] || STARTING_BODY_OPTIONS[0],
          aptitude: pool.aptitudes[0] || STARTING_APTITUDE_OPTIONS[0],
          profession: pool.professions[0] || STARTING_PROFESSION_OPTIONS[0],
          archetype: (schema.archetypes || PERSONALITY_ARCHETYPES)[0],
          temperament: (schema.temperaments || [])[0] || 'Measured & Observant',
          ambition: (schema.ambitions || [])[0] || 'Carve an unshakable place in the world',
          extras: extrasDefaults,
          cheat: emptyCheat(),
          coreValues: 'Autonomy, earned leverage, and clear-eyed survival',
          flawOrCode: 'Slow to trust without proof',
          traitA: optsA[0]?.name || pool.traitsA[0] || '',
          traitB: optsB[0]?.name || pool.traitsB[0] || '',
          originName: origins[0]?.name || 'Wanderer',
          originIdx: 0,
          factionName: '',
          factionRank: ranks[0] || 'Initiate',
          factionStance: 'Rising Member',
          region: pool.regions[0] || '',
          place: pool.places[0] || '',
          realmDanger: 'Moderate',
          houseName: '',
          houseRank: 'Founding Line',
          startingSpouse: '',
          startingBondName: '',
          startingBondRole: 'ally',
          startingItem: '',
          startingTechnique: pool.techniques[0] || STARTING_TECHNIQUE_OPTIONS[0],
          startingAsset: '',
          openingNotes: '',
          pacing: 'Balanced',
          difficulty: 'Standard',
          worldRules: preset.defaultRules || '',
          startYear: preset.calendar?.startYear ?? 1000,
          startingStageIdx: null,
          startingTension: 10,
          resourceMult: 1.0,
          xpMult: 1.0,
          autoAtlasRoutes: true,
          autoBondSync: true,
          showOptionsPanel: true
        };
      }
      if (S._keepDraft) { Object.assign(S._setupDraft, S._keepDraft); S._keepDraft = null; } return S._setupDraft;
    }

    // extracts JSON from an AI-built world reply
    function parseWorldBlueprintJSON(raw) {
      const text = String(raw || '').trim();
      const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
      const candidate = fenced ? fenced[1].trim() : text;
      const start = candidate.indexOf('{');
      const end = candidate.lastIndexOf('}');
      if (start < 0 || end <= start) throw new Error('The model did not return a JSON world blueprint.');
      return JSON.parse(candidate.slice(start, end + 1));
    }

    // safe id from text
    function safeWorldId(value, fallback) {
      const id = String(value || '').normalize('NFKD').toLowerCase()
        .replace(/[^\p{L}\p{N}]+/gu, '_').replace(/^_+|_+$/g, '').slice(0, 48);
      return id || fallback;
    }

    // merges an AI world blueprint onto a base preset
    function applyGeneratedWorldBlueprint(basePreset, rawBlueprint) {
      const data = rawBlueprint && typeof rawBlueprint === 'object' ? rawBlueprint : {};
      const out = clone(basePreset);
      const textField = (key, max, fallback) => {
        const value = typeof data[key] === 'string' ? data[key].trim().slice(0, max) : '';
        return value || fallback;
      };
      out.id = basePreset.id || 'custom';
      out.name = textField('name', 100, out.name || 'Custom World');
      out.genre = textField('genre', 100, out.genre || 'Custom Narrative RPG');
      out.description = textField('description', 1200, out.description || 'A custom-generated world.');
      out.defaultRules = textField('defaultRules', 8000, out.defaultRules || 'Maintain consistent world rules and consequences.');
      out.narrationDirective = textField('narrationDirective', 3000, out.narrationDirective || 'Maintain coherent cause and effect, vivid scenes, and distinct character voices.');

      if (data.calendar && typeof data.calendar === 'object') {
        const cal = data.calendar;
        out.calendar = {
          ...(out.calendar || {}),
          minutesPerDay: cl(Math.round(Number(cal.minutesPerDay) || out.calendar?.minutesPerDay || 1440), 60, 100000),
          daysPerYear: cl(Math.round(Number(cal.daysPerYear) || out.calendar?.daysPerYear || 365), 1, 10000),
          startYear: cl(Math.round(Number(cal.startYear) || out.calendar?.startYear || 1000), -1000000, 1000000)
        };
      }

      if (data.progression && typeof data.progression === 'object') {
        const p = data.progression;
        const stageInput = Array.isArray(p.stages) ? p.stages : [];
        const seen = new Set();
        const stages = stageInput.slice(0, 40).map((stage, index) => {
          const name = String(typeof stage === 'string' ? stage : stage?.name || '').trim().slice(0, 80);
          if (!name) return null;
          let id = safeWorldId(typeof stage === 'object' ? stage.id : name, `stage_${index + 1}`);
          if (seen.has(id)) id = `${id}_${index + 1}`;
          seen.add(id);
          return { ...(typeof stage === 'object' ? stage : {}), id, name };
        }).filter(Boolean);
        if (stages.length) {
          out.progression = {
            ...(out.progression || {}),
            name: textField('progressionName', 60, String(p.name || out.progression?.name || 'Tier')),
            baseNeed: cl(Math.round(Number(p.baseNeed) || out.progression?.baseNeed || 100), 1, 100000000),
            stages
          };
        }
      }

      const normalizeDefs = (list, type) => {
        if (!Array.isArray(list)) return null;
        const seen = new Set();
        return list.slice(0, 16).map((item, index) => {
          if (!item || typeof item !== 'object') return null;
          const name = String(item.name || '').trim().slice(0, 60);
          if (!name) return null;
          let id = safeWorldId(item.id || name, `${type}_${index + 1}`);
          if (seen.has(id)) id = `${id}_${index + 1}`;
          seen.add(id);
          const base = type === 'attribute' ? cl(Math.round(Number(item.base ?? 10) || 0), 0, 1000000)
            : cl(Math.round(Number(item.start ?? 0) || 0), 0, 1000000000);
          return type === 'attribute' ? { id, name, base } : { id, name, start: base };
        }).filter(Boolean);
      };
      const attrs = normalizeDefs(data.attributes, 'attribute');
      const resources = normalizeDefs(data.resources, 'resource');
      if (attrs?.length) out.attributes = attrs;
      if (resources?.length) out.resources = resources;

      if (Array.isArray(data.factionRanks)) {
        const ranks = [...new Set(data.factionRanks.map(x => String(x || '').trim().slice(0, 60)).filter(Boolean))].slice(0, 20);
        if (ranks.length) out.factionRanks = ranks;
      }
      if (Array.isArray(data.origins)) {
        const origins = data.origins.slice(0, 30).map((o, i) => {
          if (!o || typeof o !== 'object' || !String(o.name || '').trim()) return null;
          const origin = { name: String(o.name).trim().slice(0, 80), stage: cl(Math.round(Number(o.stage) || 0), 0, Math.max(0, (out.progression?.stages?.length || 1) - 1)), resources: {} };
          if (o.resources && typeof o.resources === 'object') {
            for (const r of out.resources || []) {
              const v = Number(o.resources[r.id]);
              if (Number.isFinite(v)) origin.resources[r.id] = cl(Math.round(v), 0, 1000000000);
            }
          }
          return origin;
        }).filter(Boolean);
        if (origins.length) out.origins = origins;
      }
      return out;
    }

    // asks the AI to build a world from the outline
    async function generateWorldFromAIOutline(draft) {
      const basePreset = clone(getWorld(app.state));
      const outline = String(draft.aiOutline || '').trim();
      if (!outline) throw new Error('Enter a world or campaign outline first.');
      if (!app.getEffectiveModel('narration')) throw new Error('Configure an AI provider and narration model in Settings before using AI world generation.');

      const system = [
        'You are a worldbuilding engine. Convert the user premise into a coherent, playable RPG world blueprint.',
        'Return ONLY valid JSON. Do not use markdown fences or add commentary.',
        'Use this exact top-level schema: {"name":"","genre":"","description":"","defaultRules":"","narrationDirective":"","calendar":{"minutesPerDay":1440,"daysPerYear":365,"startYear":1000},"progression":{"name":"","baseNeed":100,"stages":[{"id":"","name":""}]},"attributes":[{"id":"","name":"","base":10}],"resources":[{"id":"","name":"","start":0}],"factionRanks":[""],"origins":[{"name":"","stage":0,"resources":{}}]}.',
        'Create a complete, internally consistent setting matching the premise, tone, and requested depth. Do not copy the template setting unless the premise asks for it.',
        'Keep attributes and resources distinct and useful. Resource IDs must match the resource IDs used in origin resource maps. Origin stage values must be valid progression stage indexes.',
        'Use 4–12 progression stages, 3–10 attributes, 2–10 resources, 3–10 faction ranks, and 3–12 origins. Keep all names concise and IDs stable lowercase snake_case.'
      ].join('\n');
      const user = `USER WORLD PREMISE:\n${outline}\n\nTone: ${draft.aiTone || 'Epic & Atmospheric'}\nWorld depth: ${draft.aiComplexity || 'Rich Factions, Bonds & Atlas'}\n\nBASE TEMPLATE (structure reference only):\n${JSON.stringify({ name: basePreset.name, genre: basePreset.genre, calendar: basePreset.calendar, progression: basePreset.progression, attributes: basePreset.attributes, resources: basePreset.resources, factionRanks: basePreset.factionRanks, origins: basePreset.origins })}`;
      const result = await app.callTextModel('narration', system, [{ role: 'user', content: user }], 4200, null, { disableThinking: true });
      if (!result?.text) throw new Error('The AI returned an empty world blueprint.');
      const blueprint = parseWorldBlueprintJSON(result.text);
      const hasWorldContent = Boolean(
        (typeof blueprint.name === 'string' && blueprint.name.trim()) ||
        (typeof blueprint.description === 'string' && blueprint.description.trim()) ||
        (typeof blueprint.defaultRules === 'string' && blueprint.defaultRules.trim()) ||
        (Array.isArray(blueprint.progression?.stages) && blueprint.progression.stages.length)
      );
      if (!hasWorldContent) throw new Error('The AI response did not contain a usable world blueprint. Try again or simplify the outline.');
      const generated = applyGeneratedWorldBlueprint(basePreset, blueprint);
      draft.worldName = generated.name;
      draft.presetLabel = generated.genre;
      draft.worldRules = generated.defaultRules;
      if (!draft.region?.trim()) draft.region = 'Starting Region';
      if (!draft.place?.trim()) draft.place = draft.region;
      return generated;
    }

    // row of tappable option chips
    function makeOptionChips(options, getCurrentVal, setVal, onPicked) {
      return h('div', {
        style: 'display:flex;flex-wrap:wrap;gap:6px;margin:-4px 0 10px'
      }, ...options.map(opt => {
        const label = typeof opt === 'string' ? opt : opt.name;
        const active = (getCurrentVal() || '').toLowerCase() === label.toLowerCase();
        return h('button', {
          type: 'button',
          class: 'btn sm ' + (active ? '' : 'g'),
          style: 'min-height:28px;padding:3px 9px;font-size:11.5px',
          onclick: (ev) => { setVal(label); for (const b of ev.currentTarget.parentNode.children) b.classList.toggle('g', b.textContent.toLowerCase() !== label.toLowerCase());
            if (onPicked) onPicked(label);
          }
        }, label);
      }));
    }

    // text box + picker combo control
    function makeDropdownWithTextInput(options, getCurrentVal, setVal, placeholder = 'Pick or type custom...', icon = '▾') {
      const labels = (options || [])
        .map(opt => typeof opt === 'string' ? opt : opt?.name)
        .filter(Boolean);
      const PICK_TOKEN = '__PICK__';

      const textIn = h('input', {
        value: getCurrentVal() || '',
        placeholder
      });

      const selectEl = h('select', {
        title: 'Choose an option to fill the textbox',
        'aria-label': 'Choose option'
      },
        h('option', { value: PICK_TOKEN }, icon),
        ...labels.map(lbl => h('option', { value: lbl }, lbl))
      );

      const boxWrap = h('div', { class: 'combo-box' }, textIn, selectEl);

      const syncFromValue = () => {
        selectEl.value = PICK_TOKEN;
      };

      syncFromValue();

      selectEl.onchange = () => {
        if (selectEl.value !== PICK_TOKEN) {
          textIn.value = selectEl.value;
          setVal(selectEl.value); selectEl.value = PICK_TOKEN; textIn.focus();
        } else {
          textIn.focus();
          setVal(textIn.value);
        }
      };

      textIn.oninput = () => {
        setVal(textIn.value);
        syncFromValue();
      };

      return {
        element: boxWrap,
        input: textIn,
        select: selectEl,
        setValue: (val) => {
          textIn.value = String(val || '');
          setVal(textIn.value);
          syncFromValue();
        }
      };
    }

    // UNIVERSAL settings card: identical for every preset (world name, naming, pacing, difficulty, calendar, multipliers, toggles)
    function renderUniversalSettingsCard(draft, preset, presetSel, withRules = false, flat = false) {
      const stages = preset.progression?.stages || [{ name: 'Initiate' }];
      const pool = getPresetCreationPool(preset);
      const wNameIn = h('input', { value: draft.worldName ?? preset.name ?? '', placeholder: 'Custom World Name...' });
      wNameIn.oninput = () => { draft.worldName = wNameIn.value; };
      const pNameIn = h('input', { value: draft.presetLabel ?? preset.presetLabel ?? preset.genre ?? '', placeholder: 'Custom Preset / Genre Label...' });
      pNameIn.oninput = () => { draft.presetLabel = pNameIn.value; };

      const namingOptions = ['Chinese', 'Korean', 'Japanese', 'English', 'Fantasy / Elven', 'Mixed / Custom'];
      const namingCombo = makeDropdownWithTextInput(
        namingOptions,
        () => draft.namingConvention || pool.namingConvention || 'English',
        (val) => { draft.namingConvention = val; },
        'Naming style (Chinese, Korean, Japanese, English...)'
      );

      const paceOptions = ['Brisk & Action-Driven', 'Balanced', 'Slow-Burn & Intrigue', 'High-Stakes Survival'];
      const paceCombo = makeDropdownWithTextInput(
        paceOptions,
        () => draft.pacing || 'Balanced',
        (val) => { draft.pacing = val; },
        'Custom pacing...'
      );

      const diffOptions = ['Story / Narrative', 'Standard', 'Hardcore / High Risk'];
      const diffCombo = makeDropdownWithTextInput(
        diffOptions,
        () => draft.difficulty || 'Standard',
        (val) => { draft.difficulty = val; },
        'Custom challenge mode...'
      );

      const startYearIn = h('input', {
        type: 'number',
        value: String(draft.startYear ?? preset.calendar?.startYear ?? 1000)
      });
      startYearIn.oninput = () => { draft.startYear = Number(startYearIn.value) || 1000; };

      const stageSel = h('select', {},
        ...stages.map((st, idx) => h('option', { value: String(idx) }, `${idx + 1}. ${st.name}`))
      );
      stageSel.value = String(cl(Number(draft.startingStageIdx) || 0, 0, stages.length - 1));
      stageSel.onchange = () => { draft.startingStageIdx = Number(stageSel.value) || 0; };

      const tensionIn = h('input', {
        type: 'number',
        min: '0',
        max: '100',
        value: String(draft.startingTension ?? 10)
      });
      tensionIn.oninput = () => { draft.startingTension = cl(Number(tensionIn.value) || 0, 0, 100); };

      const resMultIn = h('input', {
        type: 'number',
        step: '0.1',
        min: '0.2',
        max: '5',
        value: String(draft.resourceMult ?? 1.0)
      });
      resMultIn.oninput = () => { draft.resourceMult = cl(Number(resMultIn.value) || 1.0, 0.2, 5); };

      const xpMultIn = h('input', {
        type: 'number',
        step: '0.1',
        min: '0.2',
        max: '5',
        value: String(draft.xpMult ?? 1.0)
      });
      xpMultIn.oninput = () => { draft.xpMult = cl(Number(xpMultIn.value) || 1.0, 0.2, 5); };

      const autoRouteChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
      autoRouteChk.checked = draft.autoAtlasRoutes !== false;
      autoRouteChk.onchange = () => { draft.autoAtlasRoutes = autoRouteChk.checked; };

      const autoBondChk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
      autoBondChk.checked = draft.autoBondSync !== false;
      autoBondChk.onchange = () => { draft.autoBondSync = autoBondChk.checked; };

      const rulesTa = h('textarea', {
        style: 'min-height:85px',
        placeholder: 'World rules, laws, and canon notes...'
      }, draft.worldRules);
      rulesTa.oninput = () => { draft.worldRules = rulesTa.value; };

      return h('div', { class: 'card elev', style: 'margin-bottom:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:2px' }, '\u2699 UNIVERSAL SETTINGS'),
        h('div', { class: 'm', style: 'margin-bottom:6px;font-size:11px' }, 'These apply to every world. Genre-specific details are in the subtabs that follow.'),
        h('p', { class: 'm', style: 'margin-bottom:8px' }, preset.description),
        h('label', {}, 'World Genre Preset'),
        presetSel,
        h('div', { class: 'row' },
          h('div', {}, h('label', {}, 'World Name'), wNameIn),
          h('div', {}, h('label', {}, 'Preset / Genre Label'), pNameIn),
          flat ? null : h('div', {}, h('label', {}, 'Naming Convention'), namingCombo.element)
        ),
                        h('div', { class: 'row' },
          h('div', {}, h('label', {}, 'Narrative Pacing'), paceCombo.element),
          h('div', {}, h('label', {}, 'Challenge & Consequence'), diffCombo.element)
        ),
        h('div', { class: 'row' },
          h('div', {}, h('label', {}, 'Starting Year'), startYearIn),
          h('div', {}, h('label', {}, `Starting ${preset.progression?.name || 'Stage'}`), stageSel),
          h('div', {}, h('label', {}, 'Initial Tension (0–100)'), tensionIn)
        ),
        h('div', { class: 'row' },
          h('div', {}, h('label', {}, 'Starting Resource Multiplier'), resMultIn),
          h('div', {}, h('label', {}, 'Progression Gain Multiplier'), xpMultIn)
        ),
        h('div', { class: 'row', style: 'margin-bottom:8px' },
          h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
            autoRouteChk,
            h('span', {}, 'Auto-link Atlas routes on travel')
          ),
          h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' },
            autoBondChk,
            h('span', {}, 'Auto-detect NPC bonds & spouses')
          )
        ),
        withRules ? h('label', {}, 'World Rules & Canon') : null,
        withRules ? rulesTa : null
      );
    }

    // renders the preset-specific extra fields of one wizard step (schema.extras entries whose step matches)
    function renderSchemaExtras(draft, preset, stepId) {
      const schema = getCreationSchema(preset);
      const list = (schema.extras || []).filter(x => x.step === stepId);
      if (!list.length) return null;
      draft.extras ||= {};
      return h('div', { class: 'card elev genre-card', style: 'margin-top:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, `${String(preset.genre || 'Genre').toUpperCase()} \u00b7 SPECIFIC FIELDS`),
        ...list.map(f => {
          if (f.type === 'select') {
            const combo = makeDropdownWithTextInput(f.options || [], () => draft.extras[f.id] ?? f.def ?? '', (v) => { draft.extras[f.id] = v; }, `Custom ${String(f.label).toLowerCase()}...`);
            return h('div', {}, h('label', {}, f.label), combo.element);
          }
          const inp = h('input', { value: draft.extras[f.id] ?? f.def ?? '', placeholder: f.placeholder || '' });
          inp.oninput = () => { draft.extras[f.id] = inp.value; };
          return h('div', {}, h('label', {}, f.label), inp);
        })
      );
    }

    // optional protagonist cheat / secret inheritance card (shared by Basic and the Identity subtab)
    function renderCheatCard(draft, preset) {
      const schema = getCreationSchema(preset);
      draft.cheat = { ...emptyCheat(), ...(draft.cheat || {}) };
      const c = draft.cheat;
      const body = h('div', { style: 'margin-top:8px' });
      const field = (key, label, ph, multi) => {
        const el = multi ? h('textarea', { style: 'min-height:64px', placeholder: ph }, c[key] || '') : h('input', { value: c[key] || '', placeholder: ph });
        el.oninput = () => { c[key] = el.value; };
        return h('div', {}, h('label', {}, label), el);
      };
      const draw = () => {
        body.innerHTML = '';
        if (!c.enabled) return;
        const typeCombo = makeDropdownWithTextInput(schema.cheatTypes || [], () => c.type, (v) => { c.type = v; }, 'Cheat type (pick or type your own)...');
        const stageCombo = makeDropdownWithTextInput(c.stages && c.stages.length ? c.stages : CHEAT_DEFAULT_STAGES, () => c.stage, (v) => { c.stage = v; }, 'Starting stage...');
        // 26 shared archetypes (systems, spirit in a ring, past life, bloodline, pocket space...): picking one sets type, stages and suggested limits
        const libSel = h('select', {}, h('option', { value: '' }, '\u2014 Browse cheat archetypes \u2014'),
          ...CHEAT_LIBRARY_CATEGORIES.map(cat => h('optgroup', { label: cat }, ...CHEAT_LIBRARY.filter(x => x.cat === cat).map(x => h('option', { value: x.id }, x.name)))));
        libSel.onchange = () => {
          const a = CHEAT_LIBRARY.find(x => x.id === libSel.value);
          if (!a) return;
          c.type = a.name; c.stages = a.stages.slice(); c.stage = a.stages[0];
          if (!String(c.limits || '').trim()) c.limits = a.limits;
          draw();
        };
        const stagesIn = h('input', { value: (c.stages || CHEAT_DEFAULT_STAGES).join(', '), placeholder: 'Dormant, Stirring, Awakened...' });
        stagesIn.onchange = () => { c.stages = cheatStageList(stagesIn.value); if (!c.stages.includes(c.stage)) c.stage = c.stages[0]; draw(); };
        body.append(
          h('div', {}, h('label', {}, 'Cheat Library (more variety)'), libSel),
          h('div', { class: 'row' }, h('div', {}, h('label', {}, 'Cheat Type'), typeCombo.element), h('div', {}, h('label', {}, 'Starting Stage'), stageCombo.element)),
          field('name', 'Cheat Name', 'e.g. The Hollow Ledger, Eye of Reckoning, Ancestor in the Ring...'),
          field('description', 'What It Does', 'Describe the ability, what it lets you do and how it shows up in play...', true),
          field('limits', 'Limits, Cost & Weaknesses', 'What it costs, what it cannot do, what makes it risky...', true),
          field('trigger', 'How It Grows / Unlock Conditions', 'How it levels up, what unlocks the next stage...', true),
          h('div', {}, h('label', {}, 'Growth Stages (in order, comma separated)'), stagesIn),
          (() => {   // Full details: any length (one line to several pages); the short fields above stay as the always-sent summary layer
            const fullIn = h('textarea', { style: 'min-height:140px', placeholder: 'Optional. Write anything: lore, rules, history, behaviour, secrets, who knows what... from a sentence to several pages. It is kept in full; the narrator reads it whenever the story touches your cheat.' }, c.full || '');
            const tok = h('div', { class: 'm', style: 'margin-top:4px;font-size:11px' }, '');
            const upd = () => {
              const core = Math.ceil(['description', 'limits', 'trigger', 'secretSource', 'secretRisk'].reduce((a, k) => a + String(c[k] || '').length, 0) / 4);
              tok.textContent = `Always sent: about ${Math.min(core, 800)} tokens${core > 800 ? ' (long fields are clipped to the limit)' : ''} \u00b7 Full details: about ${Math.ceil(String(c.full || '').length / 4)} tokens, sent in full only when relevant${Math.ceil(String(c.full || '').length / 4) > 12000 ? ' (over the 12,000-token limit: the end is clipped when sent; \u2728 Condense on the Status card helps)' : ''}.`;
            };
            fullIn.oninput = () => { c.full = fullIn.value; upd(); };
            body._upd = upd; upd();
            return h('div', {}, h('label', {}, 'Full Details (optional, any length)'), fullIn, tok);
          })(),
          h('div', { class: 'hdr-kicker', style: 'margin:10px 0 4px' }, 'SECRET INHERITANCE (OPTIONAL)'),
          field('secretName', 'Inheritance / Secret', 'e.g. Last heir of a destroyed dynasty, sealed bloodline...'),
          field('secretSource', 'Source / Origin', 'Who or what left it to you...'),
          h('div', { class: 'row' }, field('secretKnownBy', 'Who Knows', 'No one / a mentor / a rival...'), field('secretRisk', 'If Exposed', 'What happens if the world finds out...'))
        );
      };
      body.addEventListener('input', () => body._upd?.());
      const chk = h('input', { type: 'checkbox', style: 'width:auto;min-height:0;margin:0' });
      chk.checked = !!c.enabled;
      chk.onchange = () => { c.enabled = chk.checked; draw(); };
      draw();
      return h('div', { class: 'card elev cheat-card', style: 'margin-top:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:4px' }, '\ud83d\udddd CHEAT & SECRET INHERITANCE (OPTIONAL)'),
        h('p', { class: 'm', style: 'margin-bottom:8px;font-size:11px' }, schema.cheatHint || ''),
        h('label', { style: 'display:inline-flex;align-items:center;gap:6px;margin:0;color:var(--fg);cursor:pointer' }, chk, h('span', {}, 'Give the protagonist a cheat ability or secret inheritance')),
        body
      );
    }

    // Basic mode: universal settings plus the main genre-specific fields in one stack
    function renderConsolidatedCreationOptionsCard(draft, preset, presetSel, parts = false) {
      const pool = getPresetCreationPool(preset);
      const schema = getCreationSchema(preset);
      const L = schema.labels;
      const mk = (opts, key, fallback, ph) => makeDropdownWithTextInput(opts, () => draft[key] || fallback, (val) => { draft[key] = val; }, ph);
      const bodyCombo = mk(pool.bodies, 'body', pool.bodies[0], `Custom ${L.body.toLowerCase()}...`);
      const aptCombo = mk(pool.aptitudes, 'aptitude', pool.aptitudes[0], `Custom ${L.aptitude.toLowerCase()}...`);
      const techCombo = mk(pool.techniques, 'startingTechnique', pool.techniques[0], `Custom ${L.technique.toLowerCase()}...`);
      const profCombo = mk(pool.professions, 'profession', pool.professions[0], `Custom ${L.profession.toLowerCase()}...`);
      const persCombo = mk(schema.archetypes || PERSONALITY_ARCHETYPES, 'archetype', (schema.archetypes || PERSONALITY_ARCHETYPES)[0], 'Custom personality / archetype...');
      const genre = h('div', { class: 'card elev genre-card', style: 'margin-bottom:10px' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, `${String(preset.genre || 'Genre').toUpperCase()} \u00b7 PROTAGONIST FIELDS`),
        h('div', { class: 'row' }, h('div', {}, h('label', {}, L.body), bodyCombo.element), h('div', {}, h('label', {}, L.aptitude), aptCombo.element)),
        h('div', { class: 'row' }, h('div', {}, h('label', {}, L.technique), techCombo.element), h('div', {}, h('label', {}, L.profession), profCombo.element)),
        parts ? null : h('div', {}, h('label', {}, 'Personality / Archetype'), persCombo.element),   // in parts mode the archetype lives in Origin & Path
        renderSchemaExtras(draft, preset, '03'), renderSchemaExtras(draft, preset, '05'), renderSchemaExtras(draft, preset, '06')
      );
      if (parts) return { universal: renderUniversalSettingsCard(draft, preset, presetSel, true, true), genre };
      return h('div', {}, renderUniversalSettingsCard(draft, preset, presetSel, true), genre);
    }

    //@include import/lore-import.js

    // builds the first state from the wizard draft and starts play
    async function launchCampaignFromDraft(draft, overridePreset = null) {
      const preset = clone(overridePreset || getWorld(app.state));
      if ((draft.worldName || '').trim()) {
        preset.name = draft.worldName.trim();
      }
      if ((draft.presetLabel || '').trim()) {
        preset.presetLabel = draft.presetLabel.trim();
        preset.genre = draft.presetLabel.trim();
      }
      if (draft.startYear !== undefined && Number.isFinite(Number(draft.startYear))) {
        preset.calendar = {
          ...(preset.calendar || { minutesPerDay: 1440, daysPerYear: 365 }),
          startYear: Number(draft.startYear)
        };
      }
      const origins = preset.origins || [{ name: 'Newcomer', stage: 0, resources: {} }];
      const chosenOriginText = (draft.originName || '').trim() || origins[Number(draft.originIdx) || 0]?.name || 'Newcomer';
      const matchedOrigin = origins.find(o => o.name.toLowerCase() === chosenOriginText.toLowerCase()) || origins[Number(draft.originIdx) || 0] || origins[0];
      const originName = chosenOriginText;

      const resMult = cl(Number(draft.resourceMult) || 1.0, 0.2, 5);
      const res = {};
      for (const r of preset.resources || []) {
        res[r.id] = Math.round((Number(r.start ?? 0)) * resMult);
      }
      for (const [rk, rv] of Object.entries(matchedOrigin?.resources || {})) {
        res[rk] = Math.round((Number(rv) || 0) * resMult);
      }

      const attrs = {};
      for (const a of preset.attributes || []) attrs[a.id] = a.base ?? 10;

      const cleanFacName = (draft.factionName || '').trim() || 'Unaffiliated';
      const cleanFacRank = cleanFacName === 'Unaffiliated' ? 'Outsider' : ((draft.factionRank || '').trim() || 'Initiate');
      const startRegion = (draft.region || '').trim() || 'Starting Frontier';
      const startPlace = (draft.place || '').trim() || startRegion;
      const charName = (draft.name || '').trim() || 'Nameless';
      const startAge = cl(Number(draft.age) || 18, 1, 100000);
      const maxStageIdx = Math.max(0, (preset.progression?.stages?.length || 1) - 1);
      const chosenStage = draft.startingStageIdx !== undefined && draft.startingStageIdx !== null
        ? cl(Number(draft.startingStageIdx) || 0, 0, maxStageIdx)
        : cl(Number(matchedOrigin?.stage) || 0, 0, maxStageIdx);

      for (const existingTurn of await all('turns')) await del('turns', existingTurn.id);
      for (const existingEnt of await all('ents')) await del('ents', existingEnt.id);

      const chosenBody = (draft.body || STARTING_BODY_OPTIONS[0]).trim();
      const chosenAptitude = (draft.aptitude || STARTING_APTITUDE_OPTIONS[0]).trim();
      const chosenProfession = (draft.profession || STARTING_PROFESSION_OPTIONS[0]).trim();
      const chosenArchetype = (draft.archetype || PERSONALITY_ARCHETYPES[0]).trim();
      const chosenTechnique = (draft.startingTechnique || '').trim();
      const chosenNaming = (draft.namingConvention || getPresetCreationPool(preset).namingConvention || 'English').trim();
      const launchSchema = getCreationSchema(preset);
      const charExtras = {};
      for (const f of launchSchema.extras || []) {
        const v = String((draft.extras || {})[f.id] ?? f.def ?? '').trim();
        if (v) charExtras[f.id] = { label: f.label, value: v.slice(0, 300) };
      }
      const charCheat = normalizeCheat(draft.cheat && draft.cheat.enabled ? draft.cheat : null);

      const freshState = normalizeState({
        t: 0,
        n: 0,
        worldConfig: preset,
        worldRules: (draft.worldRules || preset.defaultRules || '').trim(),
        worldPremise: String(draft.worldPremise || '').trim(),
        options: {
          pacing: draft.pacing || 'Balanced',
          difficulty: draft.difficulty || 'Standard',
          namingConvention: chosenNaming,
          body: chosenBody,
          aptitude: chosenAptitude,
          profession: chosenProfession,
          resourceMult: resMult,
          xpMult: cl(Number(draft.xpMult) || 1.0, 0.2, 5),
          autoAtlasRoutes: draft.autoAtlasRoutes !== false,
          autoBondSync: draft.autoBondSync !== false, faction: cleanFacName, factionRank: cleanFacRank
        },
        rel: {},
        npcRecords: {},
        socialLinks: [],
        atlas: { places: {}, routes: [], currentPlaceId: '' },
        family: {
          houseName: (draft.houseName || '').trim(),
          houseRank: (draft.houseRank || 'Founding Line').trim(),
          housePrestige: (draft.houseName || '').trim() ? 25 : 10,
          spouses: [],
          children: []
        },
        inventory: {
          items: (draft.startingItem || '').trim()
            ? [{ id: 'item_start', name: draft.startingItem.trim(), category: 'Gear', powerBonus: 6, qty: 1, equipped: true }]
            : [],
          techniques: chosenTechnique
            ? [{ id: 'tech_start', name: chosenTechnique, kind: chosenProfession || 'Signature Art', rank: originName, mastery: 1, powerBonus: 8 }]
            : []
        },
        economy: {
          assets: (draft.startingAsset || '').trim()
            ? [{ id: 'asset_start', name: draft.startingAsset.trim(), kind: 'Venture', incomePerCycle: 30, upkeepPerCycle: 5 }]
            : [],
          marketMood: 'Balanced'
        },
        char: {
          name: charName,
          age0: startAge,
          t0: 0,
          gender: (draft.gender || 'Unspecified').trim(),
          appearance: (draft.appearance || '').trim(),
          origin: originName,
          persona: {
            archetype: chosenArchetype,
            body: chosenBody,
            aptitude: chosenAptitude,
            profession: chosenProfession,
            temperament: (draft.temperament || 'Measured & Observant').trim(),
            ambition: (draft.ambition || 'Carve an unshakable place in the world').trim(),
            coreValues: (draft.coreValues || 'Autonomy and earned leverage').trim(),
            flawOrCode: (draft.flawOrCode || 'Slow to trust without proof').trim()
          },
          extras: charExtras,
          cheat: charCheat,
          traitA: (draft.traitA || chosenAptitude).trim(),
          traitB: (draft.traitB || chosenBody).trim(),
          stage: chosenStage,
          xp: 0,
          tension: cl(Math.round(Number(draft.startingTension) || 0), 0, 100),
          loc: startPlace,
          attrs,
          res,
          milestones: [{ title: `Journey Begun: ${originName}`, detail: `Started in ${startRegion} (${chosenProfession})`, clock: formatClock({ worldConfig: preset }, 0) }]
        }
      });

      registerAtlasPlace(freshState, {
        name: startPlace,
        region: startRegion,
        kind: 'Starting Locale',
        danger: (draft.realmDanger || 'Moderate').trim(),
        controller: cleanFacName,
        visited: true
      });

      if ((draft.startingSpouse || '').trim()) {
        const spName = draft.startingSpouse.trim();
        const spId = 'npc:' + stableNameSlug(spName, 'npc');
        freshState.family.spouses.push({ entityId: spId, name: spName, title: 'Spouse / Partner' });
        freshState.rel[spId] = { name: spName, role: 'spouse', stance: 'Devoted' };
        await put('ents', { id: spId, type: 'npc', name: spName });
      }
      if ((draft.startingBondName || '').trim()) {
        const bName = draft.startingBondName.trim();
        const bId = 'npc:' + stableNameSlug(bName, 'npc');
        freshState.rel[bId] = { name: bName, role: (draft.startingBondRole || 'ally').trim(), stance: draft.factionStance || 'Connected' };
        await put('ents', { id: bId, type: 'npc', name: bName });
      }

      const keepLore = clone(app.state.lorebook || []);
      const draftLore = Array.isArray(draft.importedLore) ? clone(draft.importedLore) : [];
      for (const k of Object.keys(app.state)) delete app.state[k];
      Object.assign(app.state, freshState);
      app.state.lorebook = [...keepLore, ...draftLore.filter(e => !keepLore.some(old => old.id === e.id))];
      app.undoStack = [];
      await app.saveUndoHistory();
      app.applyAppearance();
      await app.save();
      const beginPrompt = `[BEGIN] Mode: ${app.setupMode}. Genre: ${preset.genre}. Naming Convention: ${chosenNaming}. Origin: ${originName}. Body: ${chosenBody}. Aptitude: ${chosenAptitude}. Profession: ${chosenProfession}. Technique: ${chosenTechnique || 'None'}. Archetype: ${chosenArchetype}. Temperament: ${freshState.char.persona.temperament}. Traits: ${freshState.char.traitA || 'None'} / ${freshState.char.traitB || 'None'}. Ambition: ${freshState.char.persona.ambition}. Faction: ${cleanFacName} (${cleanFacRank}). Region: ${startRegion}. Place: ${startPlace}. Pacing: ${draft.pacing || 'Balanced'}. Challenge: ${draft.difficulty || 'Standard'}.${Object.values(charExtras).length ? ' Genre details: ' + Object.values(charExtras).map(x => `${x.label}: ${x.value}`).join('; ') + '.' : ''}${charCheat ? ' Protagonist cheat (secret; reveal gradually and keep its limits): ' + describeCheat(charCheat) + '.' : ''} World premise: ${draft.worldPremise || ''}. ${draft.openingNotes || ''}`;
      await app.play(beginPrompt);
    }

    // draws the whole setup/wizard screen
    function renderWizard() {
      const S = app.state;
      const draft = ensureSetupDraft(S);
      const preset = getWorld(S);
      const pool = getPresetCreationPool(preset);
      const gDict = getUIStrings(S);
      const schema = getCreationSchema(preset);
      const L = schema.labels;
      const archetypeList = schema.archetypes || PERSONALITY_ARCHETYPES;
      const box = h('div');

      box.append(
        h('div', { class: 'hdr-banner' },
          h('div', { class: 'hdr-kicker' }, `${gDict.emblem} ${gDict.skinBadge} · ${(app.cfg.aiName || 'NARRATOR').toUpperCase()} · ${preset.genre.toUpperCase()}`),
          h('div', { class: 'hdr-title' }, gDict.setupTitle),
          h('div', { class: 'hdr-sub' }, gDict.setupSub)
        ),
        h('div', { class: 'seg-bar', style: 'grid-template-columns:repeat(3,1fr)' },
          h('button', {
            class: 'seg-btn' + (app.setupMode === 'basic' ? ' active' : ''),
            onclick: () => { app.setupMode = 'basic'; app.paint(); }
          }, 'BASIC'),
          h('button', {
            class: 'seg-btn' + (app.setupMode === 'advanced' ? ' active' : ''),
            onclick: () => { app.setupMode = 'advanced'; app.paint(); }
          }, 'ADVANCED'),
          h('button', {
            class: 'seg-btn' + (app.setupMode === 'ai' ? ' active' : ''),
            onclick: () => { app.setupMode = 'ai'; app.paint(); }
          }, 'LET AI BUILD IT')
        )
      );

      const presetSel = h('select', {}, ...Object.values(PRESETS).map(p => h('option', { value: p.id }, `${p.name} — ${p.genre}`)));
      presetSel.value = preset.id || 'blank';
      presetSel.onchange = () => {
        S.worldConfig = clone(PRESETS[presetSel.value] || PRESETS.blank);
        { const d0 = S._setupDraft; S._keepDraft = d0 ? { name: d0.name, age: d0.age, gender: d0.gender, appearance: d0.appearance, openingNotes: d0.openingNotes, cheat: d0.cheat } : null; } S._setupDraft = null;
        app.applyAppearance();
        app.paint();
      };

      const extraAmbitions = schema.ambitions;
      const extraTemperaments = schema.temperaments;

      if (app.setupMode === 'basic') {
        const nameIn = h('input', { value: draft.name, placeholder: 'Type any protagonist name...' });
        nameIn.oninput = () => { draft.name = nameIn.value; };
        const ageIn = h('input', { type: 'number', value: String(draft.age ?? 18) });
        ageIn.oninput = () => { draft.age = ageIn.value; };
        const namingCombo = makeDropdownWithTextInput(
          ['Chinese', 'Korean', 'Japanese', 'English', 'Fantasy / Elven', 'Mixed / Custom'],
          () => draft.namingConvention || pool.namingConvention || 'English',
          (val) => { draft.namingConvention = val; },
          'Naming convention (Chinese, Korean, Japanese, English...)'
        );
        const archCombo = makeDropdownWithTextInput(
          archetypeList,
          () => draft.archetype,
          (val) => { draft.archetype = val; },
          'Type custom archetype...'
        );
        const origins = preset.origins || [{ name: 'Newcomer' }];
        const origCombo = makeDropdownWithTextInput(
          origins,
          () => draft.originName,
          (val) => { draft.originName = val; },
          'Type custom origin...'
        );
        const regCombo = makeDropdownWithTextInput(
          pool.regions,
          () => draft.region,
          (val) => { draft.region = val; },
          'Type starting region, city, or sector...'
        );
        const ambCombo = makeDropdownWithTextInput(
          extraAmbitions,
          () => draft.ambition,
          (val) => { draft.ambition = val; },
          'Type custom ambition...'
        );
        const notesIn = h('textarea', { placeholder: 'Type any opening scene notes, companions, or starting hook...' }, draft.openingNotes);
        notesIn.oninput = () => { draft.openingNotes = notesIn.value; };

        // v1.2: Basic setup = collapsible section cards (shared "uw" components) with live summaries and a progress bar.
        const parts = renderConsolidatedCreationOptionsCard(draft, preset, presetSel, true);
        const prog = uwProgress(0, 5, 'sections reviewed');
        const defs = [
          { id: 'identity', icon: '🧑', title: 'Protagonist', open: true,
            summary: () => `${nameIn.value.trim() || 'Nameless'} · age ${ageIn.value || '?'} · ${draft.namingConvention || pool.namingConvention || 'English'}`,
            body: [h('div', { class: 'uw-grid' }, uwField('Protagonist Name (Custom)', nameIn), uwField('Starting Age', ageIn)),
              uwField('Naming Convention', namingCombo.element),
              pool.sampleNames?.length ? makeOptionChips(pool.sampleNames, () => nameIn.value, (val) => { nameIn.value = val; draft.name = val; nameIn.dispatchEvent(new Event('input', { bubbles: true })); }) : null] },
          { id: 'origin', icon: '🧭', title: 'Origin & Path',
            summary: () => [draft.archetype, draft.origin, draft.region].filter(Boolean).join(' · ') || 'Preset defaults',
            body: [uwField('Personality / Archetype', archCombo.element), uwField('Starting Origin', origCombo.element), uwField('Starting Region / Sector', regCombo.element),
              uwField('Core Ambition', ambCombo.element), uwField('Opening Scene Notes (Custom)', notesIn)] },
          { id: 'cheat', icon: '✨', title: 'Cheat & Secrets',
            summary: () => { const c = draft.cheat; return c && c.enabled ? (c.name || c.type || 'Enabled') : 'None'; },
            body: [renderCheatCard(draft, preset)] },
          { id: 'genre', icon: '🎭', title: `${String(preset.genre || 'Genre').split(/\s*[\/\u00b7\u2014]\s*/)[0]} Fields`,
            summary: () => [draft.body, draft.aptitude, draft.profession].filter(Boolean).join(' · ') || 'Preset defaults',
            body: [parts.genre] },
          { id: 'world', icon: '🌍', title: 'World & Rules',
            summary: () => String(draft.worldName ?? preset.name ?? 'World'),
            body: [parts.universal] }
        ];
        const countSeen = () => defs.filter(d => app.wizSeen?.[d.id]).length;
        const secEls = defs.map(d => uwSection(app, { ...d, onSeen: () => prog.update(countSeen(), defs.length) }));
        prog.update(countSeen(), defs.length);
        box.append(
          h('div', { class: 'uw-card', style: 'margin-bottom:var(--sp-2)' },
            h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'BASIC CAMPAIGN SETUP'),
            prog,
            h('div', { class: 'uw-toolbar' },
              h('button', { type: 'button', class: 'btn g sm', onclick: () => secEls.forEach(e => e.uwToggle(true)) }, 'Expand all'),
              h('button', { type: 'button', class: 'btn g sm', onclick: () => secEls.forEach(e => e.uwToggle(false)) }, 'Collapse all'))),
          ...secEls,
          h('div', { class: 'uw-actionbar' }, h('button', { class: 'btn', style: 'width:100%', onclick: () => launchCampaignFromDraft(draft) }, 'Start Campaign'))
        );
      } else if (app.setupMode === 'advanced') {
        const topics = gDict.gridTopics || [];
        if (!topics.some(t => t.id === app.setupStep)) app.setupStep = '01';

        const strip = h('div', { class: 'subtab-strip', 'data-subtab-key': 'creation' },
          ...topics.map(t => h('button', {
            class: 'subtab-pill' + (app.setupStep === t.id ? ' active' : ''),
            onclick: async (event) => {
              const el = event.currentTarget.closest('.subtab-strip');
              const pointerLeft = el ? Number(el.dataset.pointerScroll) : NaN;
              const savedLeft = Number.isFinite(pointerLeft) ? pointerLeft : (el ? el.scrollLeft : (app.subtabScrollPositions.creation || 0));
              app.subtabScrollPositions.creation = savedLeft;
              app.setupStep = t.id;
              await app.paint();
              const restore = () => { const current = document.querySelector('.subtab-strip[data-subtab-key="creation"]'); if (current) current.scrollLeft = savedLeft; };
              requestAnimationFrame(() => { restore(); requestAnimationFrame(restore); });
              setTimeout(restore, 100);
            }
          },
            h('span', { class: 'subtab-ico' }, t.icon || '•'),
            h('span', {}, t.alias)
          ))
        );
        trackSubtabScroll(strip, 'creation');
        box.append(strip);

        const activeTopic = topics.find(t => t.id === app.setupStep) || topics[0];
        const stepNo = topics.findIndex(t => t.id === app.setupStep) + 1;
        const panel = h('div', { class: 'uw-card', style: 'margin-bottom:var(--sp-2)' },
          h('div', { class: 'hdr-kicker' }, `${activeTopic.name.toUpperCase()} \u00b7 STEP ${stepNo}/${topics.length}`),
          uwProgress(stepNo, topics.length, 'steps'),
          h('div', { class: 'm', style: 'margin-bottom:10px' }, activeTopic.hint)
        );

        if (app.setupStep === '01') {
          panel.append(renderUniversalSettingsCard(draft, preset, presetSel, false));
        } else if (app.setupStep === '02') {
          const rulesTa = h('textarea', { style: 'min-height:150px', placeholder: 'Write or customize world rules, magic/tech laws, and canon...' }, draft.worldRules);
          rulesTa.oninput = () => { draft.worldRules = rulesTa.value; };
          panel.append(
            h('label', {}, 'World Rules, Laws & Canon (Custom)'),
            rulesTa,
            h('button', {
              class: 'btn g sm',
              onclick: () => {
                rulesTa.value = preset.defaultRules || '';
                draft.worldRules = rulesTa.value;
                notify('Reset rules to preset default');
              }
            }, 'Restore Preset Rules'),
            h('div', { class: 'card elev', style: 'margin-top:12px;padding:10px' },
              h('div', { class: 'hdr-kicker' }, 'IMPORT WORLD FROM DOCUMENT'),
              h('div', { class: 'm', style: 'margin:4px 0 8px' }, 'Import a JSON, DOCX, Markdown or TXT world bible. JSON keys and document headings become keyed lore entries; premise and rules sections also populate the world blueprint.'),
              (() => {
                const importInput = h('input', { type: 'file', accept: '.json,.docx,.md,.markdown,.txt,application/json,text/plain', style: 'display:none' });
                const status = h('div', { class: 'm', style: 'margin-top:6px;font-size:11px' }, 'No document imported in this setup yet.');
                importInput.onchange = async () => {
                  const file = importInput.files?.[0]; if (!file) return;
                  try {
                    if (Number(file.size) > 20 * 1024 * 1024) throw new Error('Document exceeds the 20 MB import limit.');
                    const sections = await extractDocumentSections(file);
                    if (!sections.length) throw new Error('No readable sections found.');
                    const { premise, rules } = classifyImportedSections(sections);
                    if (premise.length) draft.worldPremise = appendUniqueCanon(draft.worldPremise, premise);
                    if (rules.length) draft.worldRules = appendUniqueCanon(draft.worldRules, rules);
                    const prepared = makeLoreRecords(sections, file.name);
                    const merged = mergeUniqueLore(draft.importedLore || [], prepared);
                    draft.importedLore = merged.list;
                    if (premise.length && !draft.openingNotes?.trim()) draft.openingNotes = `World premise:\n${premise.join('\n\n')}`;
                    rulesTa.value = draft.worldRules || '';
                    status.textContent = `${sections.length} sections read; ${merged.added.length} new keyed lore entries prepared. Premise and rules were added to the blueprint where matching sections were found.`;
                    notify(`Imported ${sections.length} world sections`);
                  } catch (err) { status.textContent = `Import failed: ${err.message}`; notify(`Document import failed: ${err.message}`); }
                  finally { importInput.value = ''; }
                };
                return h('div', {},
                  h('button', { type: 'button', class: 'btn sm', onclick: () => importInput.click() }, '📄 Import World Document'),
                  importInput, status
                );
              })()
            )
          );
        } else if (app.setupStep === '03') {
          const optsA = preset.traits?.optionsA || [];
          const optsB = preset.traits?.optionsB || [];

          const bodyCombo = makeDropdownWithTextInput(
            pool.bodies,
            () => draft.body,
            (val) => { draft.body = val; },
            'Custom starting body...'
          );
          const aptCombo = makeDropdownWithTextInput(
            pool.aptitudes,
            () => draft.aptitude,
            (val) => { draft.aptitude = val; },
            'Custom starting aptitude...'
          );
          const profCombo = makeDropdownWithTextInput(
            pool.professions,
            () => draft.profession,
            (val) => { draft.profession = val; },
            'Custom starting profession...'
          );
          const techCombo = makeDropdownWithTextInput(
            pool.techniques,
            () => draft.startingTechnique,
            (val) => { draft.startingTechnique = val; },
            'Custom starting technique...'
          );

          const comboA = makeDropdownWithTextInput(
            pool.traitsA,
            () => draft.traitA,
            (val) => { draft.traitA = val; },
            `Custom ${preset.traits?.labelA || 'primary trait'}...`
          );
          const comboB = makeDropdownWithTextInput(
            pool.traitsB,
            () => draft.traitB,
            (val) => { draft.traitB = val; },
            `Custom ${preset.traits?.labelB || 'secondary trait'}...`
          );

          const gearOptions = schema.gear;
          const itemCombo = makeDropdownWithTextInput(
            gearOptions,
            () => draft.startingItem,
            (val) => { draft.startingItem = val; },
            'Custom starting gear / relic...'
          );

          panel.append(
            h('div', { class: 'row' },
              h('div', {}, h('label', {}, L.body), bodyCombo.element),
              h('div', {}, h('label', {}, L.aptitude), aptCombo.element)
            ),
            h('div', { class: 'row' },
              h('div', {}, h('label', {}, L.profession), profCombo.element),
              h('div', {}, h('label', {}, L.technique), techCombo.element)
            ),
            h('label', {}, `${preset.traits?.labelA || 'Primary Trait'}`),
            comboA.element,
            h('label', {}, `${preset.traits?.labelB || 'Secondary Trait'}`),
            comboB.element,
            h('button', {
              class: 'btn g sm',
              style: 'margin-bottom:10px',
              onclick: () => {
                if (optsA.length) comboA.setValue(pickWeighted(optsA).name);
                else if (pool.traitsA.length) comboA.setValue(pool.traitsA[Math.floor(Math.random() * pool.traitsA.length)]);
                if (optsB.length) comboB.setValue(pickWeighted(optsB).name);
                else if (pool.traitsB.length) comboB.setValue(pool.traitsB[Math.floor(Math.random() * pool.traitsB.length)]);
                bodyCombo.setValue(pool.bodies[Math.floor(Math.random() * pool.bodies.length)]);
                aptCombo.setValue(pool.aptitudes[Math.floor(Math.random() * pool.aptitudes.length)]);
                notify('Rolled random body, aptitude & traits');
              }
            }, '🎲 Roll Random Body & Aptitudes'),
            h('label', {}, L.gear),
            itemCombo.element,
            renderSchemaExtras(draft, preset, '03')
          );
        } else if (app.setupStep === '04') {
          const regCombo = makeDropdownWithTextInput(
            pool.regions,
            () => draft.region,
            (val) => { draft.region = val; },
            'Custom starting region or sector...'
          );
          const placeCombo = makeDropdownWithTextInput(
            pool.places,
            () => draft.place,
            (val) => { draft.place = val; },
            'Custom starting landmark, hall, or district...'
          );
          const dangerOptions = ['Safe', 'Low', 'Moderate', 'High', 'Forbidden / Extreme'];
          const dangCombo = makeDropdownWithTextInput(
            dangerOptions,
            () => draft.realmDanger || 'Moderate',
            (val) => { draft.realmDanger = val; },
            'Custom danger level...'
          );

          panel.append(
            h('label', {}, L.region),
            regCombo.element,
            h('label', {}, L.place),
            placeCombo.element,
            h('label', {}, 'Region Danger Level'),
            dangCombo.element,
            renderSchemaExtras(draft, preset, '04')
          );
        } else if (app.setupStep === '05') {
          const genderOptions = ['Unspecified', 'Male', 'Female', 'Non-Binary'];
          const nameIn = h('input', { value: draft.name, placeholder: 'Type character name or callsign...' });
          nameIn.oninput = () => { draft.name = nameIn.value; };
          const ageIn = h('input', { type: 'number', value: String(draft.age ?? 18) });
          ageIn.oninput = () => { draft.age = ageIn.value; };
          const genCombo = makeDropdownWithTextInput(
            genderOptions,
            () => draft.gender || 'Unspecified',
            (val) => { draft.gender = val; },
            'Custom gender / identity...'
          );
          const archCombo = makeDropdownWithTextInput(
            archetypeList,
            () => draft.archetype,
            (val) => { draft.archetype = val; },
            'Custom personality / archetype...'
          );
          const tempCombo = makeDropdownWithTextInput(
            extraTemperaments,
            () => draft.temperament,
            (val) => { draft.temperament = val; },
            'Custom temperament...'
          );
          const ambCombo = makeDropdownWithTextInput(
            extraAmbitions,
            () => draft.ambition,
            (val) => { draft.ambition = val; },
            'Custom ambition...'
          );
          const appIn = h('input', { value: draft.appearance, placeholder: 'Describe appearance, aura, or signature look (custom)...' });
          appIn.oninput = () => { draft.appearance = appIn.value; };

          panel.append(
            h('div', { class: 'row' },
              h('div', {}, h('label', {}, 'Name (Custom)'), nameIn),
              h('div', {}, h('label', {}, 'Age'), ageIn),
              h('div', {}, h('label', {}, 'Gender'), genCombo.element)
            ),
            pool.sampleNames?.length
              ? makeOptionChips(pool.sampleNames, () => nameIn.value, (val) => { nameIn.value = val; draft.name = val; nameIn.dispatchEvent(new Event('input', { bubbles: true })); })
              : null,
            h('div', { class: 'row' },
              h('div', {}, h('label', {}, 'Personality / Archetype'), archCombo.element),
              h('div', {}, h('label', {}, 'Temperament'), tempCombo.element)
            ),
            h('label', {}, 'Core Ambition'),
            ambCombo.element,
            h('label', {}, 'Appearance Notes (Custom)'),
            appIn,
            renderSchemaExtras(draft, preset, '05'),
            renderCheatCard(draft, preset)
          );
        } else if (app.setupStep === '06') {
          const origins = preset.origins || [{ name: 'Newcomer' }];
          const origCombo = makeDropdownWithTextInput(
            origins,
            () => draft.originName,
            (val) => { draft.originName = val; },
            'Custom starting origin...'
          );
          const facCombo = makeDropdownWithTextInput(
            schema.factions,
            () => draft.factionName,
            (val) => { draft.factionName = val; },
            'Custom faction / sect / guild...'
          );
          const ranks = preset.factionRanks || ['Outsider', 'Initiate', 'Member', 'Senior', 'Elder', 'Leader'];
          const rankCombo = makeDropdownWithTextInput(
            ranks,
            () => draft.factionRank,
            (val) => { draft.factionRank = val; },
            'Custom starting rank...'
          );

          panel.append(
            h('label', {}, L.origin),
            origCombo.element,
            h('label', {}, L.faction),
            facCombo.element,
            h('label', {}, L.rank),
            rankCombo.element,
            renderSchemaExtras(draft, preset, '06')
          );
        } else if (app.setupStep === '07') {
          const houseIn = h('input', { value: draft.houseName, placeholder: 'Type clan, house, family, or crew name (custom)...' });
          houseIn.oninput = () => { draft.houseName = houseIn.value; };
          const spIn = h('input', { value: draft.startingSpouse, placeholder: 'Type starting spouse or partner name (custom)...' });
          spIn.oninput = () => { draft.startingSpouse = spIn.value; };
          const bondIn = h('input', { value: draft.startingBondName, placeholder: 'Type ally, mentor, or rival name (custom)...' });
          bondIn.oninput = () => { draft.startingBondName = bondIn.value; };
          const roleCombo = makeDropdownWithTextInput(
            BOND_TYPES,
            () => draft.startingBondRole || 'ally',
            (val) => { draft.startingBondRole = val; },
            'Custom relationship role...'
          );
          const assetIn = h('input', { value: draft.startingAsset, placeholder: 'Type starting estate, workshop, ship, or venture (custom)...' });
          assetIn.oninput = () => { draft.startingAsset = assetIn.value; };

          panel.append(
            h('label', {}, L.house), houseIn,
            h('label', {}, 'Starting Spouse / Partner (Custom)'), spIn,
            h('div', { class: 'row' },
              h('div', {}, h('label', {}, L.bond), bondIn),
              h('div', {}, h('label', {}, 'Bond Type'), roleCombo.element)
            ),
            h('label', {}, L.venture), assetIn,
            renderSchemaExtras(draft, preset, '07')
          );
        } else if (app.setupStep === '08') {
          const hookOptions = schema.hooks;
          const notesTa = h('textarea', { style: 'min-height:130px', placeholder: 'Type your custom opening scene, inciting hook, or immediate situation...' }, draft.openingNotes);
          notesTa.oninput = () => { draft.openingNotes = notesTa.value; };
          panel.append(
            h('label', {}, L.hook),
            makeOptionChips(hookOptions, () => notesTa.value, (val) => { notesTa.value = val; draft.openingNotes = val; }),
            notesTa,
            renderSchemaExtras(draft, preset, '08')
          );
        }

        const stepIdx = topics.findIndex(t => t.id === app.setupStep);
        const summaryCard = h('div', { class: 'uw-card', style: 'margin-bottom:var(--sp-2)' },
          h('div', { class: 'hdr-kicker', style: 'margin-bottom:4px' }, 'CAMPAIGN BLUEPRINT SUMMARY'),
          h('div', { class: 'm' }, `${draft.name.trim() || 'Nameless'} \u00b7 ${draft.archetype} \u00b7 ${draft.profession || 'Wanderer'} \u00b7 ${draft.body || 'Body'} \u00b7 ${draft.originName || 'Origin'}`)
        );
        const navBar = h('div', { class: 'uw-actionbar uw-nav' },
          stepIdx > 0 ? h('button', { class: 'btn g sm', type: 'button', onclick: () => { app.setupStep = topics[stepIdx - 1].id; app.paint(); } }, '\u2190 Back') : null,
          stepIdx < topics.length - 1 ? h('button', { class: 'btn g sm', type: 'button', onclick: () => { app.setupStep = topics[stepIdx + 1].id; app.paint(); } }, 'Next \u2192') : null,
          h('button', { class: 'btn', type: 'button', onclick: () => launchCampaignFromDraft(draft) }, 'Start Campaign'));
        box.append(panel, summaryCard, navBar);
      } else {
        const outlineStarters = [
          'A low-born outsider rises through rival factions and ancient ruins to reshape the continent.',
          'A rogue operative navigates corporate espionage, orbital stations, and deep-space mysteries.',
          'A quiet master of forbidden arts steps out of seclusion as dynasties fracture.'
        ];
        const toneOptions = ['Epic & Atmospheric', 'Dark & Gritty', 'High-Octane & Tactical', 'Mystic & Intrigue'];
        const compOptions = ['Lean & Focused', 'Rich Factions, Bonds & Atlas'];

        const outlineTa = h('textarea', {
          style: 'min-height:140px',
          placeholder: 'Type your custom campaign outline, world premise, tone, factions, or opening hook...'
        }, draft.aiOutline);
        outlineTa.oninput = () => { draft.aiOutline = outlineTa.value; };
        const toneCombo = makeDropdownWithTextInput(
          toneOptions,
          () => draft.aiTone || 'Epic & Atmospheric',
          (val) => { draft.aiTone = val; },
          'Custom tone...'
        );
        const compCombo = makeDropdownWithTextInput(
          compOptions,
          () => draft.aiComplexity || 'Rich Factions, Bonds & Atlas',
          (val) => { draft.aiComplexity = val; },
          'Custom world depth...'
        );

        // v1.2a: the AI tab uses the same section cards and sticky action bar as Basic and Advanced
        const aiProg = uwProgress(0, 3, 'sections reviewed');
        const aiDefs = [
          { id: 'ai-outline', icon: '\ud83d\udcdc', title: 'Outline', open: true, summary: () => String(outlineTa.value || 'Write or pick an outline').slice(0, 60),
            body: [h('p', { class: 'm' }, 'Pick a starter outline or write your own premise, tone and scope. The AI builds the world, rules and opening from it.'),
              uwField('General Campaign Outline (Starter Chips or Custom Text)', h('div', {}, makeOptionChips(outlineStarters, () => outlineTa.value, (val) => { outlineTa.value = val; draft.aiOutline = val; outlineTa.dispatchEvent(new Event('input', { bubbles: true })); }), outlineTa))] },
          { id: 'ai-tone', icon: '\ud83c\udfad', title: 'Tone & Depth', summary: () => `${draft.aiTone || 'Epic & Atmospheric'} \u00b7 ${draft.aiComplexity || 'Rich Factions, Bonds & Atlas'}`,
            body: [h('div', { class: 'uw-grid' }, uwField('Tone', toneCombo.element), uwField('World Depth', compCombo.element))] },
          { id: 'ai-options', icon: '\u2699\ufe0f', title: 'Preset & Campaign Options', summary: () => String(draft.worldName ?? preset.name ?? 'Preset'),
            body: [renderConsolidatedCreationOptionsCard(draft, preset, presetSel)] }
        ];
        const aiSeen = () => aiDefs.filter(d => app.wizSeen?.[d.id]).length;
        const aiEls = aiDefs.map(d => uwSection(app, { ...d, onSeen: () => aiProg.update(aiSeen(), aiDefs.length) }));
        aiProg.update(aiSeen(), aiDefs.length);
        box.append(
          h('div', { class: 'uw-card', style: 'margin-bottom:var(--sp-2)' }, h('div', { class: 'hdr-kicker', style: 'margin-bottom:6px' }, 'LET AI BUILD IT FROM OUTLINE'), aiProg),
          ...aiEls,
          h('div', { class: 'uw-actionbar' }, h('button', {
            class: 'btn',
            style: 'width:100%',
            onclick: async (ev) => {
              draft.aiOutline = outlineTa.value;
              const btn = ev.currentTarget;
              const oldLabel = btn.textContent;
              btn.disabled = true;
              btn.textContent = 'Generating World Blueprint\u2026';
              try {
                const builtPreset = await generateWorldFromAIOutline(draft);
                S.worldConfig = builtPreset;
                await launchCampaignFromDraft(draft, builtPreset);
              } catch (err) {
                notify(`\u26a0 World generation failed: ${err?.message || err}`, 'error');   // the setup screen has no error card, so use the popup
              } finally {
                btn.disabled = false;
                btn.textContent = oldLabel;
              }
            }
          }, '\u2728 Generate World & Begin Story'))
        );
      }

      return box;
    }

    // remembers a subtab strip's scroll position
    function trackSubtabScroll(strip, stripKey) {
      let pointerStart = null;
      strip.addEventListener('pointerdown', event => {
        pointerStart = { x: event.clientX, y: event.clientY };
        strip.dataset.pointerScroll = String(strip.scrollLeft);
        app.subtabScrollPositions[stripKey] = strip.scrollLeft;
      }, true);
      strip.addEventListener('pointermove', event => {
        if (pointerStart && (Math.abs(event.clientX - pointerStart.x) > 8 || Math.abs(event.clientY - pointerStart.y) > 8)) {
          pointerStart = null;
          delete strip.dataset.pointerScroll;
        }
      }, true);
      strip.addEventListener('pointerup', () => { setTimeout(() => { pointerStart = null; delete strip.dataset.pointerScroll; }, 0); }, true);
      strip.addEventListener('pointercancel', () => { pointerStart = null; delete strip.dataset.pointerScroll; }, true);
      strip.addEventListener('scroll', () => {
        if (strip.isConnected) app.subtabScrollPositions[stripKey] = strip.scrollLeft;
      }, { passive: true });
      return strip;
    }

    // draws a pill tab strip
    function renderSubtabStrip(tabs, selected, onSelect, stripKey = 'generic') {
      const safeTabs = Array.isArray(tabs) ? tabs : [];
      const strip = h('div', { class: 'subtab-strip', role: 'tablist', 'data-subtab-key': stripKey },
        ...safeTabs.map(tab => h('button', {
          type: 'button',
          role: 'tab',
          'aria-selected': selected === tab.id ? 'true' : 'false',
          class: 'subtab-pill' + (selected === tab.id ? ' active' : ''),
          onclick: () => {
            const strip = document.querySelector(`[data-subtab-key="${stripKey}"]`);
            const pointerLeft = strip ? Number(strip.dataset.pointerScroll) : NaN;
            const savedLeft = Number.isFinite(pointerLeft) ? pointerLeft : (strip ? strip.scrollLeft : (app.subtabScrollPositions[stripKey] || 0));
            app.subtabScrollPositions[stripKey] = savedLeft;
            const result = onSelect(tab.id);
            const restore = () => {
              const current = [...document.querySelectorAll('.subtab-strip[data-subtab-key]')].find(x => x.dataset.subtabKey === stripKey);
              if (current) current.scrollLeft = savedLeft;
            };
            Promise.resolve(result).then(() => {
              requestAnimationFrame(() => { restore(); requestAnimationFrame(restore); });
              setTimeout(restore, 100);
            }, restore);
          }
        },
          h('span', { class: 'subtab-ico' }, tab.icon || '•'),
          h('span', {}, tab.label || tab.id)
        ))
      );
      return trackSubtabScroll(strip, stripKey);
    }

    // simple titled rows card
    function renderDataCard(title, rows, emptyText = 'Nothing recorded yet.') {
      const list = Array.isArray(rows) ? rows : [];
      return h('div', { class: 'card' },
        h('div', { class: 'hdr-kicker', style: 'margin-bottom:8px' }, title),
        ...(list.length ? list.map(row => h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
          h('strong', {}, String(row.title || row.name || row.label || 'Record')),
          row.meta ? h('div', { class: 'm', style: 'margin-top:3px' }, String(row.meta)) : null,
          row.detail ? h('div', { class: 'm', style: 'margin-top:4px;white-space:pre-wrap' }, String(row.detail)) : null
        )) : [h('div', { class: 'm' }, emptyText)])
      );
    }

    // draws the family tree
    function renderFamilyTreeBoard(S, familyLinks) {
      const links = Array.isArray(familyLinks) ? familyLinks : [];
      const ids = new Set();
      for (const link of links) { if (link?.fromId) ids.add(link.fromId); if (link?.toId) ids.add(link.toId); }
      if (!ids.size) return h('div', { class: 'card' },
        h('div', { class: 'hdr-kicker' }, 'FAMILY TREE VIEW'),
        h('div', { class: 'm' }, 'Add parent-child, spouse or sibling links to build a visual family tree.')
      );
      const parentMap = new Map();
      for (const link of links.filter(x => x?.type === 'parent_child')) {
        if (!parentMap.has(link.toId)) parentMap.set(link.toId, new Set());
        parentMap.get(link.toId).add(link.fromId);
      }
      const spouseMap = new Map();
      for (const link of links.filter(x => x?.type === 'spouse')) {
        if (!spouseMap.has(link.fromId)) spouseMap.set(link.fromId, new Set());
        if (!spouseMap.has(link.toId)) spouseMap.set(link.toId, new Set());
        spouseMap.get(link.fromId).add(link.toId);
        spouseMap.get(link.toId).add(link.fromId);
      }
      const depthMemo = new Map();
      const depthOf = (id, visiting = new Set()) => {
        if (depthMemo.has(id)) return depthMemo.get(id);
        if (visiting.has(id)) return 0; // break malformed cycles safely
        const nextVisiting = new Set(visiting); nextVisiting.add(id);
        const parents = [...(parentMap.get(id) || [])].filter(pid => ids.has(pid));
        const depth = parents.length ? Math.min(8, 1 + Math.max(...parents.map(pid => depthOf(pid, nextVisiting)))) : 0;
        depthMemo.set(id, depth);
        return depth;
      };
      const generations = new Map();
      for (const id of ids) {
        const depth = depthOf(id);
        if (!generations.has(depth)) generations.set(depth, []);
        generations.get(depth).push(id);
      }
      const nameOf = id => socialParticipantName(S, id);
      const node = id => {
        const dossier = S.npcRecords?.[id] || {};
        const parents = [...(parentMap.get(id) || [])].map(nameOf);
        const partners = [...(spouseMap.get(id) || [])].map(nameOf);
        const meta = [dossier.age != null ? `Age ${dossier.age}` : '', dossier.progression || '', dossier.status || (id === 'player' ? 'Protagonist' : '')].filter(Boolean).join(' · ');
        return h('div', { class: 'family-tree-node' + (id === 'player' ? ' player' : '') },
          h('div', { class: 'family-tree-node-name' }, nameOf(id)),
          h('div', { class: 'family-tree-node-meta' }, meta || (id === 'player' ? 'Protagonist' : 'Character')),
          parents.length ? h('div', { class: 'family-tree-node-links' }, `Parent${parents.length > 1 ? 's' : ''}: ${parents.join(', ')}`) : null,
          partners.length ? h('div', { class: 'family-tree-node-links' }, `Partner${partners.length > 1 ? 's' : ''}: ${partners.join(', ')}`) : null
        );
      };
      return h('div', { class: 'card' },
        h('div', { class: 'hdr-kicker' }, 'VISUAL FAMILY TREE'),
        h('div', { class: 'm', style: 'margin:4px 0 10px' }, 'Generations are arranged from older ancestors to descendants. Scroll horizontally on smaller screens. Parent → child direction follows the recorded family links.'),
        h('div', { class: 'family-tree-board' },
          ...[...generations.entries()].sort((a, b) => a[0] - b[0]).map(([depth, members]) => h('div', { class: 'family-tree-generation' },
            h('div', { class: 'family-tree-generation-title' }, depth === 0 ? 'Founding / Unlinked generation' : `Generation ${depth + 1}`),
            h('div', { class: 'family-tree-nodes' }, ...members.sort((a, b) => nameOf(a).localeCompare(nameOf(b))).map(node))
          ))
        )
      );
    }

    // draws one codex category list
    function renderCodexRecordPanel(category, records, title) {
      const rows = (records || []).filter(r => r.category === category).sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
      return h('div', { class: 'card' },
        h('div', { style: 'display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px' },
          h('div', { class: 'hdr-kicker' }, `CUSTOM ${String(title || category).toUpperCase()} RECORDS`),
          h('button', { class: 'btn sm', type: 'button', onclick: () => app.addCodexRecord(category) }, '+ Add')
        ),
        ...(rows.length ? rows.map(record => h('div', { class: 'card elev', style: 'padding:9px 10px;margin-bottom:7px' },
          h('div', { style: 'display:flex;justify-content:space-between;align-items:flex-start;gap:8px' },
            h('strong', {}, record.title || 'Untitled record'),
            h('div', { style: 'display:flex;gap:5px;flex-shrink:0' },
              h('button', { class: 'btn g sm', type: 'button', onclick: () => app.editCodexRecord(record.id) }, 'Edit'),
              h('button', { class: 'btn danger sm', type: 'button', onclick: () => app.deleteCodexRecord(record.id) }, 'Delete')
            )
          ),
          h('div', { class: 'm', style: 'margin-top:3px' }, `${record.subtype || 'General'} · ${record.status || 'Canon'}${record.tags?.length ? ' · ' + record.tags.join(', ') : ''}`),
          record.description ? h('div', { class: 'm', style: 'margin-top:4px;white-space:pre-wrap' }, record.description) : null
        )) : [h('div', { class: 'm' }, 'No custom records in this category yet. Use + Add to create one.')])
      );
    }

    const app = {
      state: normalizeState({}),
      cfg: {
        prov: 'openai',
        url: '',
        key: '',
        model: '',
        narrationModel: '',
        recapModel: '',
        memoryModel: '',
        fetchedModels: [],
        aiName: 'Narrator',
        temperature: 0.8,
        topK: 0,
        topP: 1.0,
        repetitionPenalty: 1.0,
        frequencyPenalty: 0,
        presencePenalty: 0,
        thinkingLevel: 'off',
        thinkingEnabled: false,
        thinkingBudget: 2048,
        maxTokens: 2200,
        recapMaxTokens: 1600,
        memoryMaxTokens: 24000,
        extraMemoryEnabled: true,
        extraMemoryInterval: 3,
        storyVisibleTurns: 30,
        contextTurns: 3,
        storageBackend: 'indexeddb',
        responseLength: 'medium',
        customResponseLength: '',
        customPrompt: '',
        systemPrompts: createDefaultSystemPrompts(),
        themeMode: 'dark',
        genreThemeSync: true,
        accentColor: '',
        fontFamily: 'sans',
        textStyle: 'classic',
        streaming: true,
        fontSize: 15,
        lineHeight: 1.55,
        compactTurns: false,
        showMechanicsLog: true,
        enterToSend: false,
        autoSave: true,
        slotAutosave: true,
        slotAutosaveKeep: 3,
        slotAutosaveActive: false,
        anchorPlayerTurn: true,
        simAdvanceMinutes: 20,
        backgroundSim: true,
        backgroundSimRate: 6,
        maxCatchupDays: 14
      },
      profile: {
        displayName: 'Traveler',
        bio: ''
      },
      tab: 'Story',
      settingsSubtab: 'ai_models',
      storyShowAllTurns: false,
      setupMode: 'basic',
      setupStep: '01',
      statusMode: 'OVERVIEW',
      relSubtab: 'ALL_ROMANTIC',
      archiveMode: 'TIMELINE',
      codexMode: 'LIBRARY',
      atlasMode: 'CHART',
      atlasSelectedPlaceId: '',
      atlasScopePlaceId: '',
      atlasZoom: 1,
      subtabScrollPositions: {},
      draft: '',
      busy: false,
      err: '',
      undoStack: [],











    };

    //@include ai/providers.js

    //@include app/undo-and-lore-save.js

    //@include app/codex-editor.js

    //@include app/npc-social-editor.js

    //@include app/memory-recap.js

    //@include app/lifecycle.js

    //@include app/prompt-and-patch.js

    //@include app/turns.js

    //@include app/save-io.js

    //@include app/settings-popup.js

    //@include app/paint.js
    //@include app/chat-actions.js
    //@include app/dossier-autofill.js
    //@include app/profiles.js
//@include app/cheat-editor.js

    window.app = app;
    app.init();
