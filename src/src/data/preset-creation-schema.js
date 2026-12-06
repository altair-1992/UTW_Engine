// Per-preset CREATION SCHEMA: preset-specific labels, option pools, extra fields and cheat types used by the wizard.
// Universal settings (naming, pacing, difficulty, calendar, multipliers) are NOT here; they are identical for every preset.
// Add a preset here (same id as in presets.js) to give it its own field labels and extras. Missing keys fall back to _default.
// DEBUG: a field label/option looks generic -> check this file for the preset id; extras are stored in draft.extras / char.extras.
// ------------------------------------------------------------
    const CHEAT_DEFAULT_STAGES = ['Dormant', 'Stirring', 'Awakened', 'Mastered', 'Transcendent'];

    const PRESET_CREATION_SCHEMA = {
      _default: {
        labels: { body: 'Starting Body', aptitude: 'Starting Aptitude', technique: 'Starting Technique', profession: 'Profession', gear: 'Starting Relic / Gear', origin: 'Starting Origin', faction: 'Faction / Sect / Guild', rank: 'Starting Rank', house: 'Clan / House / Crew Name (Custom)', bond: 'Notable Connection (Custom)', venture: 'Starting Venture / Domain (Custom)', region: 'Starting Region / Sector', place: 'Starting Landmark / Node', hook: 'Opening Scene & Hook (Select Starter or Type Custom)' },
        gear: ['Twin Blades', 'Arcane Seal', 'Scholar Ledger', 'Concealed Dagger', 'Traveler\u2019s Satchel'],
        factions: ['Unaffiliated', 'Independent Guild', 'Frontier Order', 'Shadow Syndicate'],
        hooks: ['Arrive at dawn just as local tensions boil over.', 'Receive an urgent summon or hidden lead at the gate.', 'Step out of quiet preparation into a shifting world.'],
        ambitions: ['Carve an unshakable place in the world', 'Uncover the hidden truth behind the realm', 'Build an independent faction & stronghold', 'Master the highest pinnacle of power'],
        temperaments: ['Measured & Observant', 'Sharp-Tongued & Bold', 'Quiet & Ruthless', 'Warm & Unyielding'],
        archetypes: null,
        cheatTypes: ['Hidden Bloodline / Inheritance', 'Mysterious Artifact', 'Memories of a Past Life', 'Interface / System Window', 'Patron Whisper', 'Forbidden Talent'],
        cheatHint: 'An unfair advantage, hidden power or secret legacy. Optional. The narrator will respect its limits and cost.',
        extras: []
      },

      blank: {
        extras: [
          { id: 'edge', step: '03', label: 'Signature Edge', type: 'select', options: ['Quick Learner', 'Lucky Streak', 'Unusual Stamina', 'Photographic Memory', 'Natural Leader'], def: 'Quick Learner' },
          { id: 'driver', step: '06', label: 'What Drives You Forward', type: 'select', options: ['Debt', 'Revenge', 'Curiosity', 'Duty', 'Ambition', 'Protecting Someone'], def: 'Curiosity' }
        ]
      },

      cultivation: {
        labels: { body: 'Physique / Constitution', aptitude: 'Spiritual Root', technique: 'Starting Cultivation Art', profession: 'Path / Role', gear: 'Starting Treasure', origin: 'Sect Background', faction: 'Sect / Clan / Pavilion', rank: 'Sect Standing', house: 'Clan / Lineage Name', bond: 'Master / Dao Companion / Rival', venture: 'Cave Abode / Pill Shop / Spirit Field', region: 'Starting Realm / Mountain', place: 'Starting Hall / Peak', hook: 'Opening Scene' },
        gear: ['Spirit Jade Pendant', 'Rusted Flying Sword', 'Tattered Cultivation Manual', 'Storage Ring (Nearly Empty)', 'Beast-Hide Talisman Pouch'],
        factions: ['Unaffiliated Rogue Cultivator', 'Azure Cloud Sect (Outer Court)', 'Heavenly Pill Pavilion', 'Fallen Clan Remnant', 'Demonic Path Hidden Cell'],
        hooks: ['The sect entrance exam ends in disaster and you are the only one who understands why.', 'A dying elder presses a strange object into your hands and begs you to leave.', 'Your breakthrough attempt draws a heavenly tribulation far too early.'],
        ambitions: ['Reach immortality and defy fate', 'Avenge a destroyed clan', 'Protect mortal kin from the immortal world', 'Seek the origin of the Dao'],
        temperaments: ['Patient & Calculating', 'Righteous & Stubborn', 'Ruthless When Cornered', 'Carefree Yet Sharp'],
        cheatTypes: ['Ancestor Spirit in a Ring', 'Sealed Ancient Bloodline', 'Memory of a Past Immortal Life', 'Dao Comprehension Anomaly', 'Mysterious Artifact (cauldron / pagoda / jade)', 'Time-Dilated Pocket Realm', 'Heaven-Defying Fate (karma luck)'],
        cheatHint: 'Cultivation protagonists often carry a hidden treasure, ancestor or fated inheritance. Define what it grants, what it costs, and who must never find out.',
        extras: [
          { id: 'rootGrade', step: '03', label: 'Root Grade', type: 'select', options: ['Mortal Trash Root', 'Common Dual Root', 'Rare Single Root', 'Heaven-Grade Root', 'Chaotic Mixed Root'], def: 'Common Dual Root' },
          { id: 'daoPath', step: '05', label: 'Dao Path Inclination', type: 'select', options: ['Sword', 'Alchemy', 'Formation Arrays', 'Body Tempering', 'Righteous Dao', 'Demonic Dao', 'Undecided'], def: 'Undecided' },
          { id: 'sectStance', step: '06', label: 'Allegiance Stance', type: 'select', options: ['Orthodox', 'Unorthodox', 'Rogue', 'Hidden Spy'], def: 'Orthodox' }
        ]
      },

      murim: {
        labels: { body: 'Martial Frame', aptitude: 'Martial Gift', technique: 'Starting Martial Art', profession: 'Role in the Jianghu', gear: 'Starting Weapon / Manual', origin: 'Martial Background', faction: 'Sect / Clan / Alliance', rank: 'Standing', house: 'Family / Clan Name', bond: 'Sworn Brother / Master / Rival', venture: 'Dojang / Inn / Medicine Shop', region: 'Starting Province', place: 'Starting Location', hook: 'Opening Scene' },
        gear: ['Plain Iron Sword', 'Torn Sword Manual Page', 'Poison Needle Roll', 'Heirloom Blade (Chipped)', 'Sect Token'],
        factions: ['Unaffiliated Wanderer', 'Orthodox Alliance Branch', 'Unorthodox Sect', 'Demonic Cult (Hidden)', 'Merchant Escort Bureau'],
        hooks: ['You wake in the body of a disgraced young master the night before his sect expels him.', 'A rival sect burns your school and you survive because of one forbidden manual.', 'You return after years of regression-like hindsight to stop a massacre.'],
        ambitions: ['Become the strongest under heaven', 'Restore a fallen sect', 'Expose the traitor within the alliance', 'Atone for a past sin'],
        temperaments: ['Cold & Calculating', 'Hot-Blooded Duelist', 'Playfully Deceptive', 'Quiet Guardian'],
        cheatTypes: ['Regression Memory (future knowledge)', 'Sealed Demonic Inheritance', 'Possessed Body of a Fallen Genius', 'Ancient Manual Fragment', 'Heavenly Demon\u2019s Blood', 'Mentor Spirit in a Weapon'],
        cheatHint: 'Murim protagonists often carry future knowledge, a forbidden manual or a demonic secret. Decide what the orthodox world would do if they learned of it.',
        extras: [
          { id: 'martialPath', step: '03', label: 'Martial Path', type: 'select', options: ['Orthodox Sword', 'Unorthodox Fist', 'Hidden Poison / Needle', 'Qi Cultivation (Inner Energy)', 'Spear / Polearm'], def: 'Orthodox Sword' },
          { id: 'alignment', step: '06', label: 'Alignment', type: 'select', options: ['Orthodox (Righteous)', 'Unorthodox (Gray)', 'Demonic (Heterodox)', 'Hidden / Double Identity'], def: 'Orthodox (Righteous)' }
        ]
      },

      wuxia: {
        labels: { body: 'Physical Build', aptitude: 'Martial Gift', technique: 'Signature Skill', profession: 'Trade / Calling', gear: 'Starting Weapon / Token', origin: 'Background', faction: 'School / Gang / Escort Bureau', rank: 'Standing', house: 'Family / School Name', bond: 'Sworn Sibling / Enemy / Master', venture: 'Inn / Smithy / Medicine Shop', region: 'Starting Province', place: 'Starting Location', hook: 'Opening Scene' },
        gear: ['Plain Longsword', 'Folding Fan Blade', 'Bamboo Staff', 'Herb Satchel', 'Jade Token of an Oath'],
        factions: ['Wandering Swordsman', 'Righteous Sword School', 'Beggar Gang Branch', 'Escort Bureau', 'Lakeside Brotherhood'],
        hooks: ['A dying stranger entrusts you with a sealed letter and a sword.', 'A tournament invitation arrives on the same day as a challenge to a duel.', 'You wake in an inn with a debt you do not remember and a scroll you cannot read.'],
        ambitions: ['Uphold chivalry whatever the cost', 'Find the killer of your master', 'Win the martial tournament', 'Leave the jianghu in peace'],
        temperaments: ['Gallant & Open-Hearted', 'Wry & Roguish', 'Stoic Swordsman', 'Gentle but Principled'],
        cheatTypes: ['Secret Master\u2019s Final Disciple', 'Legendary Manual Half', 'Mysterious Internal Strength Poured In', 'Hidden Noble Bloodline', 'Cursed Sword with a Will'],
        cheatHint: 'Wuxia secrets are usually a hidden master, a half manual or a concealed bloodline. Choose what it grants and who hunts it.',
        extras: [
          { id: 'school', step: '03', label: 'Martial Style', type: 'select', options: ['Swordsmanship', 'Saber / Blade', 'Staff & Spear', 'Lightness Skill', 'Palm & Fist', 'Hidden Weapons'], def: 'Swordsmanship' },
          { id: 'code', step: '05', label: 'Code of Honor', type: 'select', options: ['Chivalry', 'Loyalty to Master', 'Repay Every Favor', 'Never Harm the Weak', 'Freedom Above All'], def: 'Chivalry' }
        ]
      },

      hunter_gate: {
        labels: { body: 'Awakened Physique', aptitude: 'Awakening Ability', technique: 'Starting Skill', profession: 'Hunter Class', gear: 'Starting Gear', origin: 'Hunter Background', faction: 'Guild / Agency', rank: 'Hunter Rank', house: 'Party / Team Name', bond: 'Party Member / Handler / Rival', venture: 'Side Job / Brokerage / Training Hall', region: 'Starting District', place: 'Starting Location', hook: 'Opening Scene' },
        gear: ['Reinforced Steel Dagger', 'Issued Guild Armor (Worn)', 'Mana Stone Pouch', 'Scanner Visor', 'Second-Hand Healing Potions'],
        factions: ['Unaffiliated Hunter', 'Large Guild (Low-Rank Member)', 'Government Hunter Bureau', 'Porter Contract Crew', 'Black Market Brokerage'],
        hooks: ['A routine low-rank gate turns out to be a double dungeon.', 'You are the only survivor of a raid and something spoke to you in the dark.', 'Your re-evaluation says F-rank but the measuring crystal cracked.'],
        ambitions: ['Climb from the bottom rank', 'Pay off a family debt', 'Uncover why the gates appear', 'Become a national-level hunter'],
        temperaments: ['Hardworking & Humble', 'Cynical Survivor', 'Calm Under Fire', 'Reckless Optimist'],
        cheatTypes: ['Hidden Quest System', 'Class Beyond the Rank Chart', 'Shadow / Summon Inheritance', 'Dungeon Death Reward (second chance)', 'Secret Skill from a Gate Boss', 'Unmeasurable Mana'],
        cheatHint: 'Hunter protagonists often have a secret system, a hidden class or a strange reward. Decide its leveling rules and what the Association must never learn.',
        extras: [
          { id: 'awakenRank', step: '03', label: 'Measured Rank', type: 'select', options: ['F', 'E', 'D', 'C', 'B'], def: 'E' },
          { id: 'hunterClass', step: '05', label: 'Class Type', type: 'select', options: ['Fighter', 'Mage', 'Assassin', 'Tank', 'Healer', 'Support / Buffer', 'Summoner', 'Unclassified'], def: 'Fighter' },
          { id: 'gateHistory', step: '06', label: 'Gate Experience', type: 'select', options: ['First Gate Ever', 'Porter Veteran', 'Former Raid Survivor', 'Retired Hunter Returning'], def: 'First Gate Ever' }
        ]
      },

      tower_climbing: {
        labels: { body: 'Climber Frame', aptitude: 'Core Talent', technique: 'Starting Technique', profession: 'Position', gear: 'Starting Equipment', origin: 'Entry Background', faction: 'Team / Family / Guild', rank: 'Standing', house: 'Team Name', bond: 'Teammate / Guide / Rival', venture: 'Supply Cache / Shop Stall', region: 'Starting Floor', place: 'Starting Zone', hook: 'Opening Scene' },
        gear: ['Basic Entry Blade', 'Floor Map Scroll', 'Lighthouse Token', 'Climber\u2019s Cloak', 'Test Ticket'],
        factions: ['Solo Climber', 'Entry Team', 'Noble Family Branch', 'Wave Control Guild', 'Floor Guide Service'],
        hooks: ['You enter the tower for the first trial with no idea what is waiting.', 'Someone you trusted pushes you off a floor and you land somewhere you should not.', 'The floor boss rules change mid-test and only your team notices.'],
        ambitions: ['Reach the top floor', 'Find a missing person inside the tower', 'Become a ranker', 'Break the tower\u2019s rules'],
        temperaments: ['Naive & Determined', 'Calculating Planner', 'Quiet Observer', 'Fiercely Loyal'],
        cheatTypes: ['Irregular Status (outside the rules)', 'Hidden Bloodline Mark', 'Rule-Reading Intuition', 'Mentor Left a Marker', 'Fragment of a Forbidden Floor Reward'],
        cheatHint: 'Tower protagonists often arrive as an irregular, with an ability the tower\u2019s rules did not plan for. Define what it can break and what the tower does about it.',
        extras: [
          { id: 'role', step: '03', label: 'Team Role', type: 'select', options: ['Scout', 'Wave Controller', 'Spear Bearer', 'Light Bearer', 'Fisherman / Vanguard'], def: 'Scout' },
          { id: 'irregular', step: '05', label: 'Entry Status', type: 'select', options: ['Regular Candidate', 'Irregular', 'Noble Sponsored', 'Floor-Born'], def: 'Regular Candidate' }
        ]
      },

      isekai: {
        labels: { body: 'Reborn / Summoned Body', aptitude: 'Granted Talent', technique: 'Starting Skill', profession: 'Class / Occupation', gear: 'Starting Item', origin: 'Arrival Circumstance', faction: 'Guild / House / Academy', rank: 'Standing', house: 'Family / House Name', bond: 'Companion / Patron / Rival', venture: 'Shop / Estate / Workshop', region: 'Starting Country', place: 'Starting Town', hook: 'Opening Scene' },
        gear: ['Basic Adventurer Kit', 'Identity Crest', 'Starter Staff', 'Old Family Ring', 'Beginner Spellbook'],
        factions: ['Adventurers\u2019 Guild', 'Royal Academy', 'Noble House Retainer', 'Merchant Company', 'Church / Order'],
        hooks: ['You open your eyes in a cradle with an adult\u2019s memories.', 'A summoning circle pulls you into a hall full of nobles and priests.', 'You wake as a minor noble the day before a scandal breaks.'],
        ambitions: ['Live a peaceful second life', 'Master a talent others call useless', 'Rise through the academy', 'Uncover why you were brought here'],
        temperaments: ['Cheerful & Adaptable', 'Dry & Analytical', 'Soft but Stubborn', 'Quietly Overpowered'],
        cheatTypes: ['Appraisal / Status Window', 'Unique Skill Granted by a Deity', 'Past-Life Knowledge', 'Hidden Elven / Dragon Bloodline', 'Item Box / Pocket Dimension', 'Reincarnation with Retained Level'],
        cheatHint: 'The classic isekai gift. Define what it does, its limits and what costs or conditions keep the story from being trivial.',
        extras: [
          { id: 'arrival', step: '06', label: 'Arrival Type', type: 'select', options: ['Reincarnated as a Baby', 'Summoned Hero', 'Transmigrated into a Noble', 'Truck-kun Special', 'Time Slip'], def: 'Reincarnated as a Baby' },
          { id: 'startClass', step: '03', label: 'Starting Class', type: 'select', options: ['Swordsman', 'Mage', 'Healer', 'Merchant', 'Tamer', 'Craftsman', 'Unclassified'], def: 'Swordsman' },
          { id: 'otherWorldKnowledge', step: '05', label: 'Past-Life Knowledge', type: 'text', def: '', placeholder: 'What you remember: profession, skills, memories...' }
        ]
      },

      medieval: {
        labels: { body: 'Build', aptitude: 'Talent', technique: 'Trained Skill', profession: 'Station / Trade', gear: 'Starting Equipment', origin: 'Birth & Upbringing', faction: 'Lord / Guild / Order', rank: 'Standing', house: 'House / Family Name', bond: 'Patron / Friend / Rival', venture: 'Holdfast / Shop / Farmstead', region: 'Starting Shire', place: 'Starting Location', hook: 'Opening Scene' },
        gear: ['Hand-Me-Down Sword', 'Hunting Bow', 'Merchant Ledger', 'Pilgrim\u2019s Staff', 'Craftsman\u2019s Toolkit'],
        factions: ['Landless', 'Local Lord\u2019s Household', 'Merchant Guild', 'Church Order', 'Mercenary Company'],
        hooks: ['A messenger arrives at dusk with a sealed summons and bad news.', 'A harvest festival ends in a murder and you are the first to see the body.', 'Your lord marches to war and you are called up.'],
        ambitions: ['Earn a title and land', 'Rebuild a lost house', 'Expose a corrupt official', 'Find peace and a trade'],
        temperaments: ['Dutiful & Plain-Spoken', 'Cunning Opportunist', 'Devout & Stubborn', 'Jovial Scoundrel'],
        cheatTypes: ['Secret Royal Blood', 'Prophetic Dreams', 'Unnatural Luck', 'Mysterious Patron', 'Hidden Heirloom of Power'],
        cheatHint: 'In low-magic worlds a \u201ccheat\u201d is usually a secret birth, a strange gift or a hidden patron. Keep it subtle so grounded play stays intact.',
        extras: [
          { id: 'station', step: '06', label: 'Social Station', type: 'select', options: ['Serf / Peasant', 'Freeman', 'Burgher', 'Minor Gentry', 'Clergy'], def: 'Freeman' },
          { id: 'combatTraining', step: '03', label: 'Training', type: 'select', options: ['Levy Spearman', 'Archer', 'Man-at-Arms', 'Squire', 'Untrained'], def: 'Levy Spearman' }
        ]
      },

      post_apocalyptic: {
        labels: { body: 'Survivor Build', aptitude: 'Survival Talent', technique: 'Trained Skill', profession: 'Role', gear: 'Starting Kit', origin: 'Origin', faction: 'Enclave / Crew / Convoy', rank: 'Standing', house: 'Crew / Family Name', bond: 'Partner / Ally / Rival', venture: 'Stash / Workshop / Garden', region: 'Starting Zone', place: 'Starting Location', hook: 'Opening Scene' },
        gear: ['Patched Rifle (Few Rounds)', 'Water Filter', 'Scrap Toolkit', 'Gas Mask', 'Hand Radio'],
        factions: ['Lone Scavenger', 'Settlement Militia', 'Convoy Crew', 'Raider Splinter', 'Old-World Bunker Remnant'],
        hooks: ['A convoy arrives with a stranger carrying something people will kill for.', 'The water runs dry and the only lead is a ruined facility.', 'You wake in a sealed vault with a message you do not recognize.'],
        ambitions: ['Find safe ground', 'Rebuild a settlement', 'Uncover what ended the world', 'Protect someone at any cost'],
        temperaments: ['Practical & Wary', 'Gallows-Humor Survivor', 'Quietly Hopeful', 'Ruthless Pragmatist'],
        cheatTypes: ['Immunity to the Fallout', 'Old-World Implant', 'Pre-Collapse Knowledge', 'Hidden Bunker Key', 'Mutation That Helps (and Hurts)'],
        cheatHint: 'Survivors often hide an immunity, an implant or a key to something valuable. Decide the cost and who would hunt you for it.',
        extras: [
          { id: 'exposure', step: '03', label: 'Fallout Exposure', type: 'select', options: ['None', 'Low', 'Resistant', 'Mutated'], def: 'Low' },
          { id: 'creed', step: '06', label: 'Survival Creed', type: 'select', options: ['Trust No One', 'Strength in Numbers', 'Take What You Need', 'Rebuild Together'], def: 'Strength in Numbers' }
        ]
      },

      grimdark: {
        labels: { body: 'Scarred Frame', aptitude: 'Hard-Won Talent', technique: 'Battle Skill', profession: 'Role in the War', gear: 'Starting Kit', origin: 'Origin', faction: 'Banner / Order / Company', rank: 'Rank', house: 'Warband / Family Name', bond: 'Sworn Comrade / Enemy', venture: 'Camp / Stash / Holding', region: 'Starting Front', place: 'Starting Location', hook: 'Opening Scene' },
        gear: ['Notched Blade', 'Patchwork Mail', 'Ash-Ward Charm', 'Last Month\u2019s Pay', 'Brand-Marked Token'],
        factions: ['Conscript Levy', 'Mercenary Company', 'Inquisition Cell', 'Deserter Band', 'Blight-Hunter Cadre'],
        hooks: ['The battle is lost, the order to retreat was never given and you hold the only banner.', 'You wake in a mass grave with a name on your tongue that is not yours.', 'Your commander sells the company out and you hear the contract terms.'],
        ambitions: ['Survive the war', 'Make the powerful pay', 'Find something worth dying for', 'Rise by any means'],
        temperaments: ['Grim & Dutiful', 'Bitter Cynic', 'Ruthless Survivor', 'Haunted Idealist'],
        cheatTypes: ['Cursed Gift with a Price', 'Pact with Something Hungry', 'Relic-Tainted Blood', 'Return from Death (once)', 'Voice of a Fallen Commander'],
        cheatHint: 'Power in a grim world always has a cost. Define the price, the corruption it brings and how it marks you.',
        extras: [
          { id: 'sin', step: '05', label: 'Burden / Sin Carried', type: 'text', def: '', placeholder: 'What you did that you cannot undo...' },
          { id: 'corruptionStart', step: '03', label: 'Starting Corruption', type: 'select', options: ['Clean', 'Touched', 'Tainted', 'Marked'], def: 'Clean' }
        ]
      },

      urban_fantasy: {
        labels: { body: 'Physical Build', aptitude: 'Gift / Sensitivity', technique: 'Starting Craft', profession: 'Cover Job / Calling', gear: 'Starting Tool / Charm', origin: 'Awakening Circumstance', faction: 'Court / Circle / Agency', rank: 'Standing', house: 'Coven / Family Name', bond: 'Contact / Familiar / Rival', venture: 'Shop / Haunt / Safe House', region: 'Starting Neighborhood', place: 'Starting Location', hook: 'Opening Scene' },
        gear: ['Salt & Iron Kit', 'Warded Notebook', 'Silver Ring', 'Burner Phone with One Number', 'Bone Charm'],
        factions: ['Unaffiliated Sensitive', 'Occult Fixer Network', 'Night Court Contact', 'Quiet Order of Wardens', 'Hunter Circle'],
        hooks: ['You see something no one else on the train notices and it sees you back.', 'Your landlord asks you to stop going into the basement.', 'A stranger hands you a key and says the Veil is thinning.'],
        ambitions: ['Protect the ordinary world', 'Learn what you really are', 'Settle a debt to a Court', 'Stay out of it (it will not let you)'],
        temperaments: ['Dry-Witted & Cautious', 'Curious to a Fault', 'Quietly Stubborn', 'Charming Liar'],
        cheatTypes: ['Veil-Sight Inheritance', 'Bargain with a Spirit', 'Fae Blood in the Family', 'Cursed / Blessed Object', 'Familiar Bound to You'],
        cheatHint: 'Secrets here are usually bargains and bloodlines. Define who gave it, what they want and what the Courts would do if they knew.',
        extras: [
          { id: 'veilSight', step: '03', label: 'Veil Sensitivity', type: 'select', options: ['Latent', 'Occasional Glimpses', 'Constant Sight', 'Sees Too Much'], def: 'Occasional Glimpses' },
          { id: 'coverLife', step: '06', label: 'Mundane Cover Life', type: 'text', def: '', placeholder: 'The ordinary job or life you keep up...' }
        ]
      },

      scifi: {
        labels: { body: 'Augmentation Frame', aptitude: 'Core Skillset', technique: 'Starting Program / Drill', profession: 'Role / Callsign', gear: 'Starting Hardware', origin: 'Origin', faction: 'Corp / Crew / Fleet', rank: 'Clearance / Rank', house: 'Crew / Ship Name', bond: 'Contact / Crewmate / Rival', venture: 'Ship / Shop / Data Brokerage', region: 'Starting Sector', place: 'Starting Station / Node', hook: 'Opening Scene' },
        gear: ['Sidearm & Sensor Kit', 'Neural Deck', 'Mag-Grapple Rig', 'Repair Drone', 'Encrypted Datachip'],
        factions: ['Freelance', 'Corp Security Contractor', 'Smuggler Crew', 'Colonial Fleet Reserve', 'Netrunner Collective'],
        hooks: ['A routine cargo run picks up a passenger with a very bad secret.', 'Your implant boots with a message that is not from your employer.', 'The station goes into lockdown and you have the only manual override.'],
        ambitions: ['Buy your own ship', 'Burn down a megacorp', 'Find the origin of a signal', 'Disappear and start over'],
        temperaments: ['Cool & Analytical', 'Wisecracking Pilot', 'Paranoid Professional', 'Idealistic Outsider'],
        cheatTypes: ['Illegal AI Co-Pilot', 'Experimental Implant', 'Blueprints to a Lost Technology', 'Clone / Backup Self', 'Alien Artifact Link', 'Unregistered Identity'],
        cheatHint: 'Sci-fi secrets are usually illegal tech or lost data. Define the capability, the maintenance cost and who wants it back.',
        extras: [
          { id: 'augment', step: '03', label: 'Augmentation Level', type: 'select', options: ['Baseline Human', 'Light Implants', 'Heavy Cybernetics', 'Full Conversion'], def: 'Light Implants' },
          { id: 'allegiance', step: '06', label: 'Allegiance', type: 'select', options: ['Freelancer', 'Corporate', 'Colonial', 'Outlaw', 'Collective'], def: 'Freelancer' }
        ]
      }
    };

    // merged schema for a preset: _default overlaid with the preset's own keys (labels merged per key)
    function getCreationSchema(preset) {
      const base = PRESET_CREATION_SCHEMA._default;
      const own = PRESET_CREATION_SCHEMA[preset?.id] || (preset?.creation && typeof preset.creation === 'object' ? preset.creation : {});
      const merged = { ...base, ...own, labels: { ...base.labels, ...(own.labels || {}) } };
      merged.extras = Array.isArray(own.extras) ? own.extras : (base.extras || []);
      return merged;
    }

    // a blank cheat record (draft and character share this shape)
    function emptyCheat() {
      return { enabled: false, type: '', name: '', description: '', limits: '', trigger: '', stage: CHEAT_DEFAULT_STAGES[0], stages: CHEAT_DEFAULT_STAGES.slice(), summary: '', full: '', secretName: '', secretSource: '', secretKnownBy: '', secretRisk: '' };
    }

    // clean a stage list (array or comma/arrow separated text): 2 to 8 labels of up to 40 characters; falls back to the defaults
    function cheatStageList(v) {
      const arr = (Array.isArray(v) ? v : String(v == null ? '' : v).split(/[,>\n]+/)).map(x => String(x).replace(/\s+/g, ' ').trim().slice(0, 40)).filter(Boolean);
      const uniq = [...new Set(arr)].slice(0, 8);
      return uniq.length >= 2 ? uniq : CHEAT_DEFAULT_STAGES.slice();
    }

    // clean a cheat record from untrusted input (drafts, saves, AI patch); returns null when disabled or empty
    function normalizeCheat(raw) {
      if (!raw || typeof raw !== 'object') return null;
      const t = (v, n) => String(v == null ? '' : v).trim().slice(0, n);
      const out = { enabled: raw.enabled !== false, type: t(raw.type, 120), name: t(raw.name, 120), description: t(raw.description, 20000), limits: t(raw.limits, 20000), trigger: t(raw.trigger, 20000), stage: t(raw.stage, 40) || CHEAT_DEFAULT_STAGES[0], secretName: t(raw.secretName, 200), secretSource: t(raw.secretSource, 20000), secretKnownBy: t(raw.secretKnownBy, 5000), secretRisk: t(raw.secretRisk, 20000), summary: t(raw.summary, 6000), full: t(raw.full, 200000) };
      out.stages = cheatStageList(raw.stages);
      if (!raw.stage) out.stage = out.stages[0];
      const hasContent = out.type || out.name || out.description || out.secretName || out.secretSource;
      return out.enabled && hasContent ? out : null;
    }

    // cheat text for the prompt. Short fields (or the player's/AI-made summary) are always sent within ctx.maxTokens; the long-form "full details"
    // are added only when ctx.includeFull is true (the story mentions the cheat, early turns, every 10th turn, or "always send" is on).
    function describeCheat(c, ctx = {}) {
      if (!c) return '';
      const clip = (v, n) => { v = String(v || ''); return v.length > n ? v.slice(0, n).trim() + '\u2026' : v; };
      const budget = Math.max(200, Number(ctx.maxTokens) || 800) * 4;
      const used = ['description', 'limits', 'trigger', 'secretSource', 'secretRisk', 'secretKnownBy'].filter(k => c[k]);
      const total = used.reduce((n, k) => n + String(c[k]).length, 0);
      const share = Math.max(160, Math.floor(budget / Math.max(1, used.length)));
      const v = (k) => (!c.summary && total <= budget) ? String(c[k] || '') : clip(c[k], c.summary ? Math.min(share, 600) : share);
      const parts = [`${c.name || c.type || 'Unnamed Cheat'}${c.type && c.name ? ` (${c.type})` : ''}`, `Stage: ${c.stage} (stages in order: ${(c.stages || CHEAT_DEFAULT_STAGES).join(' > ')}; advance only to the next listed stage when the story earns it)`];
      if (c.summary) parts.push(`Summary: ${clip(c.summary, budget)}`); else if (c.description) parts.push(`Effect: ${v('description')}`);
      if (c.limits) parts.push(`Limits/Cost: ${v('limits')}`);
      if (c.trigger) parts.push(`Growth/Trigger: ${v('trigger')}`);
      if (c.secretName || c.secretSource) parts.push(`Secret Inheritance: ${c.secretName || 'unnamed'}${c.secretSource ? ` from ${v('secretSource')}` : ''}${c.secretKnownBy ? `; known by: ${v('secretKnownBy')}` : '; known by no one'}${c.secretRisk ? `; if exposed: ${v('secretRisk')}` : ''}`);
      if (ctx.includeFull) {
        if (c.summary && c.description) parts.push(`Effect (long form): ${clip(c.description, 12000)}`);
        if (c.full) parts.push(`FULL CHEAT DETAILS (authoritative long-form canon written by the player; stay consistent with it):\n${clip(c.full, Math.max(1000, Number(ctx.fullMaxTokens) || 12000) * 4)}`);
      }
      return parts.join(' | ');
    }
