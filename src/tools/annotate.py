"""Adds file headers + one-line descriptions above every function/method (idempotent). Comments never go inside bodies."""
import re, os, glob
F = {}
for line in """
isPlaceholderText|true for 'null'/'undefined'/'[object Object]' strings (bad AI/save data)
scrubPlaceholderData|recursively blanks placeholder strings in saves/imports
safeUiText|string-safe value for display; objects and placeholders become ''
notify|shows the bottom toast message for ~2.4s
copyToClipboard|copies text (clipboard API + textarea fallback) and toasts
appendNonNull|appends children, skipping null/false so 'null' text never renders
cl|clamp(value, min, max)
clone|deep copy via JSON (drops functions/undefined)
h|tiny DOM builder h(tag, attrs, ...children); on* attrs become handlers; all UI is built with it
warnStorageQuota|one-time toast when browser storage is full
safeLocalStorageSet|localStorage write that survives quota errors
getStorageSystem|which backend is live: 'idb', 'local' or 'memory'
openIDB|opens/creates the IndexedDB (stores: turns, ents, codex, ...)
idbPut|IndexedDB write, one record
idbPutMany|IndexedDB write, many records in one transaction
idbGet|IndexedDB read by key
idbDel|IndexedDB delete by key
idbAll|IndexedDB read of a whole store
putMany|backend-agnostic bulk write (falls back if IDB fails)
syncMemStoreToBackend|flushes the in-memory fallback store into a newly available backend
put|backend-agnostic write; USE THESE (put/get/del/all), not idb* directly
get|backend-agnostic read
del|backend-agnostic delete
all|backend-agnostic read of every record in a store
getPresetCreationPool|starting bodies/aptitudes/techniques/professions offered for a preset
createDefaultSystemPrompts|default editable system-prompt blocks
normalizeSystemPrompts|cleans a saved prompt list (ids, roles, positions)
getWorld|active world definition for a state (custom config or PRESETS entry); used everywhere
getUIStrings|genre-specific UI wording from GENRE_UI_DICTIONARY
formatClock|in-world minutes -> 'Year N, Day N, HH:MM' using the world's calendar
worldSimHash|stable numeric hash so off-screen sim is deterministic per seed
worldSimFactionKey|slug id for a faction name
worldSimDiplomacyKey|order-independent key for a faction pair
normalizeWorldSimulation|ensures S.worldSim exists with factions, settlements, events, diplomacy
recordWorldChronicle|appends an off-screen event to the world chronicle (capped)
findWorldEventCauses|links a new event to earlier events that plausibly caused it
applyWorldSimConsequence|applies an event's effect to factions/settlements/diplomacy
worldSimPeriod|time-of-day bucket for NPC routines
worldSimScheduledActivity|what an NPC profile normally does in a period
worldSimNpcDecision|seeded choice of an NPC action
npcAgeAt|NPC age at a given world minute
updateNpcAges|refreshes every NPC's age
npcDevelopmentStageIndex|which life stage an NPC is in
simulateNpcDevelopmentTick|advances NPC growth over an interval
simulateSettlementEconomyTick|advances settlement prosperity/economy over an interval
simulateWorldElapsed|MAIN off-screen simulation; runs after each turn for elapsed time. DEBUG: odd world events start here
getAge|protagonist age from birth year and S.t
getStage|current progression stage object + index
xpNeeded|XP required for the next stage
addMilestone|adds a milestone to the timeline (deduped)
relationshipText|coerces a relationship value to clean text
normalizeFamilyRelationshipRecords|repairs family relationship records
normalizeRelationshipRecords|repairs S.rel bond records
normalizeNpcDossiers|repairs NPC dossiers (blank fields stay unknown)
normalizeState|MAIN save loader: fills defaults/migrates old saves. DEBUG: missing field after load -> add default here
getTensionLabel|label for the 0-100 tension value
stableNameSlug|stable id slug from a name
socialParticipantName|display name for a social-link participant id
normalizeSocialLinks|repairs/dedupes the NPC social network
sanitizeCampaignState|final cleanup pass on state before save/export
syncLegacyFamilyLinks|mirrors old family data into social links
syncSpouseRecord|creates/updates a spouse NPC record and link
registerAtlasPlace|adds or updates a place on the Atlas
formatStoryText|turns raw AI text into styled story HTML nodes (paragraphs, dialogue, emphasis)
pickWeighted|weighted random pick
traitMult|XP multiplier from the protagonist's traits
powerRating|combat/power score from stage, attributes, items, techniques
trainTechniques|raises technique mastery from the player's input
readStreamed|parses SSE streams (OpenAI/Anthropic) into text + thinking, calling onDelta. DEBUG: streaming glitches
readJson|response.json() wrapper
estimateStepMins|in-world minutes for a turn: AI patch minutes first, else parsed from player text/keywords
checkPromotion|promotes the stage while XP is enough
awardXP|applies XP with option/trait multipliers and clamps
applyResourceDelta|changes a resource by a clamped amount; unknown ids ignored
applyAttributeDelta|changes an attribute by a clamped amount
sanitizeAIPatch|VALIDATES the AI's patch JSON; every number/string is clamped or whitelisted. DEBUG: AI change ignored -> check here
slimSnap|compact JSON snapshot of state for undo
parseSnap|restores a snapshot and re-normalizes it
num|number or fallback
MECHANIC_LIMITS|hard caps on what one AI patch may change
isPlainRecord|true for plain {} objects
finiteNumber|finite number or fallback
cleanLabel|trimmed, control-char-free, length-capped text
resLabel|display name for a resource id
attrLabel|display name for an attribute id
normalizeCodexRecord|repairs a codex record
codexKindFor|codex kind for a tab/index
promptExtras|extra prompt sections (options, rules) appended to the system prompt
applyOfflineConsequences|offline effects (time, resources) when no AI answers
syncRelationshipsFromTurn|regex-detects bonds/spouses in the text and updates S.rel
generateLocalNarrativeTurn|built-in 'Local Engine' narration used when no model is set
deriveDynamicSuggestions|builds the 4 suggestion chips shown above the input
estimateTokensFromChars|rough token estimate (chars/4)
trimTextToTokenBudget|trims text to a token budget
buildExtraMemorySnapshot|assembles the long-term memory text for the prompt
ensureSetupDraft|makes sure the wizard draft has every field
parseWorldBlueprintJSON|extracts JSON from an AI-built world reply
safeWorldId|safe id from text
applyGeneratedWorldBlueprint|merges an AI world blueprint onto a base preset
generateWorldFromAIOutline|asks the AI to build a world from the outline
makeOptionChips|row of tappable option chips
makeDropdownWithTextInput|text box + picker combo control
renderConsolidatedCreationOptionsCard|wizard card with all creation options
launchCampaignFromDraft|builds the first state from the wizard draft and starts play
renderWizard|draws the whole setup/wizard screen
trackSubtabScroll|remembers a subtab strip's scroll position
renderSubtabStrip|draws a pill tab strip
renderDataCard|simple titled rows card
renderFamilyTreeBoard|draws the family tree
renderCodexRecordPanel|draws one codex category list
readZipEntry|reads one file out of a ZIP (DOCX) with DecompressionStream
splitLoreSections|splits text into titled lore sections by headings/size
jsonDocumentToSections|turns imported JSON into lore sections
extractDocumentText|plain text from md/txt/docx
extractDocumentSections|text -> sections
makeLoreRecords|sections -> lorebook records
classifyImportedSections|decides lore vs canon sections
mergeUniqueLore|merges lore, skipping duplicates
appendUniqueCanon|appends canon text, skipping duplicates
importLoreDocument|entry point for lore/canon document import
""".strip().split('\n'):
    k, v = line.split('|', 1); F[k] = v
