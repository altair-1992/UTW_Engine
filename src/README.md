# Universal World Engine — source

Build the single-file game:

    node build.mjs                      # -> dist/Universal_World_Engine.html
    node build.mjs out/uwe_v1_0b.html   # custom output path

Needs Node 18+, no npm install. Version 1.1a. Behavior matches the pre-split v3.9c single file.

## Layout
- src/index.html — page shell; includes styles.css and main.js
- src/styles.css — all CSS
- src/main.js — wizard, render helpers and the `app` object's state fields (methods now live in src/app/)
- src/core/util.js — helpers (h, notify, clipboard, placeholder scrubbing)
- src/core/storage.js — IndexedDB / localStorage / memory store
- src/data/ — creation-options.js, preset-creation-schema.js (per-preset labels, option pools, extra fields, cheat types), presets.js, genre-ui-dictionary.js
- src/engine/ — world-sim.js, state.js (normalizers), mechanics.js (time estimate, AI patch sanitizer, stream reader), narration-support.js (offline narration, memory snapshot)
- src/app/ — the `app` methods, each file an `Object.assign(app, {...})` group: undo-and-lore-save, codex-editor, npc-social-editor, memory-recap, lifecycle, prompt-and-patch, turns, save-io, settings-popup, paint
- src/ai/providers.js — model list / connection test / callTextModel, attached with Object.assign(app, {...})
- src/import/lore-import.js — Markdown / TXT / JSON / DOCX lore import
- src/ui/story-text.js — story text formatting, text styles, extra themes

An `//@include path` line is replaced by that file's contents (nesting works).
Files are concatenated, not imported, so they share one scope and work with
file://. A new file = add it under src/ and put an @include line where it belongs.

## Checking a change
    sh tools/verify.sh
Builds to out.html, syntax-checks it, then (needs Python + Playwright) boots the game,
plays turns, clicks every tab and subtab, opens Settings, runs a mock-AI turn and redo,
and compares every `app` member (name + function source) to tools/sig_baseline.json.
After an intended code change, refresh the baseline:
    python3 tools/check.py out.html save tools/sig_baseline.json
`python3 tools/check_extra.py out.html` also tests streaming (OpenAI + Anthropic), export/import and reload persistence.
tools/move_group.py moves a run of consecutive `app` methods into a new src/app/ file.

## Debugging map (symptom -> where to look)
- Blank screen / red error box -> browser console; `app.paint` (src/app/paint.js)
- AI request fails (401, CORS, bad model) -> src/ai/providers.js, `callTextModel`; Settings -> Fetch Models
- Model sees wrong context -> `app.buildPrompt` (src/app/prompt-and-patch.js)
- Model answer changes nothing / wrong numbers -> `app.applyAIPatch`, `sanitizeAIPatch`, `MECHANIC_LIMITS` (src/engine/mechanics.js)
- Wrong time jumps -> `estimateStepMins` (src/engine/mechanics.js)
- Old save loads wrong -> `normalizeState` (src/engine/state.js)
- Lost saves -> src/core/storage.js, `getStorageSystem`
- Strange off-screen events -> `simulateWorldElapsed` (src/engine/world-sim.js)
Console handles: `app.state`, `app.cfg`, `await app.callTextModel(role, sys, msgs)`.
Every function has a one-line comment above it; every file starts with a purpose + DEBUG header.

## v1.0a changes (chat UI pass)
- Player message appears instantly; spinner while waiting; ▶ send icon (spinner while busy)
- Icons on player chats: edit, copy, regenerate, undo (src/app/paint.js, src/app/chat-actions.js)
- Multi-select suggestion chips (tap to add/remove lines); thinner chip and bottom-button borders; extra gap above composer
- API errors show as a small red popup (tap to dismiss); big error card is opt-in via cfg.errorCard
- Settings -> Appearance: Chat Display Style (classic / bubbles / terminal / novel) and System Message Style (window / banner / plain)
- Tappable NPC and place names with a description popup (src/ui/entity-links.js)
- NPC dossier auto-fill: "✨ Auto" button plus optional background fill per new NPC (src/app/dossier-autofill.js); manual buttons unchanged
- UI tests: python3 tools/check_ui.py out.html

## v1.0b changes
- Scroll position is remembered per tab (no more jump to top); floating ▲/▼ buttons appear only when useful (src/ui/scroll-buttons.js, paint())
- A failed message stays on screen in red with Retry / Edit / Dismiss (play() sets `failedInput`)
- All browser dialogs (prompt/confirm/alert) replaced by in-app dialogs (src/ui/dialogs.js); the NPC dossier editor is now ONE form
- Profiles and save slots: Settings -> Profiles & Saves; export/import a whole profile (src/app/profiles.js)
- Undo back to any of the last 10 turns, restoring time, location, resources, notes, entities, codex (src/app/chat-actions.js `undoToTurn`)
- Idle turns (wait/rest/look around) give ~10% XP/resource gains (`isIdleInput`, MECHANIC_LIMITS.idleGainScale)
- tools/asyncify.mjs: the one-off transform that converted every prompt/confirm/alert call; tools/check_v10b.py tests this version

