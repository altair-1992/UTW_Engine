// PRESETS: every genre ruleset (attributes, resources, progression stages, calendar). Add a genre here + a matching entry in genre-ui-dictionary.js.
// ------------------------------------------------------------
    const PRESETS = {
      blank: {
        id: 'blank',
        name: 'Generic / Custom World',
        genre: 'Custom Narrative & RPG',
        description: 'Clean, genre-neutral foundation for any setting, power system, or campaign style.',
        defaultRules: 'Maintain grounded world consequences, consistent character motivations, and clear cause-and-effect.',
        narrationDirective: 'Narrate with clear cause-and-effect, grounded sensory detail, and distinct character voices tailored to the protagonist’s chosen world and persona.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1000 },
        progression: {
          name: 'Tier',
          baseNeed: 100,
          stages: [
            { name: 'Initiate' }, { name: 'Adept' }, { name: 'Veteran' },
            { name: 'Master' }, { name: 'Grandmaster' }, { name: 'Sovereign' }
          ]
        },
        traits: {
          labelA: 'Innate Aptitude',
          labelB: 'Edge / Flaw',
          optionsA: [
            { id: 'keen_mind', name: 'Keen Mind', mult: 1.15, weight: 10 },
            { id: 'iron_body', name: 'Iron Body', mult: 1.15, weight: 10 },
            { id: 'silver_tongue', name: 'Silver Tongue', mult: 1.1, weight: 10 },
            { id: 'shadow_foot', name: 'Shadow Foot', mult: 1.12, weight: 9 },
            { id: 'relic_sense', name: 'Relic Sense', mult: 1.15, weight: 8 }
          ],
          optionsB: [
            { id: 'relentless', name: 'Relentless Drive', mult: 1.1, weight: 10 },
            { id: 'cautious', name: 'Cautious Planner', mult: 1.05, weight: 10 },
            { id: 'reckless_spark', name: 'Reckless Spark', mult: 1.08, weight: 8 },
            { id: 'oathbound', name: 'Oathbound Heart', mult: 1.1, weight: 9 }
          ]
        },
        attributes: [
          { id: 'might', name: 'Might', base: 10 },
          { id: 'agility', name: 'Agility', base: 10 },
          { id: 'intellect', name: 'Intellect', base: 10 },
          { id: 'will', name: 'Will', base: 10 },
          { id: 'charm', name: 'Charm', base: 10 }
        ],
        resources: [
          { id: 'wealth', name: 'Wealth', start: 50 },
          { id: 'energy', name: 'Stamina', start: 100 },
          { id: 'influence', name: 'Influence', start: 10 }
        ],
        factionRanks: ['Outsider', 'Initiate', 'Member', 'Senior', 'Elder', 'Leader'],
        origins: [
          { name: 'Wanderer', stage: 0, resources: { wealth: 60 } },
          { name: 'Scholar', stage: 0, resources: { wealth: 80 } },
          { name: 'Frontier Guard', stage: 1, resources: { wealth: 40 } },
          { name: 'Merchant Courier', stage: 0, resources: { wealth: 110, influence: 12 } }
        ]
      },
      cultivation: {
        id: 'cultivation',
        name: 'Nine Firmaments Xianxia',
        genre: 'Xianxia / Immortal Cultivation',
        description: 'Refining spiritual essence, tempering physical and Dao foundations, navigating sects and tribulations.',
        defaultRules: 'Heavenly tribulations and realm breakthroughs carry real peril; sect hierarchy, face, and Dao insight shape outcomes.',
        narrationDirective: 'Write in an elevated Xianxia register: evoke spirit-qi tides, meridian circulation, heavenly tribulations, sect face, elder scrutiny, and Dao comprehension.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 34800 },
        progression: {
          name: 'Cultivation Realm',
          baseNeed: 120,
          stages: [
            { name: 'Body Tempering' }, { name: 'Qi Refinement' }, { name: 'Foundation Establishment' },
            { name: 'Core Formation' }, { name: 'Nascent Soul' }, { name: 'Tribulation Saint' },
            { name: 'Immortal Ascension' }
          ]
        },
        traits: {
          labelA: 'Spiritual Root',
          labelB: 'Physique / Constitution',
          optionsA: [
            { id: 'heaven_root', name: 'Heavenly Sword Root', mult: 1.35, weight: 5 },
            { id: 'five_element', name: 'Five-Element Root', mult: 1.05, weight: 12 },
            { id: 'frost_pulse', name: 'Frost Spirit Root', mult: 1.2, weight: 8 },
            { id: 'thunder_vein', name: 'Nine-Thunder Vein', mult: 1.3, weight: 6 },
            { id: 'lotus_heart', name: 'Pure Lotus Spirit Root', mult: 1.22, weight: 8 }
          ],
          optionsB: [
            { id: 'vajra_body', name: 'Vajra Meridian Body', mult: 1.25, weight: 6 },
            { id: 'mortal_vessel', name: 'Mortal Vessel', mult: 1.0, weight: 14 },
            { id: 'alchemy_sense', name: 'Heavenly Pill Nose', mult: 1.2, weight: 8 }
          ]
        },
        attributes: [
          { id: 'physique', name: 'Physique', base: 10 },
          { id: 'comprehension', name: 'Comprehension', base: 10 },
          { id: 'soul', name: 'Soul Force', base: 10 },
          { id: 'dao_affinity', name: 'Dao Affinity', base: 10 }
        ],
        resources: [
          { id: 'spirit_stones', name: 'Spirit Stones', start: 100 },
          { id: 'pills', name: 'Elixirs', start: 3 },
          { id: 'contribution', name: 'Sect Contribution', start: 10 }
        ],
        factionRanks: ['Outer Disciple', 'Inner Disciple', 'Core Disciple', 'True Disciple', 'Elder', 'Grand Elder', 'Sect Sovereign'],
        origins: [
          { name: 'Outer Sect Orphan', stage: 0, resources: { spirit_stones: 50 } },
          { name: 'Fallen Clan Scion', stage: 0, resources: { spirit_stones: 180 } },
          { name: 'Wandering Pill Apprentice', stage: 1, resources: { spirit_stones: 120, pills: 6 } },
          { name: 'Ancient Cave Inheritor', stage: 1, resources: { spirit_stones: 220, pills: 4, contribution: 25 } }
        ]
      },
      murim: {
        id: 'murim',
        name: 'Blood & Blossom Murim',
        genre: 'Murim / Martial Jianghu',
        description: 'Orthodox sects, unorthodox clans, demonic cults, inner Qi meridians, and deadly duelists across the Jianghu.',
        defaultRules: 'Martial prestige and sect grudges travel fast; internal Qi circulation, sword intent, and reputation shape every duel.',
        narrationDirective: 'Write with sharp Murim tension: emphasize inner Qi circulation, martial stance and footwork, sect rivalries, demonic/orthodox factions, and hard-won Jianghu reputation.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 512 },
        progression: {
          name: 'Martial Realm',
          baseNeed: 110,
          stages: [
            { name: 'Peak of Mortal' }, { name: 'First-Rate Master' }, { name: 'Supreme Master' },
            { name: 'Transcendent Realm' }, { name: 'Heavenly Demon / Sword Saint' }
          ]
        },
        traits: {
          labelA: 'Meridian & Art Root',
          labelB: 'Martial Temperament',
          optionsA: [
            { id: 'sword_heart', name: 'Unbroken Sword Heart', mult: 1.3, weight: 8 },
            { id: 'flame_meridian', name: 'Scorching Yang Meridian', mult: 1.2, weight: 10 },
            { id: 'shadow_palm', name: 'Phantom Step & Palm', mult: 1.18, weight: 10 },
            { id: 'iron_bone', name: 'Arhat Iron Bone', mult: 1.2, weight: 9 }
          ],
          optionsB: [
            { id: 'lone_blade', name: 'Lone Blade Way', mult: 1.15, weight: 10 },
            { id: 'sect_heir', name: 'Orthodox Sect Prodigy', mult: 1.12, weight: 9 },
            { id: 'demonic_spark', name: 'Unorthodox Spark', mult: 1.22, weight: 7 }
          ]
        },
        attributes: [
          { id: 'inner_qi', name: 'Inner Qi', base: 10 },
          { id: 'sword_art', name: 'Martial Technique', base: 10 },
          { id: 'agility', name: 'Footwork & Reflex', base: 10 },
          { id: 'jianghu_fame', name: 'Jianghu Presence', base: 10 }
        ],
        resources: [
          { id: 'taels', name: 'Silver Taels', start: 120 },
          { id: 'healing_pills', name: 'Qi & Wound Pills', start: 4 },
          { id: 'fame', name: 'Renown', start: 10 }
        ],
        factionRanks: ['Disciple', 'Warrior', 'Elder Guard', 'Hall Master', 'Sect Lord', 'Murim Supreme'],
        origins: [
          { name: 'Disgraced Sect Disciple', stage: 0, resources: { taels: 70, healing_pills: 3 } },
          { name: 'Hidden Sword Clan Heir', stage: 1, resources: { taels: 240, fame: 20 } },
          { name: 'Tavern Blade Drifter', stage: 0, resources: { taels: 140, healing_pills: 5 } }
        ]
      },
      wuxia: {
        id: 'wuxia',
        name: 'Rivers, Lakes & Chivalry (Wuxia)',
        genre: 'Wuxia / Chivalric Martial Arts',
        description: 'Wandering swordsmen, chivalric oaths, mist-veiled inns, bamboo groves, and clan honor across rivers and mountains.',
        defaultRules: 'Honor, sworn brotherhood/sisterhood, and chivalric deeds matter; lightness arts and blade craft shine in fluid duels.',
        narrationDirective: 'Write with lyrical Wuxia warmth and poise: highlight misty inns, mountain trails, lightness steps, blade artistry, sworn oaths, and chivalric honor.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 907 },
        progression: {
          name: 'Heroic Standing',
          baseNeed: 100,
          stages: [
            { name: 'Wandering Novice' }, { name: 'Known Blade' }, { name: 'Renowned Hero' },
            { name: 'Grand Swordmaster' }, { name: 'Living Legend' }
          ]
        },
        traits: {
          labelA: 'Chivalric Gift',
          labelB: 'Wandering Trait',
          optionsA: [
            { id: 'wind_step', name: 'Gale Lightness Art', mult: 1.2, weight: 10 },
            { id: 'flow_blade', name: 'Flowing River Saber', mult: 1.18, weight: 10 },
            { id: 'keen_ear', name: 'Wind-Listening Sense', mult: 1.15, weight: 9 }
          ],
          optionsB: [
            { id: 'sworn_oath', name: 'Unbreakable Oath', mult: 1.15, weight: 10 },
            { id: 'wine_poet', name: 'Carefree Swordsman', mult: 1.1, weight: 10 }
          ]
        },
        attributes: [
          { id: 'swordplay', name: 'Blade & Arts', base: 10 },
          { id: 'lightness', name: 'Lightness & Speed', base: 10 },
          { id: 'chivalry', name: 'Chivalry & Wit', base: 10 }
        ],
        resources: [
          { id: 'silver', name: 'Silver Ingots', start: 90 },
          { id: 'herbs', name: 'Mountain Herbs', start: 4 },
          { id: 'renown', name: 'Chivalry Renown', start: 15 }
        ],
        factionRanks: ['Wayfarer', 'Sworn Blade', 'Clan Elder', 'Master of the Grove', 'Grand Hero'],
        origins: [
          { name: 'Wandering Swordsman', stage: 0, resources: { silver: 90, renown: 15 } },
          { name: 'Last Heir of a Fallen School', stage: 1, resources: { silver: 150, herbs: 5 } },
          { name: 'Border Inn Protector', stage: 0, resources: { silver: 120, renown: 20 } }
        ]
      },
      hunter_gate: {
        id: 'hunter_gate',
        name: 'Awakened Hunters & Gates',
        genre: 'Urban Fantasy / Hunter & Dungeon Gates',
        description: 'Modern Earth transformed by dimensional Gates, mana-awakened Hunters, Guild politics, and Monarch threats.',
        defaultRules: 'Gates open unpredictably in cities and must be cleared before a Dungeon Break occurs; Guilds compete for mining and raid rights.',
        narrationDirective: 'Narrate with modern urban-action immediacy: blend city streets, mana density, Hunter ranks, raid parties, Guild politics, and looming Dungeon Break danger.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2026 },
        progression: {
          name: 'Hunter Rank',
          baseNeed: 100,
          stages: [
            { name: 'E-Rank Awakened' }, { name: 'D-Rank Hunter' }, { name: 'C-Rank Hunter' },
            { name: 'B-Rank Elite' }, { name: 'A-Rank Strike Leader' }, { name: 'S-Rank National Asset' },
            { name: 'Transcendent Sovereign' }
          ]
        },
        traits: {
          labelA: 'Awakening Class',
          labelB: 'System Blessing',
          optionsA: [
            { id: 'Fighter', name: 'Vanguard Fighter', mult: 1.0, weight: 30 },
            { id: 'Assassin', name: 'Shadow Assassin', mult: 1.1, weight: 22 },
            { id: 'Mage', name: 'Elemental Mage', mult: 1.1, weight: 22 },
            { id: 'Healer', name: 'Support / Healer', mult: 1.0, weight: 16 },
            { id: 'Necromancer', name: 'Sovereign / Summoner', mult: 1.4, weight: 10 },
            { id: 'Ranger', name: 'Longshot Ranger', mult: 1.12, weight: 14 }
          ],
          optionsB: [
            { id: 'Standard', name: 'Fixed Awakening', mult: 0.9, weight: 60 },
            { id: 'Player', name: 'System Player', mult: 1.5, weight: 20 },
            { id: 'Regressor', name: 'Timeline Regressor', mult: 1.6, weight: 12 },
            { id: 'MonarchVessel', name: 'Monarch Vessel', mult: 1.8, weight: 8 }
          ]
        },
        attributes: [
          { id: 'strength', name: 'Strength', base: 10 },
          { id: 'agility', name: 'Agility', base: 10 },
          { id: 'sense', name: 'Perception', base: 10 },
          { id: 'mana', name: 'Mana Capacity', base: 10 }
        ],
        resources: [
          { id: 'credits', name: 'Guild Credits ($)', start: 500 },
          { id: 'mana_cores', name: 'Mana Cores', start: 0 },
          { id: 'reputation', name: 'Association Fame', start: 5 }
        ],
        factionRanks: ['Porter', 'Strike Member', 'Vice-Master', 'Guild Master', 'National Authority'],
        origins: [
          { name: 'Bottom-rung E-Rank porter', stage: 0, resources: { credits: 200 } },
          { name: 'Double-Dungeon Survivor', stage: 0, resources: { credits: 300, mana_cores: 1 } },
          { name: 'Major Guild Trainee', stage: 1, resources: { credits: 1500, reputation: 15 } },
          { name: 'Solo Red-Gate Survivor', stage: 1, resources: { credits: 900, mana_cores: 2, reputation: 12 } }
        ]
      },
      tower_climbing: {
        id: 'tower_climbing',
        name: 'The Infinite Spire (Tower Climbing)',
        genre: 'Tower Climbing / Floor Trials',
        description: 'Ascend a colossal tower of floors with unique trial rules, Floor Guardians, and Constellation sponsors.',
        defaultRules: 'Every floor is governed by a test that rewards strategy, role synergy, and adaptability alongside raw strength.',
        narrationDirective: 'Narrate with high-stakes trial drama: frame scenes around floor test rules, team roles, guardian mechanics, Constellation reactions, and climbing momentum.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1 },
        progression: {
          name: 'Tower Tier',
          baseNeed: 110,
          stages: [
            { name: 'Tutorial Climber (F1–F10)' }, { name: 'Regular Climber (F11–F30)' },
            { name: 'Elite Regular (F31–F60)' }, { name: 'Upper Contender (F61–F99)' },
            { name: 'Floor 100 Ranker' }, { name: 'High Ranker' }
          ]
        },
        traits: {
          labelA: 'Climber Position',
          labelB: 'Constellation / Stigma',
          optionsA: [
            { id: 'Fisherman', name: 'Frontline Fisherman', mult: 1.1, weight: 28 },
            { id: 'WaveController', name: 'Wave Controller', mult: 1.2, weight: 24 },
            { id: 'LightBearer', name: 'Tactician / Light Bearer', mult: 1.1, weight: 22 },
            { id: 'SpearBearer', name: 'Long-Range Spear Bearer', mult: 1.15, weight: 18 },
            { id: 'Irregular', name: 'Unchosen Irregular', mult: 1.6, weight: 8 }
          ],
          optionsB: [
            { id: 'None', name: 'Unsponsored Climber', mult: 0.95, weight: 45 },
            { id: 'MartialGod', name: 'Sword Saint Sponsor', mult: 1.35, weight: 25 },
            { id: 'Trickster', name: 'Fable Trickster Sponsor', mult: 1.4, weight: 20 }
          ]
        },
        attributes: [
          { id: 'combat', name: 'Combat Arts', base: 10 },
          { id: 'shinsu', name: 'Tower Essence', base: 10 },
          { id: 'wits', name: 'Trial Strategy', base: 10 },
          { id: 'divinity', name: 'Sponsor Favor', base: 10 }
        ],
        resources: [
          { id: 'tower_coins', name: 'Tower Points', start: 100 },
          { id: 'karma', name: 'Tower Karma', start: 10 }
        ],
        factionRanks: ['Challenger', 'Regular', 'Team Leader', 'Ranker', 'High Ranker'],
        origins: [
          { name: 'Tutorial Survivor', stage: 0, resources: { tower_coins: 150 } },
          { name: 'Tower-born Scion', stage: 1, resources: { tower_coins: 600, karma: 20 } },
          { name: 'Gate-Breaker Irregular', stage: 0, resources: { tower_coins: 100 } }
        ]
      },
      isekai: {
        id: 'isekai',
        name: 'Reincarnated in Sword & Magic (Isekai)',
        genre: 'Isekai / Reincarnation & Noble Fantasy',
        description: 'Reborn into another world of mana circles, royal academies, frontier domains, and noble house politics.',
        defaultRules: 'Noble factions, succession crises, and resource stewardship shape long-term power as much as sword and spell.',
        narrationDirective: 'Narrate with lively otherworld fantasy and court intrigue: weave together mana circles and aura arts, noble etiquette, faction politics, and clever adaptation.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 842 },
        progression: {
          name: 'Circle / Aura Tier',
          baseNeed: 100,
          stages: [
            { name: 'Apprentice / 1st Circle' }, { name: '2nd–3rd Circle / Aura User' },
            { name: '4th–5th Circle / Sword Expert' }, { name: '6th–7th Circle / Sword Master' },
            { name: '8th Circle Archmage' }, { name: '9th Circle / Demigod' }
          ]
        },
        traits: {
          labelA: 'Otherworld Gift',
          labelB: 'Elemental Affinity',
          optionsA: [
            { id: 'PastMemories', name: 'Past-Life Memories', mult: 1.05, weight: 35 },
            { id: 'Appraisal', name: 'All-Seeing Appraisal', mult: 1.35, weight: 25 },
            { id: 'NovelKnowledge', name: 'Original Foreknowledge', mult: 1.3, weight: 20 },
            { id: 'SummonPact', name: 'Spirit Summoner Pact', mult: 1.28, weight: 16 }
          ],
          optionsB: [
            { id: 'Single', name: 'Single Element', mult: 1.0, weight: 50 },
            { id: 'Dual', name: 'Dual Element', mult: 1.25, weight: 30 },
            { id: 'AllElement', name: 'Omni-Elemental', mult: 1.5, weight: 12 }
          ]
        },
        attributes: [
          { id: 'swordsmanship', name: 'Aura & Swordplay', base: 10 },
          { id: 'magic', name: 'Mana Circle Mastery', base: 10 },
          { id: 'intrigue', name: 'Noble Etiquette & Intrigue', base: 10 },
          { id: 'craft', name: 'Crafting & Foreknowledge', base: 12 }
        ],
        resources: [
          { id: 'gold', name: 'Imperial Gold Crowns', start: 100 },
          { id: 'renown', name: 'House Prestige', start: 10 }
        ],
        factionRanks: ['Retainer', 'Academy Scholar', 'Knight / Baron', 'Duke / Archmage', 'Grand Chancellor'],
        origins: [
          { name: 'Disgraced Frontier Baron Heir', stage: 0, resources: { gold: 80, renown: 5 } },
          { name: 'Doomed Academy Scion', stage: 1, resources: { gold: 400, renown: 25 } },
          { name: 'Reborn Commoner Prodigy', stage: 0, resources: { gold: 40 } },
          { name: 'Villain / Villainess Heir', stage: 1, resources: { gold: 320, renown: 20 } }
        ]
      },
      medieval: {
        id: 'medieval',
        name: 'Iron & Crown (Low-Fantasy Medieval)',
        genre: 'Historical / Low-Fantasy Medieval',
        description: 'Gritty feudal kingdoms, knightly orders, mercenary companies, succession wars, and trade guilds.',
        defaultRules: 'Steel, winter logistics, oaths, marriage alliances, and reputation along trade roads decide the fate of houses.',
        narrationDirective: 'Narrate with grounded medieval realism: emphasize weather and road logistics, steel and shield craft, feudal oaths, heraldry, and political leverage.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 1347 },
        progression: {
          name: 'Social & Martial Standing',
          baseNeed: 100,
          stages: [
            { name: 'Freeman / Squire' }, { name: 'Sworn Knight / Guild Master' },
            { name: 'Landed Baron / Captain' }, { name: 'Earl / Count' },
            { name: 'Duke / Warden' }, { name: 'Sovereign Monarch' }
          ]
        },
        traits: {
          labelA: 'Birthright & Vocation',
          labelB: 'Temperament',
          optionsA: [
            { id: 'HedgeKnight', name: 'Landless Hedge Knight', mult: 1.1, weight: 30 },
            { id: 'MerchantGuild', name: 'Guild Factor / Merchant', mult: 1.1, weight: 25 },
            { id: 'BastardNoble', name: 'Noble Bastard', mult: 1.2, weight: 20 },
            { id: 'SiegeEngineer', name: 'Master Siege & Bolt Smith', mult: 1.15, weight: 15 }
          ],
          optionsB: [
            { id: 'Pragmatic', name: 'Pragmatic & Shrewd', mult: 1.1, weight: 40 },
            { id: 'Chivalrous', name: 'Chivalrous & Inspiring', mult: 1.1, weight: 30 },
            { id: 'Ruthless', name: 'Ruthless & Feared', mult: 1.2, weight: 20 }
          ]
        },
        attributes: [
          { id: 'martial', name: 'Martial Prowess', base: 10 },
          { id: 'stewardship', name: 'Stewardship & Trade', base: 10 },
          { id: 'diplomacy', name: 'Diplomacy & Rhetoric', base: 10 },
          { id: 'intrigue', name: 'Spycraft & Intrigue', base: 10 }
        ],
        resources: [
          { id: 'silver', name: 'Silver Pennies', start: 120 },
          { id: 'gold_florins', name: 'Gold Florins', start: 5 },
          { id: 'levies', name: 'Men-at-Arms', start: 4 }
        ],
        factionRanks: ['Squire / Apprentice', 'Sworn Knight', 'Captain / Factor', 'Lord / Master', 'High Lord'],
        origins: [
          { name: 'Squire after a border skirmish', stage: 0, resources: { silver: 60, levies: 1 } },
          { name: 'Youngest son of a Baron', stage: 1, resources: { silver: 250, gold_florins: 8, levies: 6 } },
          { name: 'Free Company Lieutenant', stage: 1, resources: { silver: 180, levies: 12 } }
        ]
      },
      post_apocalyptic: {
        id: 'post_apocalyptic',
        name: 'Rust & Ash Wastes (Post-Apocalyptic)',
        genre: 'Post-Apocalyptic / Survival & Salvage',
        description: 'Scorched highways, sunken vaults, raider warlords, rare clean water/fuel, and fragile frontier settlements.',
        defaultRules: 'Scarcity, radiation/hazards, and faction alliances dictate survival; every expedition is a calculated gamble.',
        narrationDirective: 'Narrate with gritty wasteland survival realism: foreground scarcity of fuel/water/ammo, environmental hazards, makeshift gear, and tense settlement alliances.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2148 },
        progression: {
          name: 'Wasteland Tier',
          baseNeed: 100,
          stages: [
            { name: 'Scrap Drifter' }, { name: 'Road Scavenger' }, { name: 'Ruin Runner' },
            { name: 'Warlord / Haven Warden' }, { name: 'Wasteland Legend' }
          ]
        },
        traits: {
          labelA: 'Wasteland Specialty',
          labelB: 'Survival Edge',
          optionsA: [
            { id: 'tinker', name: 'Scrap Tinker & Jury-Rigger', mult: 1.2, weight: 10 },
            { id: 'tracker', name: 'Ash Tracker & Marksman', mult: 1.15, weight: 10 },
            { id: 'medic', name: 'Field Medic & Chem-Brewer', mult: 1.15, weight: 9 }
          ],
          optionsB: [
            { id: 'iron_gut', name: 'Cast-Iron Stomach', mult: 1.15, weight: 10 },
            { id: 'cold_nerve', name: 'Cold Wasteland Nerve', mult: 1.15, weight: 9 }
          ]
        },
        attributes: [
          { id: 'grit', name: 'Grit & Endurance', base: 10 },
          { id: 'scavenging', name: 'Salvage & Tech', base: 10 },
          { id: 'aim', name: 'Marksmanship & Reflex', base: 10 },
          { id: 'streetwise', name: 'Wasteland Streetwise', base: 10 }
        ],
        resources: [
          { id: 'scrap', name: 'Scrap & Parts', start: 80 },
          { id: 'rations', name: 'Rations & Water', start: 12 },
          { id: 'fuel', name: 'Fuel Cells', start: 5 }
        ],
        factionRanks: ['Drifter', 'Scavenger', 'Outrider', 'Quartermaster', 'Haven Chief'],
        origins: [
          { name: 'Bunker Outcast', stage: 0, resources: { scrap: 60, rations: 14 } },
          { name: 'Convoy Mechanic', stage: 1, resources: { scrap: 150, rations: 10, fuel: 8 } },
          { name: 'Ruin Diver', stage: 0, resources: { scrap: 110, rations: 8, fuel: 4 } }
        ]
      },
      grimdark: {
        id: 'grimdark',
        name: 'Shattered Sun & Ash (Grimdark)',
        genre: 'Grimdark / Bleak Warfare & Cursed Relics',
        description: 'Endless attrition wars, blighted provinces, ruthless orders, and ancient relics that demand a heavy price.',
        defaultRules: 'Power carries steep costs; betrayal, blight, and bleak compromises shape the world unless forged by iron will.',
        narrationDirective: 'Narrate with heavy grimdark atmosphere: emphasize bleak attrition, ash and blight, moral trade-offs, ruthless factions, and relics that exact a real toll.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 666 },
        progression: {
          name: 'Bleak Rank',
          baseNeed: 115,
          stages: [
            { name: 'Ash Conscript' }, { name: 'Battle-Scarred Veteran' }, { name: 'Dread Captain' },
            { name: 'Ashen Sovereign' }
          ]
        },
        traits: {
          labelA: 'Grim Mark',
          labelB: 'Bleak Conviction',
          optionsA: [
            { id: 'ash_brand', name: 'Ashen Brand', mult: 1.25, weight: 8 },
            { id: 'iron_oath', name: 'Unforgiving Iron Oath', mult: 1.15, weight: 10 }
          ],
          optionsB: [
            { id: 'unbroken', name: 'Unbroken Will', mult: 1.2, weight: 9 },
            { id: 'cold_blade', name: 'Merciless Precision', mult: 1.15, weight: 9 }
          ]
        },
        attributes: [
          { id: 'ferocity', name: 'Ferocity & Arms', base: 11 },
          { id: 'endurance', name: 'Endurance', base: 11 },
          { id: 'cunning', name: 'Cunning & Dread', base: 10 }
        ],
        resources: [
          { id: 'war_crowns', name: 'War Crowns', start: 90 },
          { id: 'supplies', name: 'Bandages & Pitch', start: 8 }
        ],
        factionRanks: ['Conscript', 'Cutthroat', 'Flag-Bearer', 'War-Lord'],
        origins: [
          { name: 'Penitent Trench Blade', stage: 0, resources: { war_crowns: 50, supplies: 10 } },
          { name: 'Border Bastion Survivor', stage: 1, resources: { war_crowns: 160, supplies: 12 } }
        ]
      },
      urban_fantasy: {
        id: 'urban_fantasy',
        name: 'Veil of Neon & Night (Urban Fantasy)',
        genre: 'Urban Fantasy / Hidden Arcana & Night Courts',
        description: 'Hidden covens, spirit pacts, leyline wards, and nocturnal politics beneath modern city lights.',
        defaultRules: 'The Veil hides magic from ordinary mortals; blood pacts, spirit favors, and ward territory shape night affairs.',
        narrationDirective: 'Narrate with moody nocturnal urban fantasy: contrast modern streets and neon with hidden leylines, spirit bargains, coven politics, and keeping the Veil intact.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2026 },
        progression: {
          name: 'Veil Initiation',
          baseNeed: 100,
          stages: [
            { name: 'Veil Initiate' }, { name: 'Ward Adept' }, { name: 'Court Arbiter' },
            { name: 'Arch-Mage / Night Regent' }
          ]
        },
        traits: {
          labelA: 'Arcane Tradition',
          labelB: 'Night Affinity',
          optionsA: [
            { id: 'sigil_craft', name: 'Sigil & Ward Craft', mult: 1.2, weight: 10 },
            { id: 'spirit_bond', name: 'Spirit & Shadow Pact', mult: 1.2, weight: 9 },
            { id: 'blood_rite', name: 'Crimson Rite', mult: 1.22, weight: 7 }
          ],
          optionsB: [
            { id: 'silver_tongue_uv', name: 'Court Diplomacy', mult: 1.12, weight: 10 },
            { id: 'veil_sight', name: 'Veil Sight', mult: 1.15, weight: 9 }
          ]
        },
        attributes: [
          { id: 'arcana', name: 'Arcana & Rituals', base: 10 },
          { id: 'agility', name: 'Evasion & Stealth', base: 10 },
          { id: 'influence', name: 'Court & Street Pull', base: 10 }
        ],
        resources: [
          { id: 'cash', name: 'Cash & Favors ($)', start: 600 },
          { id: 'aether', name: 'Aether Shards', start: 3 }
        ],
        factionRanks: ['Initiate', 'Enforcer', 'Ward Keeper', 'Regent'],
        origins: [
          { name: 'Midnight Courier', stage: 0, resources: { cash: 500, aether: 2 } },
          { name: 'Fallen Coven Scion', stage: 1, resources: { cash: 1200, aether: 5 } }
        ]
      },
      scifi: {
        id: 'scifi',
        name: 'Starlight Frontier (Sci-Fi / Cyber)',
        genre: 'Sci-Fi / Cybernetic Frontier',
        description: 'High-tech sectors, corporate syndicates, neural implants, starships, and tactical operations.',
        defaultRules: 'Cyberware heat, credit burn, and faction surveillance matter; tactical preparation outperforms reckless rushes.',
        narrationDirective: 'Narrate with crisp sci-fi & cybernetic precision: highlight telemetry, neural/implant feedback, syndicate leverage, sector hazards, and tactical trade-offs.',
        calendar: { minutesPerDay: 1440, daysPerYear: 365, startYear: 2384 },
        progression: {
          name: 'Clearance & Augmentation Tier',
          baseNeed: 110,
          stages: [
            { name: 'Street / Cadet' }, { name: 'Field Operative' },
            { name: 'Chrome Specialist' }, { name: 'Vanguard Commander' }, { name: 'Sector Apex' }
          ]
        },
        traits: {
          labelA: 'Neural / Bio Baseline',
          labelB: 'Field Specialty',
          optionsA: [
            { id: 'synapse_link', name: 'Low-Latency Synapse', mult: 1.2, weight: 9 },
            { id: 'subdermal_weave', name: 'Subdermal Mesh', mult: 1.15, weight: 10 },
            { id: 'optic_suite', name: 'Tactical Ballistic Optics', mult: 1.15, weight: 9 }
          ],
          optionsB: [
            { id: 'netrunner', name: 'Netrunner Instinct', mult: 1.15, weight: 9 },
            { id: 'marksman', name: 'Ballistic Precision', mult: 1.1, weight: 10 },
            { id: 'smuggler', name: 'Smuggler & Pilot', mult: 1.15, weight: 8 }
          ]
        },
        attributes: [
          { id: 'reflex', name: 'Reflex', base: 10 },
          { id: 'tech', name: 'Tech', base: 10 },
          { id: 'cool', name: 'Cool', base: 10 }
        ],
        resources: [
          { id: 'credits', name: 'Credits', start: 500 },
          { id: 'cells', name: 'Power Cells', start: 10 }
        ],
        factionRanks: ['Contractor', 'Operative', 'Handler', 'Director', 'Syndicate Lead'],
        origins: [
          { name: 'Undercity Courier', stage: 0, resources: { credits: 450 } },
          { name: 'Ex-Corporate Analyst', stage: 1, resources: { credits: 900 } },
          { name: 'Deep-Space Salvager', stage: 1, resources: { credits: 650, cells: 15 } }
        ]
      }
    };