M = {}
for line in """
scheduleLoreSave|debounced save of lorebook edits
saveUndoHistory|persists the undo stack
restoreEntities|restores entities from an undo snapshot
addCodexRecord|prompt UI to add a codex record
editCodexRecord|edit a codex record
deleteCodexRecord|delete a codex record
restoreCodex|restore codex from an undo snapshot
addNpcRecord|add an NPC dossier
editNpcDossier|edit an NPC dossier
editNpcDevelopment|edit NPC growth/stage data
recordNpcLifeEvent|log a life event for an NPC
editNpcBond|edit an NPC's bond with the player
addSocialLink|add an NPC-to-NPC link
editSocialLink|edit an NPC link
deleteSocialLink|delete an NPC link
syncExtraMemory|rolls older turns into long-term memory via the AI
generateRecap|asks the AI for a chronicle recap of recent turns
init|STARTUP: loads cfg/state/turns from storage, applies theme, first paint
save|writes state, cfg and profile to storage; call after any state change
applyAppearance|applies theme, text style and font settings to the page
buildPrompt|BUILDS THE AI REQUEST {sys, msgs}. DEBUG: log it to see exactly what the model receives
applyAIPatch|parses the reply's ```patch block, advances time, applies XP/resources/items/bonds. DEBUG: AI changes missing/odd start here
play|ONE TURN: build prompt -> call model (or Local Engine) -> apply patch -> world sim -> save -> repaint
redoLastTurn|undoes and regenerates the last turn
editTurnAndContinue|edits an earlier input and replays from there
exportJSON|downloads the save; the API key is blanked
importJSON|replaces everything with a save file
openSettingsPopup|builds the Settings popup and all its subtabs
paint|redraws the main view for the current tab; call after state changes. DEBUG: blank screen -> check the console
getEffectiveModel|model name for a role (narration/recap/memory), falling back to the main model
fetchAvailableModels|loads the model list from the provider
testModelConnection|sends a tiny test request to check key/URL/model
callTextModel|ONE entry point for all providers (openai-compatible, anthropic, gemini); returns {text, thinking}. DEBUG: 401/CORS/format errors surface here
""".strip().split('\n'):
    k, v = line.split('|', 1); M[k] = v
