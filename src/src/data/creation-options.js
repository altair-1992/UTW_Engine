// Static option lists for the wizard (bond types, archetypes, starting options, per-preset extras). Data only.
// ------------------------------------------------------------
    const BOND_TYPES = ['wife', 'girlfriend', 'concubine', 'mistress', 'lover', 'spouse', 'ally', 'friend', 'mentor', 'rival', 'enemy', 'acquaintance'];
    const ROMANTIC_BOND_ROLES = new Set(['wife', 'girlfriend', 'concubine', 'mistress', 'lover', 'spouse']);
    const RELATIONSHIP_SUBTABS = [
      { id: 'ALL', icon: '💞', label: 'All Bonds' },
      { id: 'ROMANTIC', icon: '❤️', label: 'Romantic' },
      { id: 'SPOUSES', icon: '💍', label: 'Spouses & Partners' },
      { id: 'FAMILY', icon: '👨‍👩‍👧', label: 'Family & Children' },
      { id: 'FRIENDS_ALLIES', icon: '🤝', label: 'Friends & Allies' },
      { id: 'MENTORS', icon: '🎓', label: 'Mentors' },
      { id: 'RIVALS_ENEMIES', icon: '⚔️', label: 'Rivals & Enemies' },
      { id: 'OTHER', icon: '👥', label: 'Other Contacts' },
      { id: 'NPC_NETWORK', icon: '🕸️', label: 'NPC Network' },
      { id: 'FAMILY_TREE', icon: '🌳', label: 'Family Tree' },
      { id: 'LIFE_CYCLE', icon: '⌛', label: 'Life Cycle & Development' }
    ];

    const PERSONALITY_ARCHETYPES = [
      'Calculating Strategist',
      'Relentless Vanguard',
      'Wandering Rogue',
      'Stoic Sage',
      'Charismatic Diplomat',
      'Ruthless Opportunist',
      'Loyal Guardian',
      'Eccentric Innovator',
      'Exiled Heir',
      'Shadow Investigator',
      'Wandering Artisan',
      'Reluctant Sovereign'
    ];

    const STARTING_BODY_OPTIONS = [
      'Lean & Nimble Frame',
      'Broad Martial Build',
      'Tempered Iron Constitution',
      'Fragile Scholar / Aether Frame',
      'Scarred Veteran Physique',
      'Cyber-Reinforced Chassis',
      'Resilient Wasteland Frame',
      'Graceful Noble / Court Frame'
    ];

    const STARTING_APTITUDE_OPTIONS = [
      'Keen Mind & Fast Deduction',
      'Sword & Combat Instinct',
      'Spiritual / Mana Sensitivity',
      'Silver Tongue & Persuasion',
      'Shadow Foot & Concealment',
      'Craft, Alchemy & Tinkering',
      'Relic & Danger Intuition',
      'Unbroken Willpower'
    ];

    const STARTING_TECHNIQUE_OPTIONS = [
      'Twin Blade Flow',
      'Shadow Step & Evasion',
      'Elemental Palm / Surge',
      'Iron Bastion Stance',
      'Insight & Perception Art',
      'Overclock / Tactical Pulse',
      'Herb & Elixir Craft',
      'Command & Rally Cry'
    ];

    const STARTING_PROFESSION_OPTIONS = [
      'Wanderer / Drifter',
      'Sword / Martial Disciple',
      'Scholar / Researcher',
      'Merchant / Broker',
      'Scout / Bounty Hunter',
      'Artisan / Smith / Alchemist',
      'Guard / Soldier / Operative',
      'Healer / Medic / Ritualist'
    ];

    const PRESET_CREATION_EXTRAS = {
      blank: {
        namingConvention: 'English',
        sampleNames: ['Alden Vance', 'Mira Solis', 'Rowan Thorne', 'Lyra Mercer'],
        bodies: ['Balanced Adventurer Build', 'Lean & Agile Frame', 'Broad & Sturdy Frame', 'Worn Traveler Physique'],
        aptitudes: ['Adaptable Instinct', 'Sharp Deduction', 'Iron Resolve', 'Silver Tongue', 'Arcane & Relic Sense'],
        techniques: ['Quick Reflex Strike', 'Evasive Roll & Dash', 'Field First Aid', 'Tactical Assessment', 'Warding Chant'],
        professions: ['Wayfarer', 'Mercenary', 'Scholar', 'Artisan', 'Broker', 'Scout'],
        regions: ['Borderland Frontier', 'Free Port City', 'Shattered Ruins', 'Highland Pass'],
        places: ['Old Watch Inn', 'Market Square', 'Sunken Vault', 'Watchtower Gate']
      },
      cultivation: {
        namingConvention: 'Chinese',
        sampleNames: ['Lin Xuan', 'Shen Qingqiu', 'Su Wan', 'Gu Changge'],
        bodies: ['Nine-Yang Tempering Frame', 'Frost-Jade Meridian Vessel', 'Five-Element Mortal Body', 'Vajra Bone Physique', 'Lotus Spirit Vessel'],
        aptitudes: ['Heavenly Sword Root', 'Nine-Thunder Vein', 'Pure Lotus Spirit Root', 'Five-Element Root', 'Pill & Herb Nose'],
        techniques: ['Azure Cloud Sword Art', 'Five-Element Qi Breath', 'Thunder Palm Surge', 'Lotus Meridian Meditation', 'Step-on-Cloud Movement'],
        professions: ['Outer Sect Disciple', 'Alchemy Apprentice', 'Talisman & Array Craftsman', 'Spirit Beast Tamer', 'Rogue Pill Seeker'],
        regions: ['Azure Cloud Mountains', 'Shattered Dao Valley', 'Endless Spirit Sea', 'Heavenly Pillar Ridge'],
        places: ['Outer Disciple Courtyard', 'Pill Refinement Pavilion', 'Spirit Vein Cliff', 'Ancient Sword Tomb']
      },
      murim: {
        namingConvention: 'Korean',
        sampleNames: ['Jin Mu-Won', 'Baek Hye-Ryung', 'Seo Cheon-Myung', 'Kang So-Yeon'],
        bodies: ['Temper-Sinew Martial Frame', 'Lightness Heron Frame', 'Iron-Bone Vanguard Build', 'Scarred Duelist Physique'],
        aptitudes: ['Unbroken Sword Heart', 'Scorching Yang Meridian', 'Phantom Step & Palm', 'Arhat Iron Bone', 'Poison & Meridian Sense'],
        techniques: ['Plum Blossom Sword Style', 'Phantom Shadow Steps', 'Shattering Mountain Palm', 'Nine-Meridian Breath', 'Silent Needle Art'],
        professions: ['Murim Disciple', 'Wandering Duelist', 'Poison & Herb Doctor', 'Secret Manual Broker', 'Sect Enforcer'],
        regions: ['Jianghu Borderland', 'Hua Mountain Ridge', 'Blood Moon Valley', 'River Mist Prefecture'],
        places: ['Dragon Gate Teahouse', 'Sword Tomb Cliff', 'Crimson Moon Manor', 'Mist Ferry Pier']
      },
      wuxia: {
        namingConvention: 'Chinese',
        sampleNames: ['Ling Hu', 'Bai Yutang', 'Yan Qing', 'Mu Wanqing'],
        bodies: ['Lithesome Wayfarer Frame', 'Steady Broad-Shoulder Build', 'Wind-Treader Physique', 'Weather-Beaten Frame'],
        aptitudes: ['Gale Lightness Art', 'Flowing River Saber', 'Wind-Listening Sense', 'Chivalric Sword Intuition'],
        techniques: ['Flowing River Saber', 'Willow-Breeze Lightness', 'Cloud-Sweeping Staff', 'Heart-Clearing Breath', 'Swift Dagger Parry'],
        professions: ['Wandering Swordsman', 'Innkeeper & Blade', 'Herbalist', 'Courier of Oaths', 'Scholar of Blades'],
        regions: ['Mist-Veiled Rivers', 'Bamboo Shadow Peaks', 'Frontier Pass', 'Lantern Town'],
        places: ['Dragonfly Ferry Inn', 'Bamboo Grove Pavilion', 'Sunset Pass', 'Old Swordsmith Shop']
      },
      hunter_gate: {
        namingConvention: 'Korean',
        sampleNames: ['Sung Jin-Woo', 'Cha Hae-In', 'Han Yoo-Jin', 'Go Gun-Hee'],
        bodies: ['Mana-Reinforced Athletic Build', 'High-Reflex Runner Frame', 'Heavy Vanguard Physique', 'Awakened Sensor Frame'],
        aptitudes: ['Shadow Assassin Instinct', 'Elemental Mana Surge', 'Dungeon Danger Sense', 'Tactical Raid Command', 'Support & Restoration'],
        techniques: ['Mana Edge Slash', 'Shadow Blink Step', 'Aegis Mana Barrier', 'Vitality Pulse', 'Target Lock Strike'],
        professions: ['E-Rank Porter', 'Raid Vanguard', 'Dungeon Scout', 'Healer / Medic', 'Guild Researcher'],
        regions: ['Seoul Gate Sector', 'Red Gate Quarantine Zone', 'Subway Breach District', 'Guild Tower Ward'],
        places: ['Awakening Center', 'F-Rank Sub-Gate', 'Hunter Guild Lounge', 'Black Market Core Depot']
      },
      tower_climbing: {
        namingConvention: 'Korean',
        sampleNames: ['Twenty-Fifth Bam', 'Khun Aguero', 'Ha Yuri', 'Viole Grace'],
        bodies: ['Shinsu-Tuned Climber Frame', 'Agile Scout Frame', 'Heavy Spear-Bearer Build', 'Irregular Anomaly Body'],
        aptitudes: ['Trial Rule Intuition', 'Shinsu Flow Control', 'Team Tactics & Baiting', 'Long-Range Precision'],
        techniques: ['Shinsu Flare Slash', 'Lighthouse Barrier Grid', 'Piercing Spear Thrust', 'Phase Step Dodge', 'Fable Resonance'],
        professions: ['Fisherman / Vanguard', 'Wave Controller', 'Light Bearer', 'Spear Bearer', 'Scout'],
        regions: ['Floor 1 Test Ground', 'Evankhell Trial Floor', 'Shinsu River Tier', 'Ranker Lounge'],
        places: ['Test Registration Hall', 'Trial Arena', 'Shinsu Fountain', 'Climbing Shuttle Deck']
      },
      isekai: {
        namingConvention: 'Japanese',
        sampleNames: ['Ren Amamiya', 'Caelum Ashford', 'Aoi Tachibana', 'Eleanor Vance'],
        bodies: ['Noble-Trained Sword Frame', 'Mana-Attuned Vessel', 'Reborn Nimble Frame', 'Courtier Stamina Frame'],
        aptitudes: ['All-Seeing Appraisal', 'Original Foreknowledge', 'Dual-Element Affinity', 'Spirit Summon Pact', 'Court & Trade Wit'],
        techniques: ['Aura Blade Slash', 'Arcane Sigil Bolt', 'Spirit Familiar Pact', 'Noble Riposte', 'Mana Ward Circle'],
        professions: ['Frontier Baron Heir', 'Academy Scholar', 'Magitek & Relic Tinker', 'Court Diplomat', 'Adventurer'],
        regions: ['Aethelgard Duchy', 'Royal Magic Academy', 'Whispering Border Marches', 'Sunspire Capital'],
        places: ['Frontier Manor', 'Grand Academy Gate', 'Arcane Archive', 'Royal Market Plaza']
      },
      medieval: {
        namingConvention: 'English',
        sampleNames: ['Godfrey Ashworth', 'Matilda Beaumont', 'Edrick Vance', 'Isolde de Clare'],
        bodies: ['Chainmail-Hardened Build', 'Squire & Rider Frame', 'Burgher & Artisan Build', 'Battle-Tested Frame'],
        aptitudes: ['Shield & Longsword Drill', 'Feudal Steward & Trade', 'Rhetoric & Oathcraft', 'Night Recon & Spycraft'],
        techniques: ['Shield Wall & Thrust', 'Mounted Lance Charge', 'Crossbow & Volley Drill', 'Field Bandage & Splint', 'Parley & Fealty'],
        professions: ['Squire / Man-at-Arms', 'Hedge Knight', 'Guild Merchant', 'Siege & Smith Artisan', 'Bailiff / Scout'],
        regions: ['Borderland Earldom', 'King Highway', 'Ironwatch Marches', 'River Port Shire'],
        places: ['Keep Bailey', 'Wayfarer Arms Inn', 'Market Cross', 'Watchtower Outpost']
      },
      post_apocalyptic: {
        namingConvention: 'English',
        sampleNames: ['Asher Reed', 'Kira Voss', 'Dax Miller', 'Talia Mercer'],
        bodies: ['Wasteland Scavenger Frame', 'Rad-Hardened Survivor Build', 'Lean Runner Physique', 'Jury-Rigger Frame'],
        aptitudes: ['Scrap & Tech Salvage', 'Ash Tracking & Aim', 'Field Chem & Med Craft', 'Rad & Hazard Sense'],
        techniques: ['Jury-Rigged Burst', 'Cover & Flanking Dash', 'Rad-Flush & Field Stitch', 'Scrap Trap & Flare', 'Convoy Recon'],
        professions: ['Wasteland Scavenger', 'Convoy Mechanic', 'Ruin Diver', 'Field Medic', 'Outpost Quartermaster'],
        regions: ['Scorched Interstate', 'Sunken Metro Ruins', 'Ashfall Badlands', 'Rustwater Settlement'],
        places: ['Scrapyard Gate', 'Bunker Airlock', 'Rad-Shelter Bar', 'Water Condenser Tower']
      },
      grimdark: {
        namingConvention: 'English',
        sampleNames: ['Malakor Vance', 'Vespera Thorne', 'Corvus Graves', 'Sera Mourne'],
        bodies: ['Ash-Scarred Conscript Build', 'Iron-Clad Dread Frame', 'Hollow-Eyed Survivor Frame', 'Relic-Tainted Vessel'],
        aptitudes: ['Merciless Bladework', 'Blight & Dread Resistance', 'Ruthless Command', 'Forbidden Relic Lore'],
        techniques: ['Executioner Cleave', 'Trench Grapple & Strike', 'Ash-Ward Prayer', 'Cursed Edge Surge', 'Last-Stand Grit'],
        professions: ['Trench Conscript', 'Flag-Bearer', 'Relic Inquisitor', 'Mercenary Cutthroat', 'Ash-Healer'],
        regions: ['Blighted Trench Front', 'Ashen Citadel Wastes', 'Shattered Shrine', 'Bleak Supply Road'],
        places: ['Mud & Ash Redoubt', 'Ossuary Chapel', 'Siege Campfire', 'Iron Bastion Gate']
      },
      urban_fantasy: {
        namingConvention: 'English',
        sampleNames: ['Damian Cross', 'Selene Nightingale', 'Julian Sterling', 'Nyx Moreau'],
        bodies: ['Night-Runner Reflex Build', 'Ward-Touched Frame', 'Street-Smart Frame', 'Sigil-Marked Physique'],
        aptitudes: ['Veil Sight & Wards', 'Spirit & Shadow Bargains', 'Night-Court Diplomacy', 'Stealth & Urban Craft'],
        techniques: ['Sigil Ward Snap', 'Shadow-Step Alley Dash', 'Spirit Whisper', 'Charm & Glamour Ward', 'Emergency Banish'],
        professions: ['Midnight Courier', 'Ward & Sigil Fixer', 'Occult Broker', 'Night-Court Enforcer', 'Spirit Medium'],
        regions: ['Veil-Lit Downtown', 'Leyline Subway Hub', 'Old Cathedral Quarter', 'Midnight Night-Market'],
        places: ['Lantern Alley Cafe', 'Subway Leyline Node', 'Sanctum Bookshelf', 'Veil Crossing Bridge']
      },
      scifi: {
        namingConvention: 'English',
        sampleNames: ['Kaelen Vane', 'Nova Sterling', 'Zedric Voss', 'Lyra Kaine'],
        bodies: ['Zero-G & Exo-Adapted Frame', 'Subdermal-Mesh Frame', 'Tactical Recon Build', 'Cyber-Linked Physique'],
        aptitudes: ['Low-Latency Synapse', 'Netrunner & Breach Instinct', 'Ballistic & Sensor Lock', 'Smuggler & Flight Craft'],
        techniques: ['Synapse Reflex Burst', 'ICE Breach & Spoof', 'Gyro-Stabilized Shot', 'Mag-Grapple & Dash', 'EMP & Shield Pulse'],
        professions: ['Frontier Operative', 'Netrunner / Hacker', 'Starship Mechanic', 'Smuggler / Pilot', 'Corp Security Contractor'],
        regions: ['Outer Rim Sector 9', 'Orbital Dockyard 4', 'Neon Sprawl District', 'Deep-Space Relay Belt'],
        places: ['Docking Bay 07', 'Data-Lounge Terminal', 'Hab-Block Promenade', 'Sensor Relay Outpost']
      }
    };
