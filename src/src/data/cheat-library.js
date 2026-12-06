// Cheat archetype library: ~26 ready-made cheats (systems, spirits in rings, past lives, bloodlines, pocket spaces, time loops...) shared by every preset.
// Picking one in the wizard sets the cheat type, its growth stages and suggested limits; everything stays editable. Preset-specific suggestions still come from preset-creation-schema.js.
// Format: [category, name, suggested limits/cost, growth stages (comma separated)]. DEBUG: a missing archetype -> add a row here.
// ------------------------------------------------------------
    const CHEAT_LIBRARY_CATEGORIES = ['Systems', 'Spirits & Entities', 'Memory & Knowledge', 'Body & Blood', 'Items & Spaces', 'Time & Fate', 'Companions', 'Growth'];
    const CHEAT_LIBRARY = [
      ['Systems', 'Game-Style System Interface', 'Only shows what it has analysed; quests can be harsh or deceptive; points are finite', 'Tutorial, Shop Unlocked, Quest Chains, Admin Access, Sovereign'],
      ['Systems', 'Daily Check-In System', 'Rewards only come from a fixed daily ritual; missing days resets the streak', 'Day One, Weekly Streak, Monthly Streak, Yearly Streak, Eternal Streak'],
      ['Systems', 'Gacha / Summon Shop', 'Currency is rare; results are random; bad pulls cost dearly', 'Common Pulls, Rare Pulls, Epic Pulls, Legendary Pulls, Pity Mastery'],
      ['Systems', 'Skill Copy / Steal', 'Needs sight or contact; copied skills start weak and fade without use', 'Mimic, Replicate, Refine, Fusion, Origin Skill'],
      ['Systems', 'Appraisal Eyes', 'Strains the eyes; high-rank targets resist or sense it', 'Surface Read, Depth Read, Weakness Read, Truth Read, All-Seeing'],
      ['Spirits & Entities', 'Mentor Spirit in a Ring (the Grandpa)', 'The spirit is fading, forgetful or secretive; teaches in riddles; may demand favours', 'Dormant, Whispering, Guiding, Manifest, Ascendant'],
      ['Spirits & Entities', 'Sealed God or Demon Within', 'The seal leaks; every use risks possession or draws hunters', 'Sealed, Cracking, Pact, Bound Power, Unleashed'],
      ['Spirits & Entities', 'Patron Contract / Pact', 'The patron\u2019s price keeps growing; breaking the terms is catastrophic', 'Whisper, Favour, Pact, Champion, Avatar'],
      ['Spirits & Entities', 'Fragment of a Dead Master\u2019s Will', 'Teaches only what the master knew; the master\u2019s enemies hunt you', 'Echo, Lessons, Inheritance, Successor, Heir Complete'],
      ['Memory & Knowledge', 'Past-Life Memories', 'Memories return in fragments; the world differs from what you remember', 'Fragments, Recall, Mastery, Foresight, Complete Memory'],
      ['Memory & Knowledge', 'Future Knowledge (Knows the Plot)', 'Every change breaks your foreknowledge; others may also be reborn', 'Intact Plot, First Deviations, Blind Spots, Off-Script, Unwritten'],
      ['Memory & Knowledge', 'Prophecy Book / Fate Ledger', 'Entries are cryptic and easy to misread; reading costs lifespan or luck', 'Blank Pages, Glimpses, Chapters, Margin Notes, Author'],
      ['Body & Blood', 'Hidden Bloodline', 'Awakening draws attention; power surges are hard to control', 'Dormant, Stirring, Awakened, Pure Blood, Progenitor'],
      ['Body & Blood', 'Unique Constitution / Physique', 'Needs rare conditions to grow; ordinary methods fail or hurt', 'Latent, Partial, Awakened, Perfected, Transcendent'],
      ['Body & Blood', 'Devour / Absorb', 'Absorbed traits can taint you; hunger grows with power', 'Taste, Feed, Digest, Hunger, Devourer'],
      ['Body & Blood', 'Reverse Growth (Weak Becomes Strong)', 'Power appears only under strict inversion conditions; looks like weakness', 'Disguised, Inverted, Rising, Overturn, Paradox'],
      ['Items & Spaces', 'Pocket Dimension / Hidden Space', 'Small at first; time and rules inside are strange; it can be discovered', 'Closet, Garden, Realm, World, Sovereign Domain'],
      ['Items & Spaces', 'Growing Relic / Living Weapon', 'Feeds on specific resources; has a will that may disagree with yours', 'Dull, Awake, Bonded, Evolved, Divine'],
      ['Items & Spaces', 'Cauldron / Forge of Heaven', 'Needs rare materials; products carry its signature', 'Crude, Working, Refined, Heavenly, Origin'],
      ['Time & Fate', 'Time Loop / Rewind', 'Limited rewinds; only you remember; every loop costs something', 'One Rewind, Few Rewinds, Choice Points, Anchor Points, Master of Time'],
      ['Time & Fate', 'Luck / Karma Manipulation', 'Luck debts come due; high-luck targets resist', 'Coincidence, Fortune, Karmic Ledger, Fate Thread, Fate Weaver'],
      ['Time & Fate', 'Dream / Mind Realm', 'Time flows differently; harm there leaves marks; others may intrude', 'Dream Door, Lucid Realm, Training Hall, Mind Palace, Dream Sovereign'],
      ['Companions', 'Beast / Familiar Companion', 'It has needs and a will; its fate is tied to yours', 'Hatchling, Bonded, Evolved, Awakened, Mythic'],
      ['Companions', 'Shadow Double / Clone', 'The double can be killed, hijacked or go rogue; pain is shared', 'Echo, Puppet, Partner, Twin, Autonomous'],
      ['Growth', 'Comprehension Anomaly (Learns Anything)', 'Needs exposure; overload causes breakdown; teachers notice', 'Quick Study, Prodigy, Savant, Sage, Origin Insight'],
      ['Growth', 'Level Up From Anything', 'Progress comes only from unusual activities; ordinary training gives nothing', 'Odd Gains, Steady Gains, Rapid Gains, Overflow, Limitless']
    ].map(([cat, name, limits, stages], i) => ({ id: 'cl' + i, cat, name, limits, stages: stages.split(',').map(s => s.trim()) }));