H = {
'main.js': "Core app file: wizard, render helpers and the `app` object's state fields. Methods live in src/app/*.js and src/ai/providers.js.\nDEBUG: in the browser console, `app.state` (campaign), `app.cfg` (settings), `await app.callTextModel(...)` all work. Errors show in the red overlay.",
'core/util.js': "Tiny shared helpers (clamp, clone, toast, clipboard, DOM builder h). Everything else depends on these.",
'core/storage.js': "Persistence: IndexedDB, falling back to localStorage, then memory. Use put/get/del/all only.\nDEBUG: lost saves -> check getStorageSystem(); quota toast -> warnStorageQuota.",
'data/creation-options.js': "Static option lists for the wizard (bond types, archetypes, starting options, per-preset extras). Data only.",
'data/presets.js': "PRESETS: every genre ruleset (attributes, resources, progression stages, calendar). Add a genre here + a matching entry in genre-ui-dictionary.js.",
'data/genre-ui-dictionary.js': "Per-genre UI wording. Keyed by preset id; falls back to `generic`. Data only.",
'engine/world-sim.js': "Off-screen simulation (factions, diplomacy, settlements, NPC growth) driven by elapsed in-world time. Entry point: simulateWorldElapsed.\nDEBUG: odd world events -> read S.worldSim.events / the chronicle.",
'engine/state.js': "State shape, migrations and normalizers. normalizeState runs on every load; sanitizeCampaignState before saves.\nDEBUG: a field missing after load -> give it a default in normalizeState.",
'engine/mechanics.js': "Game rules and AI-output safety: time estimate, XP/resource math, the patch sanitizer, stream parsing.\nDEBUG: wrong time jumps -> estimateStepMins; AI changes ignored -> sanitizeAIPatch/MECHANIC_LIMITS.",
'engine/narration-support.js': "Offline/local narration, bond detection, suggestion chips, token budgeting and long-term memory text.",
'import/lore-import.js': "Lore/canon document import (md, txt, json, docx) -> lorebook records.",
'ui/story-text.js': "Story text rendering plus the text-style, theme and relationship-flavour lists.",
'ai/providers.js': "AI provider layer attached to `app` via Object.assign. All model traffic goes through callTextModel.\nDEBUG: Settings -> Fetch Models first; 401 = key, CORS error = endpoint blocks browsers.",
'app/undo-and-lore-save.js': "app methods: undo stack and lore autosave.",
'app/codex-editor.js': "app methods: codex record CRUD.",
'app/npc-social-editor.js': "app methods: NPC dossier, development, life events, bonds, social links.",
'app/memory-recap.js': "app methods: long-term memory sync and recaps (AI-backed).",
'app/lifecycle.js': "app methods: init (startup), save, applyAppearance.",
'app/prompt-and-patch.js': "app methods: buildPrompt (what the model sees) and applyAIPatch (what the model's answer changes).",
'app/turns.js': "app methods: play (one turn end-to-end), redo, edit-and-continue.",
'app/save-io.js': "app methods: export/import of full campaign saves.",
'app/settings-popup.js': "app method: the Settings popup UI and every settings subtab.",
'app/paint.js': "app method: paint(), the main renderer for Story, Status, Atlas, World, Codex and Archive.",
}
changed = 0
for path in glob.glob('src/**/*.js', recursive=True):
    rel = path[4:]; L = open(path, encoding='utf-8').read().split('\n'); out = []; in_assign = rel.startswith('app/') or rel == 'ai/providers.js'
    for i, s in enumerate(L):
        m = re.match(r'^    (?:async )?function (\w+)\(', s) or re.match(r'^    const (\w+) = ', s)
        mm = re.match(r'^      (?:async )?(\w+)\(.*\{\s*$', s) if in_assign else None
        txt = (F.get(m.group(1)) if m else None) or (M.get(mm.group(1)) if mm else None)
        if txt:
            ind = re.match(r'\s*', s).group(0); c = f'{ind}// {txt}'
            if not (out and out[-1] == c): out.append(c)
        out.append(s)
    hdr = H.get(rel)
    if hdr:
        block = ['// ' + x for x in hdr.split('\n')] + ['// ' + '-'*60]
        if not (out and out[0] == block[0]): out = block + out
    open(path, 'w', encoding='utf-8').write('\n'.join(out)); changed += 1
print('annotated', changed, 'files')