## v1.1a changes (milestones 1 + 4 of the big update)
- Creation wizard split into UNIVERSAL settings (Genre & Pacing subtab: world name, naming, pacing, difficulty, calendar, multipliers, toggles; same for every preset) and GENRE-SPECIFIC fields (labels, option pools and extra fields per preset from src/data/preset-creation-schema.js). Tab/subtab names are unchanged.
- Optional protagonist Cheat & Secret Inheritance (Identity & Persona subtab, and Basic mode): type, name, effect, limits/cost, growth, stage, secret source, who knows, risk. Saved in `state.char.cheat`, shown and editable on Status -> Overview (src/app/cheat-editor.js), sent to the model every turn; the AI may advance its stage via `cheat: {stage, note}` in the patch.
- Genre-specific extra fields are stored in `state.char.extras` and sent to the model.
- Slot autosave: rotating autosave slots after every finished turn (Settings -> Profiles & Saves; default 3 slots; never changes the active slot; optional also-update-active-slot).
- After a reply the view stays at the player's message for that turn instead of jumping to the end (Settings -> Gameplay toggle `anchorPlayerTurn`; the floating ▼ button still jumps to the latest).
- Settings -> Prompts: collapse / expand, move up / down, Collapse all / Expand all; order within the same placement is the send order.
- Tests: python3 tools/check_v11.py out.html (every preset's creation steps + cheat flow), python3 tools/check_v11b.py out.html (scroll anchor, autosave ring, prompt manager).
- Next (not in this build): rebuild the 12 presets' lore from the ground up, add the 10 new presets, Custom genre blend.

## v1.1b changes (small items, built on the v1.1a source)
- Safe name linking (src/ui/entity-links.js): full names always link; a given name alone links only when unique and never when it is anyone's surname; surnames alone never link; naming order comes from the naming convention (surname-first for Chinese/Korean/Japanese/Vietnamese) or the NPC's own "Name order" field; new "Also known as" field for nicknames/titles; places link by full name only
- Autosave: "every N turns" setting and a best-effort save when the page is hidden or closed (src/app/profiles.js)
- Cheat growth stages are a per-cheat list (editable in the wizard and the cheat editor); the AI can only move the cheat to a listed stage (case-insensitive)
- Cheat library: 26 archetypes in 8 categories (src/data/cheat-library.js) picked from the wizard's cheat card; sets type, stages and suggested limits
- Tests: python3 tools/check_v11bs.py out.html (naming linking across conventions, autosave, cheat library); all older suites still pass

## v1.1c changes (map fix)
- Atlas -> Map View is now an interactive map (src/ui/atlas-map.js): drag to pan, pinch / wheel / ＋ − to zoom, ⌖ fit, 📍 jump to the current location, ✥ move pins (positions saved)
- Nesting: each place's `parentId` defines levels. Double-tap or "Enter ▸" opens a place's own map; breadcrumbs and ⬆ lead back out; each level shows only its children; routes are drawn between siblings; unvisited places are dashed
- "＋ Add inside" on a selected place; Log Locale still has a parent picker
- AI patch: new `locParent` (the container of `loc`); containers are created on the Atlas, containment loops are refused, and the prompt tells the model where the protagonist is ("Throne Chamber (inside Core Hall > Secret Realm > Azure Peaks)")
- Pins with identical coordinates fan out in 2D (nothing saved unless you move a pin); the map follows the protagonist when their location changes
- Tests: python3 tools/check_map.py out.html (the older suites all still pass)

## v1.2 changes (UI foundation, sectioned wizard, unlimited cheat)
- Design tokens (--sp-*, --r-*, --fs-*, --shadow-*) and shared components in src/ui/components.js (uwSection, uwField, uwProgress) + .uw-* CSS. Build every new screen from these so the whole app stays uniform; themes and the per-genre names/icons still apply.
- Basic setup is five collapsible section cards (Protagonist, Origin & Path, Cheat & Secrets, <Genre> Fields, World & Rules) with live one-line summaries, a progress bar, Expand/Collapse all and a sticky Start Campaign bar; the duplicate naming and archetype fields are gone. Advanced and Let AI Build It are unchanged apart from the new tokens.
- Unlimited cheat: no practical caps (fields up to 20,000 characters, Full details up to 200,000), a Full details box in the wizard and editor, live token estimate, optional short version (cheat.summary) with an AI Condense button. Prompt: the short layer is always sent (default 800 tokens); full details are sent when the story mentions the cheat, on turns 1-2, every 10th turn, or always if enabled in Settings (cap 12,000 tokens).
- Tests: python3 tools/check_wizard.py out.html (12 presets, theme contrast report) and tools/check_cheat_full.py out.html; all older suites still pass.

## v1.2a changes (wizard uniformity)
- Advanced steps use the shared components: uniform card with "STEP n/N" and a progress bar, a blueprint summary card, and one sticky action bar (Back / Next / Start Campaign); the button is now "Start Campaign" everywhere
- Let AI Build It is three section cards (Outline, Tone & Depth, Preset & Campaign Options) with progress and a sticky Generate bar
- Fixes: name and outline chips now refresh the section summaries; a failed AI world generation now shows an error popup (the setup screen used to show nothing); repeated genre headings removed from the genre section
- Tests: python3 tools/check_wizard_tabs.py out.html
