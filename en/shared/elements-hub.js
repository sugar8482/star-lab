// Star Lab (English Edition) — Unified 118-Element, Dual-Currency (⭐ Stars + ⚡ Power) & Nuclear Town Engine
(function (global) {
  const HUB_KEY = "star_en_elements_v1";
  const EN_KEY = "star_en_spelling_v1";
  const REACTOR_KEY = "star_en_reactor_v1";

  const EN_REVIEWS_PER_POWER = 3; // 3 mastered word reviews = +1 ⚡
  const GAME_HITS_PER_POWER = 5;  // 5 Detective / Phonics hits = +1 ⚡
  const POWER_HOURS_PER_UNIT = 4; // 1 ⚡ fuels Starlight Town for 4 hours
  const MAX_GRID_HOURS = 24;
  const LEVEL_MULTS = { 1: 1.0, 2: 1.5, 3: 2.2 };

  const count = n => Number.isSafeInteger(n) && n >= 0 ? n : 0;

  const ELEMENTS = [{"z":1,"sym":"H","zh":"Hydrogen","en":"Hydrogen","mass":"1.008","col":1,"row":1,"cat":"Nonmetal","catKey":"nonmetal","fact":"About 75% of all normal matter in the universe is Hydrogen! The Sun fuses 600 million tons of Hydrogen into Helium every single second.","shells":[1],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#FF4FD8","rColorName":"Balmer Magenta Fusion","rRole":"fusion","rMw":130,"rHeat":75,"rNote":"Mini-sun Tokamak fusion ignited! Hydrogen plasma blazes magenta, generating massive clean power!","needsCollider":false},{"z":2,"sym":"He","zh":"Helium","en":"Helium","mass":"4.002602","col":18,"row":1,"cat":"Noble Gas","catKey":"noble","fact":"Helium is super light and never catches fire, which is why party balloons float high into the sky! Cooled near absolute zero, it becomes a wild superfluid.","shells":[2],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#FFB86C","rColorName":"Peach-Gold Superfluid","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Superfluid Helium cooling loop engaged! Soft peach-gold glow cools the reactor pipes!","needsCollider":false},{"z":3,"sym":"Li","zh":"Lithium","en":"Lithium","mass":"6.94","col":1,"row":2,"cat":"Alkali Metal","catKey":"alkali","fact":"Lithium is the lightest metal on Earth—it can even float on water! Rechargeable batteries in phones, tablets, and electric cars all run on Lithium.","shells":[2,1],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#FF2A5F","rColorName":"Crimson Lithium Flame","rRole":"fusion","rMw":75,"rHeat":45,"rNote":"Lithium breeds Tritium fusion fuel while flashing a brilliant crimson flame!","needsCollider":false},{"z":4,"sym":"Be","zh":"Beryllium","en":"Beryllium","mass":"9.012183","col":2,"row":2,"cat":"Alkaline Earth Metal","catKey":"alkaline","fact":"Super-light and rigid Beryllium is used to build the golden honeycomb mirrors of the James Webb Space Telescope!","shells":[2,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#7DD3FC","rColorName":"Neutron-Mirror Sky Blue","rRole":"boost","rMw":45,"rHeat":18,"rNote":"Beryllium neutron reflector bounces escaping neutrons right back into the core!","needsCollider":false},{"z":5,"sym":"B","zh":"Boron","en":"Boron","mass":"10.81","col":13,"row":2,"cat":"Metalloid","catKey":"metalloid","fact":"Boron is a nuclear power plant’s favorite emergency brake! Boron control rods soak up extra neutrons to cool down the reactor core safely.","shells":[2,3],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#10F59B","rColorName":"Emerald Control Flame","rRole":"control","rMw":-60,"rHeat":-65,"rNote":"Boron control rods plunged into the core! Absorbing thermal neutrons to cut power (-60 MW) and cool rapidly!","needsCollider":false},{"z":6,"sym":"C","zh":"Carbon","en":"Carbon","mass":"12.011","col":14,"row":2,"cat":"Nonmetal","catKey":"nonmetal","fact":"Soft black pencil lead (graphite) and the hardest sparkling diamonds on Earth are both made of the exact same element: Carbon!","shells":[2,4],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#38BDF8","rColorName":"Graphite Stardust Cyan","rRole":"boost","rMw":55,"rHeat":20,"rNote":"Ultra-pure Graphite moderator slows fast neutrons so fission efficiency skyrockets!","needsCollider":false},{"z":7,"sym":"N","zh":"Nitrogen","en":"Nitrogen","mass":"14.007","col":15,"row":2,"cat":"Nonmetal","catKey":"nonmetal","fact":"Almost 4/5 of every breath you take is Nitrogen! Liquid nitrogen is so freezing cold (-196 °C) that it can freeze a rose solid like glass in seconds.","shells":[2,5],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#A78BFA","rColorName":"Liquid Nitrogen Aurora","rRole":"coolant","rMw":0,"rHeat":-32,"rNote":"Freezing -196 °C liquid Nitrogen mist rushes into the cooling towers—instant chill!","needsCollider":false},{"z":8,"sym":"O","zh":"Oxygen","en":"Oxygen","mass":"15.999","col":16,"row":2,"cat":"Nonmetal","catKey":"nonmetal","fact":"Oxygen makes up 21% of the air we breathe. Freeze it down to -183 °C and liquid oxygen turns pale sky-blue—and even sticks to magnets!","shells":[2,6],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#60A5FA","rColorName":"Liquid Oxygen Ice Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Haha, nuclear fission doesn’t need Oxygen to burn—but Starlight Town loves the fresh air!","needsCollider":false},{"z":9,"sym":"F","zh":"Fluorine","en":"Fluorine","mass":"18.998403","col":17,"row":2,"cat":"Nonmetal","catKey":"nonmetal","fact":"Fluorine is the most chemically hyperactive nonmetal, yet gentle fluoride inside toothpaste protects your teeth from cavities!","shells":[2,7],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#7DD3FC","rColorName":"Cosmic Nebula Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Fluorine (F) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":10,"sym":"Ne","zh":"Neon","en":"Neon","mass":"20.17976","col":18,"row":2,"cat":"Noble Gas","catKey":"noble","fact":"Zap Neon gas with electricity inside a glass tube and it bursts into dazzling orange-red neon city signs!","shells":[2,8],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#FF5522","rColorName":"Blazing Neon Orange","rRole":"town","rMw":0,"rHeat":0,"rNote":"Neon tubes light up bright orange-red across Starlight Town’s neon food street!","needsCollider":false},{"z":11,"sym":"Na","zh":"Sodium","en":"Sodium","mass":"22.989769","col":1,"row":3,"cat":"Alkali Metal","catKey":"alkali","fact":"Pure Sodium metal is soft enough to slice with a butter knife and fizzes wildly on water. Paired with Chlorine, it becomes everyday table salt!","shells":[2,8,1],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#FFD000","rColorName":"Golden Sodium Flame","rRole":"coolant","rMw":0,"rHeat":-38,"rNote":"Liquid Sodium cooling loop whirrs to life with a dazzling golden flame!","needsCollider":false},{"z":12,"sym":"Mg","zh":"Magnesium","en":"Magnesium","mass":"24.305","col":2,"row":3,"cat":"Alkaline Earth Metal","catKey":"alkaline","fact":"Right at the center of every green leaf’s chlorophyll molecule sits a Magnesium atom! Burning Magnesium shines bright like a mini sun.","shells":[2,8,2],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#FFFFFF","rColorName":"Supernova White Flash","rRole":"boost","rMw":0,"rHeat":0,"rNote":"BOOM! Blinding supernova-white Magnesium light illuminates the whole town!","needsCollider":false},{"z":13,"sym":"Al","zh":"Aluminium","en":"Aluminium","mass":"26.981539","col":13,"row":3,"cat":"Post-Transition Metal","catKey":"post","fact":"Aluminum is the most abundant metal in Earth’s crust—super light and rust-proof, perfect for soda cans and giant airplanes.","shells":[2,8,3],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#2DD4A8","rColorName":"Mint Metal Spark","rRole":"town","rMw":0,"rHeat":0,"rNote":"Aluminium (Al) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":14,"sym":"Si","zh":"Silicon","en":"Silicon","mass":"28.085","col":14,"row":3,"cat":"Metalloid","catKey":"metalloid","fact":"Beach sand is mostly Silicon dioxide—and ultra-pure Silicon crystals are the brains inside every computer, tablet, and AI chip!","shells":[2,8,4],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#38BDF8","rColorName":"Silicon Chip Cyan","rRole":"boost","rMw":30,"rHeat":6,"rNote":"Ultra-pure Silicon chips upgrade the power plant control computers for bonus output!","needsCollider":false},{"z":15,"sym":"P","zh":"Phosphorus","en":"Phosphorus","mass":"30.973762","col":15,"row":3,"cat":"Nonmetal","catKey":"nonmetal","fact":"Phosphorus is a key building block of DNA! White phosphorus even glows with an eerie greenish light in the dark.","shells":[2,8,5],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#7DD3FC","rColorName":"Cosmic Nebula Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Phosphorus (P) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":16,"sym":"S","zh":"Sulfur","en":"Sulfur","mass":"32.06","col":16,"row":3,"cat":"Nonmetal","catKey":"nonmetal","fact":"Yellow Sulfur crystals are found near volcanoes and hot springs—and burn with a mysterious electric blue-violet flame!","shells":[2,8,6],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#7DD3FC","rColorName":"Cosmic Nebula Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Sulfur (S) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":17,"sym":"Cl","zh":"Chlorine","en":"Chlorine","mass":"35.45","col":17,"row":3,"cat":"Nonmetal","catKey":"nonmetal","fact":"Pale yellow-green Chlorine keeps swimming pools clean and sparkling, and teams up with Sodium to make table salt.","shells":[2,8,7],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#7DD3FC","rColorName":"Cosmic Nebula Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Chlorine (Cl) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":18,"sym":"Ar","zh":"Argon","en":"Argon","mass":"39.9481","col":18,"row":3,"cat":"Noble Gas","catKey":"noble","fact":"Argon is a super chill noble gas that hates reacting with anything, so scientists use it as a protective shield inside light bulbs and spacecraft welds.","shells":[2,8,8],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#818CF8","rColorName":"Argon Electric Violet","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Noble gas Argon forms a glowing violet arc shield around the reactor!","needsCollider":false},{"z":19,"sym":"K","zh":"Potassium","en":"Potassium","mass":"39.09831","col":1,"row":4,"cat":"Alkali Metal","catKey":"alkali","fact":"Bananas are packed with Potassium to help your muscles and nerves work! In a flame test, Potassium glows a dreamy lilac-purple.","shells":[2,8,8,1],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#C084FC","rColorName":"Dreamy Lilac Flame","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Dreamy lilac Potassium flame! Liquid NaK alloy helps chill the cooling pipes!","needsCollider":false},{"z":20,"sym":"Ca","zh":"Calcium","en":"Calcium","mass":"40.0784","col":2,"row":4,"cat":"Alkaline Earth Metal","catKey":"alkaline","fact":"Your bones, teeth, seashells, and coral reefs are all built strong by Calcium! In fireworks, Calcium burns brick-orange.","shells":[2,8,8,2],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#FF7A45","rColorName":"Brick-Orange Flame","rRole":"town","rMw":0,"rHeat":0,"rNote":"Warm brick-orange Calcium sparks! Great for building marble plazas in town!","needsCollider":false},{"z":21,"sym":"Sc","zh":"Scandium","en":"Scandium","mass":"44.955908","col":3,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Scandium (Sc, #21) is a fascinating transition metal with a melting point around 1541 °C and atomic mass 44.955908.","shells":[2,8,9,2],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Scandium (Sc) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":22,"sym":"Ti","zh":"Titanium","en":"Titanium","mass":"47.8671","col":4,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Titanium is super strong, feather-light, and never rusts in seawater—a top choice for rockets, submarines, and spaceframes.","shells":[2,8,10,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Titanium (Ti) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":23,"sym":"V","zh":"Vanadium","en":"Vanadium","mass":"50.94151","col":5,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Vanadium (V, #23) is a fascinating transition metal with a melting point around 1910 °C and atomic mass 50.94151.","shells":[2,8,11,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Vanadium (V) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":24,"sym":"Cr","zh":"Chromium","en":"Chromium","mass":"51.99616","col":6,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Chromium (Cr, #24) is a fascinating transition metal with a melting point around 1907 °C and atomic mass 51.99616.","shells":[2,8,12,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Chromium (Cr) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":25,"sym":"Mn","zh":"Manganese","en":"Manganese","mass":"54.938044","col":7,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Manganese (Mn, #25) is a fascinating transition metal with a melting point around 1246 °C and atomic mass 54.938044.","shells":[2,8,13,2],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Manganese (Mn) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":26,"sym":"Fe","zh":"Iron","en":"Iron","mass":"55.8452","col":8,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Earth’s blazing hot core is mostly Iron! Iron has the most stable atomic nucleus in the cosmos—the final stopping point of star fusion.","shells":[2,8,14,2],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#EF4444","rColorName":"Iron-Core Crimson","rRole":"iron_egg","rMw":0,"rHeat":0,"rNote":"Cosmic Physics Easter Egg! Iron is too stable to fuse or split—so it builds the Steel Sea Bridge instead!","needsCollider":false},{"z":27,"sym":"Co","zh":"Cobalt","en":"Cobalt","mass":"58.933194","col":9,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Cobalt (Co, #27) is a fascinating transition metal with a melting point around 1495 °C and atomic mass 58.933194.","shells":[2,8,15,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Cobalt (Co) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":28,"sym":"Ni","zh":"Nickel","en":"Nickel","mass":"58.69344","col":10,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Nickel (Ni, #28) is a fascinating transition metal with a melting point around 1455 °C and atomic mass 58.69344.","shells":[2,8,16,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Nickel (Ni) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":29,"sym":"Cu","zh":"Copper","en":"Copper","mass":"63.5463","col":11,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Copper is a champion electricity conductor and turns flames a gorgeous emerald peacock-green! Almost every wire in your house uses Copper.","shells":[2,8,17,2],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#00E699","rColorName":"Peacock Emerald Flame","rRole":"boost","rMw":50,"rHeat":8,"rNote":"Gorgeous peacock-green flame! Pure Copper cables supercharge the town’s power grid!","needsCollider":false},{"z":30,"sym":"Zn","zh":"Zinc","en":"Zinc","mass":"65.382","col":12,"row":4,"cat":"Transition Metal","catKey":"transition","fact":"Zinc (Zn, #30) is a fascinating transition metal with a melting point around 420 °C and atomic mass 65.382.","shells":[2,8,18,2],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Zinc (Zn) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":31,"sym":"Ga","zh":"Gallium","en":"Gallium","mass":"69.7231","col":13,"row":4,"cat":"Post-Transition Metal","catKey":"post","fact":"Gallium is a magical metal that melts at 29.8 °C—hold a solid lump in your warm hand and it turns into a shiny silver puddle!","shells":[2,8,18,3],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#2DD4A8","rColorName":"Mint Metal Spark","rRole":"town","rMw":0,"rHeat":0,"rNote":"Gallium (Ga) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":32,"sym":"Ge","zh":"Germanium","en":"Germanium","mass":"72.6308","col":14,"row":4,"cat":"Metalloid","catKey":"metalloid","fact":"Germanium (Ge, #32) is a fascinating metalloid with a melting point around 938 °C and atomic mass 72.6308.","shells":[2,8,18,4],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#38BDF8","rColorName":"Semiconductor Cyan","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Germanium (Ge) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":33,"sym":"As","zh":"Arsenic","en":"Arsenic","mass":"74.921596","col":15,"row":4,"cat":"Metalloid","catKey":"metalloid","fact":"Arsenic (As, #33) is a fascinating metalloid with a melting point around 614 °C and atomic mass 74.921596.","shells":[2,8,18,5],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#38BDF8","rColorName":"Semiconductor Cyan","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Arsenic (As) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":34,"sym":"Se","zh":"Selenium","en":"Selenium","mass":"78.9718","col":16,"row":4,"cat":"Nonmetal","catKey":"nonmetal","fact":"Selenium (Se, #34) is a fascinating nonmetal with a melting point around 221 °C and atomic mass 78.9718.","shells":[2,8,18,6],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#7DD3FC","rColorName":"Cosmic Nebula Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Selenium (Se) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":35,"sym":"Br","zh":"Bromine","en":"Bromine","mass":"79.904","col":17,"row":4,"cat":"Nonmetal","catKey":"nonmetal","fact":"Bromine (Br, #35) is a fascinating nonmetal with a melting point around -7 °C and atomic mass 79.904.","shells":[2,8,18,7],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#7DD3FC","rColorName":"Cosmic Nebula Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Bromine (Br) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":36,"sym":"Kr","zh":"Krypton","en":"Krypton","mass":"83.7982","col":18,"row":4,"cat":"Noble Gas","catKey":"noble","fact":"Krypton glows ghostly violet-white in high-speed camera flashes and futuristic laser beams.","shells":[2,8,18,8],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#A78BFA","rColorName":"Noble Gas Neon","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Krypton (Kr) flows through the cooling pipes (0 MW, chills the core)!","needsCollider":false},{"z":37,"sym":"Rb","zh":"Rubidium","en":"Rubidium","mass":"85.46783","col":1,"row":5,"cat":"Alkali Metal","catKey":"alkali","fact":"Rubidium (Rb, #37) is a fascinating alkali metal with a melting point around 39 °C and atomic mass 85.46783.","shells":[2,8,18,8,1],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#FF6B57","rColorName":"Alkali Flame","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Rubidium (Rb) flows through the cooling pipes (0 MW, chills the core)!","needsCollider":false},{"z":38,"sym":"Sr","zh":"Strontium","en":"Strontium","mass":"87.621","col":2,"row":5,"cat":"Alkaline Earth Metal","catKey":"alkaline","fact":"Ever wonder what makes fireworks burst deep crimson red? That’s Strontium!","shells":[2,8,18,8,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#FF2E63","rColorName":"Firework Ruby Red","rRole":"town","rMw":0,"rHeat":0,"rNote":"Deep ruby-red Strontium firework show lights up the Starlight Town sky!","needsCollider":false},{"z":39,"sym":"Y","zh":"Yttrium","en":"Yttrium","mass":"88.905842","col":3,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Yttrium (Y, #39) is a fascinating transition metal with a melting point around 1526 °C and atomic mass 88.905842.","shells":[2,8,18,9,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Yttrium (Y) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":40,"sym":"Zr","zh":"Zirconium","en":"Zirconium","mass":"91.2242","col":4,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Zirconium resists intense heat and lets neutrons pass right through, so real nuclear plants wrap fuel pellets in Zirconium alloy tubes!","shells":[2,8,18,10,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":40,"rHeat":10,"rNote":"Zirconium fuel cladding shields the uranium pellets for ultra-smooth power output!","needsCollider":false},{"z":41,"sym":"Nb","zh":"Niobium","en":"Niobium","mass":"92.906372","col":5,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Niobium (Nb, #41) is a fascinating transition metal with a melting point around 2477 °C and atomic mass 92.906372.","shells":[2,8,18,11,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Niobium (Nb) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":42,"sym":"Mo","zh":"Molybdenum","en":"Molybdenum","mass":"95.951","col":6,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Molybdenum (Mo, #42) is a fascinating transition metal with a melting point around 2623 °C and atomic mass 95.951.","shells":[2,8,18,12,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Molybdenum (Mo) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":43,"sym":"Tc","zh":"Technetium","en":"Technetium","mass":"[98]","col":7,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Technetium was the very first element ever synthesized artificially by humans—you need a particle collider to forge it!","shells":[2,8,18,13,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Technetium (Tc) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":true},{"z":44,"sym":"Ru","zh":"Ruthenium","en":"Ruthenium","mass":"101.072","col":8,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Ruthenium (Ru, #44) is a fascinating transition metal with a melting point around 2334 °C and atomic mass 101.072.","shells":[2,8,18,14,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Ruthenium (Ru) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":45,"sym":"Rh","zh":"Rhodium","en":"Rhodium","mass":"102.905502","col":9,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Rhodium (Rh, #45) is a fascinating transition metal with a melting point around 1964 °C and atomic mass 102.905502.","shells":[2,8,18,15,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Rhodium (Rh) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":46,"sym":"Pd","zh":"Palladium","en":"Palladium","mass":"106.421","col":10,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Palladium (Pd, #46) is a fascinating transition metal with a melting point around 1555 °C and atomic mass 106.421.","shells":[2,8,18,16,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Palladium (Pd) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":47,"sym":"Ag","zh":"Silver","en":"Silver","mass":"107.86822","col":11,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Silver is the #1 best conductor of electricity of all metals! Ancient coins, mirrors, and modern solar panels all love Silver.","shells":[2,8,18,17,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#E2E8F0","rColorName":"Moonlight Silver","rRole":"boost","rMw":60,"rHeat":5,"rNote":"Champion conductor Silver upgrades the substation with moonlight glow!","needsCollider":false},{"z":48,"sym":"Cd","zh":"Cadmium","en":"Cadmium","mass":"112.4144","col":12,"row":5,"cat":"Transition Metal","catKey":"transition","fact":"Cadmium is a star neutron-gobbler used in real nuclear control rods to keep chain reactions calm and steady.","shells":[2,8,18,18,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#34D399","rColorName":"Cadmium Rod Teal","rRole":"control","rMw":-70,"rHeat":-75,"rNote":"Cadmium control rods lowered! Gobbling up runaway neutrons to drop power (-70 MW) and stabilize temperature!","needsCollider":false},{"z":49,"sym":"In","zh":"Indium","en":"Indium","mass":"114.8181","col":13,"row":5,"cat":"Post-Transition Metal","catKey":"post","fact":"Indium (In, #49) is a fascinating post-transition metal with a melting point around 157 °C and atomic mass 114.8181.","shells":[2,8,18,18,3],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#2DD4A8","rColorName":"Mint Metal Spark","rRole":"town","rMw":0,"rHeat":0,"rNote":"Indium (In) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":50,"sym":"Sn","zh":"Tin","en":"Tin","mass":"118.7107","col":14,"row":5,"cat":"Post-Transition Metal","catKey":"post","fact":"Tin has been mixed with Copper for 5,000 years to make Bronze—and bends with a funny crackling sound called “tin cry”!","shells":[2,8,18,18,4],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#2DD4A8","rColorName":"Mint Metal Spark","rRole":"town","rMw":0,"rHeat":0,"rNote":"Tin (Sn) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":51,"sym":"Sb","zh":"Antimony","en":"Antimony","mass":"121.7601","col":15,"row":5,"cat":"Metalloid","catKey":"metalloid","fact":"Antimony (Sb, #51) is a fascinating metalloid with a melting point around 631 °C and atomic mass 121.7601.","shells":[2,8,18,18,5],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#38BDF8","rColorName":"Semiconductor Cyan","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Antimony (Sb) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":52,"sym":"Te","zh":"Tellurium","en":"Tellurium","mass":"127.603","col":16,"row":5,"cat":"Metalloid","catKey":"metalloid","fact":"Tellurium (Te, #52) is a fascinating metalloid with a melting point around 450 °C and atomic mass 127.603.","shells":[2,8,18,18,6],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#38BDF8","rColorName":"Semiconductor Cyan","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Tellurium (Te) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":53,"sym":"I","zh":"Iodine","en":"Iodine","mass":"126.904473","col":17,"row":5,"cat":"Nonmetal","catKey":"nonmetal","fact":"Deep violet Iodine crystals turn straight from solid into purple vapor without melting first (sublimation)!","shells":[2,8,18,18,7],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#7DD3FC","rColorName":"Cosmic Nebula Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Iodine (I) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":54,"sym":"Xe","zh":"Xenon","en":"Xenon","mass":"131.2936","col":18,"row":5,"cat":"Noble Gas","catKey":"noble","fact":"Xenon powers ultra-bright headlights AND deep-space ion thrusters that gently push NASA spacecraft across the solar system!","shells":[2,8,18,18,8],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#6366F1","rColorName":"Deep-Space Xenon Blue","rRole":"town","rMw":0,"rHeat":0,"rNote":"Deep-space Xenon ion blue glows across the rocket launchpad!","needsCollider":false},{"z":55,"sym":"Cs","zh":"Cesium","en":"Cesium","mass":"132.905452","col":1,"row":6,"cat":"Alkali Metal","catKey":"alkali","fact":"Cesium (Cs, #55) is a fascinating alkali metal with a melting point around 29 °C and atomic mass 132.905452.","shells":[2,8,18,18,8,1],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#FF6B57","rColorName":"Alkali Flame","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Cesium (Cs) flows through the cooling pipes (0 MW, chills the core)!","needsCollider":false},{"z":56,"sym":"Ba","zh":"Barium","en":"Barium","mass":"137.3277","col":2,"row":6,"cat":"Alkaline Earth Metal","catKey":"alkaline","fact":"Barium paints fireworks bright apple-green and blocks X-rays like a superhero shield.","shells":[2,8,18,18,8,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#84CC16","rColorName":"Apple-Green Firework","rRole":"town","rMw":0,"rHeat":0,"rNote":"Crisp apple-green Barium fireworks burst above the Ferris wheel!","needsCollider":false},{"z":57,"sym":"La","zh":"Lanthanum","en":"Lanthanum","mass":"138.905477","col":3,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Lanthanum (La, #57) is a fascinating lanthanide with a melting point around 920 °C and atomic mass 138.905477.","shells":[2,8,18,19,8,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Lanthanum (La) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":58,"sym":"Ce","zh":"Cerium","en":"Cerium","mass":"140.1161","col":4,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Cerium (Ce, #58) is a fascinating lanthanide with a melting point around 795 °C and atomic mass 140.1161.","shells":[2,8,18,20,8,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Cerium (Ce) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":59,"sym":"Pr","zh":"Praseodymium","en":"Praseodymium","mass":"140.907662","col":5,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Praseodymium (Pr, #59) is a fascinating lanthanide with a melting point around 935 °C and atomic mass 140.907662.","shells":[2,8,18,21,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Praseodymium (Pr) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":60,"sym":"Nd","zh":"Neodymium","en":"Neodymium","mass":"144.2423","col":6,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Neodymium (Nd, #60) is a fascinating lanthanide with a melting point around 1024 °C and atomic mass 144.2423.","shells":[2,8,18,22,8,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Neodymium (Nd) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":61,"sym":"Pm","zh":"Promethium","en":"Promethium","mass":"[145]","col":7,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Promethium (Pm, #61) is a fascinating lanthanide with a melting point around 1042 °C and atomic mass [145].","shells":[2,8,18,23,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Promethium (Pm) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":true},{"z":62,"sym":"Sm","zh":"Samarium","en":"Samarium","mass":"150.362","col":8,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Samarium makes ultra-strong magnets and also absorbs stray neutrons inside nuclear reactors!","shells":[2,8,18,24,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"control","rMw":-50,"rHeat":-55,"rNote":"Samarium control rods engaged! Smoothly absorbing neutrons (-50 MW) to cool down the core!","needsCollider":false},{"z":63,"sym":"Eu","zh":"Europium","en":"Europium","mass":"151.9641","col":9,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Europium (Eu, #63) is a fascinating lanthanide with a melting point around 826 °C and atomic mass 151.9641.","shells":[2,8,18,25,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Europium (Eu) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":64,"sym":"Gd","zh":"Gadolinium","en":"Gadolinium","mass":"157.253","col":10,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Gadolinium is the #1 champion neutron absorber on the entire periodic table—an unstoppable reactor brake!","shells":[2,8,18,26,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"control","rMw":-65,"rHeat":-70,"rNote":"Gadolinium is the #1 neutron-absorbing champ! Instantly cutting power (-65 MW) and chilling the core!","needsCollider":false},{"z":65,"sym":"Tb","zh":"Terbium","en":"Terbium","mass":"158.925352","col":11,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Terbium (Tb, #65) is a fascinating lanthanide with a melting point around 1356 °C and atomic mass 158.925352.","shells":[2,8,18,27,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Terbium (Tb) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":66,"sym":"Dy","zh":"Dysprosium","en":"Dysprosium","mass":"162.5001","col":12,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Dysprosium (Dy, #66) is a fascinating lanthanide with a melting point around 1407 °C and atomic mass 162.5001.","shells":[2,8,18,28,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Dysprosium (Dy) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":67,"sym":"Ho","zh":"Holmium","en":"Holmium","mass":"164.930332","col":13,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Holmium (Ho, #67) is a fascinating lanthanide with a melting point around 1461 °C and atomic mass 164.930332.","shells":[2,8,18,29,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Holmium (Ho) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":68,"sym":"Er","zh":"Erbium","en":"Erbium","mass":"167.2593","col":14,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Erbium (Er, #68) is a fascinating lanthanide with a melting point around 1529 °C and atomic mass 167.2593.","shells":[2,8,18,30,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Erbium (Er) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":69,"sym":"Tm","zh":"Thulium","en":"Thulium","mass":"168.934222","col":15,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Thulium (Tm, #69) is a fascinating lanthanide with a melting point around 1545 °C and atomic mass 168.934222.","shells":[2,8,18,31,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Thulium (Tm) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":70,"sym":"Yb","zh":"Ytterbium","en":"Ytterbium","mass":"173.0451","col":16,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Ytterbium (Yb, #70) is a fascinating lanthanide with a melting point around 824 °C and atomic mass 173.0451.","shells":[2,8,18,32,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Ytterbium (Yb) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":71,"sym":"Lu","zh":"Lutetium","en":"Lutetium","mass":"174.96681","col":17,"row":9,"cat":"Lanthanide","catKey":"lanthanide","fact":"Lutetium (Lu, #71) is a fascinating lanthanide with a melting point around 1652 °C and atomic mass 174.96681.","shells":[2,8,18,32,9,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#F472B6","rColorName":"Rare-Earth Laser Pink","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Lutetium (Lu) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":72,"sym":"Hf","zh":"Hafnium","en":"Hafnium","mass":"178.492","col":4,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Hafnium control rods are famous inside nuclear submarines because they absorb neutrons without melting at extreme temperatures.","shells":[2,8,18,32,10,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"control","rMw":-55,"rHeat":-60,"rNote":"Nuclear-submarine Hafnium control rods locked in! Precision power drop (-55 MW) prevents overheating!","needsCollider":false},{"z":73,"sym":"Ta","zh":"Tantalum","en":"Tantalum","mass":"180.947882","col":5,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Tantalum (Ta, #73) is a fascinating transition metal with a melting point around 3017 °C and atomic mass 180.947882.","shells":[2,8,18,32,11,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Tantalum (Ta) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":74,"sym":"W","zh":"Tungsten","en":"Tungsten","mass":"183.841","col":6,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Tungsten has the highest melting point of any pure metal (3,422 °C)—that’s why classic light bulb filaments glow white-hot without melting!","shells":[2,8,18,32,12,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Tungsten (W) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":75,"sym":"Re","zh":"Rhenium","en":"Rhenium","mass":"186.2071","col":7,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Rhenium (Re, #75) is a fascinating transition metal with a melting point around 3186 °C and atomic mass 186.2071.","shells":[2,8,18,32,13,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Rhenium (Re) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":76,"sym":"Os","zh":"Osmium","en":"Osmium","mass":"190.233","col":8,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Osmium (Os, #76) is a fascinating transition metal with a melting point around 3033 °C and atomic mass 190.233.","shells":[2,8,18,32,14,2],"g4":"","rarity":"SSR","rarityLabel":"Legendary","cost":8,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Osmium (Os) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":77,"sym":"Ir","zh":"Iridium","en":"Iridium","mass":"192.2173","col":9,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Iridium (Ir, #77) is a fascinating transition metal with a melting point around 2446 °C and atomic mass 192.2173.","shells":[2,8,18,32,15,2],"g4":"","rarity":"SSR","rarityLabel":"Legendary","cost":8,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Iridium (Ir) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":78,"sym":"Pt","zh":"Platinum","en":"Platinum","mass":"195.0849","col":10,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Platinum (Pt, #78) is a fascinating transition metal with a melting point around 1768 °C and atomic mass 195.0849.","shells":[2,8,18,32,16,2],"g4":"","rarity":"SSR","rarityLabel":"Legendary","cost":8,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Platinum (Pt) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":79,"sym":"Au","zh":"Gold","en":"Gold","mass":"196.966569","col":11,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Gold is so stretchy that 1 gram can be pulled into a wire 2 miles long! Most Gold on Earth was forged when neutron stars collided in space.","shells":[2,8,18,32,17,2],"g4":"","rarity":"SSR","rarityLabel":"Legendary","cost":8,"rColor":"#FACC15","rColorName":"Imperial Gold","rRole":"boost","rMw":85,"rHeat":10,"rNote":"Legendary Imperial Gold contacts supercharge the main reactor console!","needsCollider":false},{"z":80,"sym":"Hg","zh":"Mercury","en":"Mercury","mass":"200.5923","col":12,"row":6,"cat":"Transition Metal","catKey":"transition","fact":"Mercury is the only metal that stays liquid at room temperature—like rolling silver raindrops (but toxic, never touch!).","shells":[2,8,18,32,18,2],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Mercury (Hg) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":81,"sym":"Tl","zh":"Thallium","en":"Thallium","mass":"204.38","col":13,"row":6,"cat":"Post-Transition Metal","catKey":"post","fact":"Thallium (Tl, #81) is a fascinating post-transition metal with a melting point around 304 °C and atomic mass 204.38.","shells":[2,8,18,32,18,3],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#2DD4A8","rColorName":"Mint Metal Spark","rRole":"town","rMw":0,"rHeat":0,"rNote":"Thallium (Tl) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":82,"sym":"Pb","zh":"Lead","en":"Lead","mass":"207.21","col":14,"row":6,"cat":"Post-Transition Metal","catKey":"post","fact":"Dense, heavy Lead stops gamma rays and X-rays cold, acting as the ultimate radiation shield for nuclear labs.","shells":[2,8,18,32,18,4],"g4":"","rarity":"N","rarityLabel":"Common","cost":1,"rColor":"#94A3B8","rColorName":"Lead Shield Silver","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Heavy Lead radiation shield cools and protects the containment dome!","needsCollider":false},{"z":83,"sym":"Bi","zh":"Bismuth","en":"Bismuth","mass":"208.980401","col":15,"row":6,"cat":"Post-Transition Metal","catKey":"post","fact":"Bismuth (Bi, #83) is a fascinating post-transition metal with a melting point around 272 °C and atomic mass 208.980401.","shells":[2,8,18,32,18,5],"g4":"","rarity":"R","rarityLabel":"Rare","cost":2,"rColor":"#2DD4A8","rColorName":"Mint Metal Spark","rRole":"town","rMw":0,"rHeat":0,"rNote":"Bismuth (Bi) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":84,"sym":"Po","zh":"Polonium","en":"Polonium","mass":"[209]","col":16,"row":6,"cat":"Post-Transition Metal","catKey":"post","fact":"Polonium (Po, #84) is a fascinating post-transition metal with a melting point around 254 °C and atomic mass [209].","shells":[2,8,18,32,18,6],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#2DD4A8","rColorName":"Mint Metal Spark","rRole":"town","rMw":0,"rHeat":0,"rNote":"Polonium (Po) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":false},{"z":85,"sym":"At","zh":"Astatine","en":"Astatine","mass":"[210]","col":17,"row":6,"cat":"Metalloid","catKey":"metalloid","fact":"Astatine (At, #85) is a fascinating metalloid with a melting point around 302 °C and atomic mass [210].","shells":[2,8,18,32,18,7],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#38BDF8","rColorName":"Semiconductor Cyan","rRole":"boost","rMw":0,"rHeat":0,"rNote":"Astatine (At) isn’t nuclear fuel (0 MW), so it puts on a cool chemistry show for Starlight Town!","needsCollider":true},{"z":86,"sym":"Rn","zh":"Radon","en":"Radon","mass":"[222]","col":18,"row":6,"cat":"Noble Gas","catKey":"noble","fact":"Radon (Rn, #86) is a fascinating noble gas with a melting point around -71 °C and atomic mass [222].","shells":[2,8,18,32,18,8],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#A78BFA","rColorName":"Noble Gas Neon","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Radon (Rn) flows through the cooling pipes (0 MW, chills the core)!","needsCollider":false},{"z":87,"sym":"Fr","zh":"Francium","en":"Francium","mass":"[223]","col":1,"row":7,"cat":"Alkali Metal","catKey":"alkali","fact":"Francium (Fr, #87) is a fascinating alkali metal with a melting point around 27 °C and atomic mass [223].","shells":[2,8,18,32,18,8,1],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#FF6B57","rColorName":"Alkali Flame","rRole":"coolant","rMw":0,"rHeat":-30,"rNote":"Francium (Fr) flows through the cooling pipes (0 MW, chills the core)!","needsCollider":true},{"z":88,"sym":"Ra","zh":"Radium","en":"Radium","mass":"[226]","col":2,"row":7,"cat":"Alkaline Earth Metal","catKey":"alkaline","fact":"Discovered by Marie Curie, radioactive Radium glows softly pale blue in the dark and transformed modern physics.","shells":[2,8,18,32,18,8,2],"g4":"","rarity":"SSR","rarityLabel":"Legendary","cost":8,"rColor":"#38BDF8","rColorName":"Radium Ghost Blue","rRole":"fission","rMw":95,"rHeat":85,"rNote":"Radium (Ra) triggers a heavy-nucleus fission chain reaction! Massive +95 MW power surge!","needsCollider":false},{"z":89,"sym":"Ac","zh":"Actinium","en":"Actinium","mass":"[227]","col":3,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Actinium (Ac, #89) is a fascinating actinide with a melting point around 1227 °C and atomic mass [227].","shells":[2,8,18,32,19,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Actinium (Ac) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":false},{"z":90,"sym":"Th","zh":"Thorium","en":"Thorium","mass":"232.03774","col":4,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Thorium is an abundant nuclear fuel candidate that can breed fresh fission fuel for next-generation clean reactors.","shells":[2,8,18,32,20,8,2],"g4":"","rarity":"SSR","rarityLabel":"Legendary","cost":8,"rColor":"#22D3EE","rColorName":"Thorium Amber Glow","rRole":"fission","rMw":115,"rHeat":85,"rNote":"Thorium (Th) triggers a heavy-nucleus fission chain reaction! Massive +115 MW power surge!","needsCollider":false},{"z":91,"sym":"Pa","zh":"Protactinium","en":"Protactinium","mass":"231.035882","col":5,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Protactinium (Pa, #91) is a fascinating actinide with a melting point around 1568 °C and atomic mass 231.035882.","shells":[2,8,18,32,21,8,2],"g4":"","rarity":"SR","rarityLabel":"Epic","cost":4,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Protactinium (Pa) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":false},{"z":92,"sym":"U","zh":"Uranium","en":"Uranium","mass":"238.028913","col":6,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Uranium-235 powers real nuclear power plants! Splitting a single Uranium atom releases millions of times more energy than burning coal.","shells":[2,8,18,32,22,8,2],"g4":"","rarity":"SSR","rarityLabel":"Legendary","cost":8,"rColor":"#00E5FF","rColorName":"Cherenkov Reactor Blue","rRole":"fission","rMw":145,"rHeat":85,"rNote":"Uranium (U) triggers a heavy-nucleus fission chain reaction! Massive +145 MW power surge!","needsCollider":false},{"z":93,"sym":"Np","zh":"Neptunium","en":"Neptunium","mass":"[237]","col":7,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Neptunium (Np, #93) is a fascinating actinide with a melting point around 639 °C and atomic mass [237].","shells":[2,8,18,32,23,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Neptunium (Np) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":94,"sym":"Pu","zh":"Plutonium","en":"Plutonium","mass":"[244]","col":8,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Plutonium-238’s steady warmth powers the nuclear batteries inside Voyager 1, Curiosity, and Perseverance on Mars!","shells":[2,8,18,32,24,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#38F9D7","rColorName":"Plutonium Plasma Violet","rRole":"fission","rMw":170,"rHeat":85,"rNote":"Plutonium (Pu) triggers a heavy-nucleus fission chain reaction! Massive +170 MW power surge!","needsCollider":true},{"z":95,"sym":"Am","zh":"Americium","en":"Americium","mass":"[243]","col":9,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Americium (Am, #95) is a fascinating actinide with a melting point around 1176 °C and atomic mass [243].","shells":[2,8,18,32,25,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Americium (Am) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":96,"sym":"Cm","zh":"Curium","en":"Curium","mass":"[247]","col":10,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Curium (Cm, #96) is a fascinating actinide with a melting point around 1340 °C and atomic mass [247].","shells":[2,8,18,32,26,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Curium (Cm) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":97,"sym":"Bk","zh":"Berkelium","en":"Berkelium","mass":"[247]","col":11,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Berkelium (Bk, #97) is a fascinating actinide with a melting point around 986 °C and atomic mass [247].","shells":[2,8,18,32,27,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Berkelium (Bk) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":98,"sym":"Cf","zh":"Californium","en":"Californium","mass":"[251]","col":12,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Californium (Cf, #98) is a fascinating actinide with a melting point around 900 °C and atomic mass [251].","shells":[2,8,18,32,28,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#F472B6","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":190,"rHeat":85,"rNote":"Californium (Cf) triggers a heavy-nucleus fission chain reaction! Massive +190 MW power surge!","needsCollider":true},{"z":99,"sym":"Es","zh":"Einsteinium","en":"Einsteinium","mass":"[252]","col":13,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Einsteinium (Es, #99) is a fascinating actinide with a melting point around 860 °C and atomic mass [252].","shells":[2,8,18,32,29,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Einsteinium (Es) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":100,"sym":"Fm","zh":"Fermium","en":"Fermium","mass":"[257]","col":14,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Fermium (Fm, #100) is a fascinating actinide with a melting point around 1527 °C and atomic mass [257].","shells":[2,8,18,32,30,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Fermium (Fm) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":101,"sym":"Md","zh":"Mendelevium","en":"Mendelevium","mass":"[258]","col":15,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Mendelevium (Md, #101) is a super-rare synthetic actinide forged inside high-energy particle colliders!","shells":[2,8,18,32,31,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Mendelevium (Md) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":102,"sym":"No","zh":"Nobelium","en":"Nobelium","mass":"[259]","col":16,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Nobelium (No, #102) is a super-rare synthetic actinide forged inside high-energy particle colliders!","shells":[2,8,18,32,32,8,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Nobelium (No) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":103,"sym":"Lr","zh":"Lawrencium","en":"Lawrencium","mass":"[266]","col":17,"row":10,"cat":"Actinide","catKey":"actinide","fact":"Lawrencium (Lr, #103) is a super-rare synthetic actinide forged inside high-energy particle colliders!","shells":[2,8,18,32,32,9,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#34D399","rColorName":"Actinide Fission Glow","rRole":"fission","rMw":125,"rHeat":85,"rNote":"Lawrencium (Lr) triggers a heavy-nucleus fission chain reaction! Massive +125 MW power surge!","needsCollider":true},{"z":104,"sym":"Rf","zh":"Rutherfordium","en":"Rutherfordium","mass":"[267]","col":4,"row":7,"cat":"Transition Metal","catKey":"transition","fact":"Rutherfordium (Rf, #104) is a super-rare synthetic transition metal forged inside high-energy particle colliders!","shells":[2,8,18,32,32,10,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Rutherfordium (Rf) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":105,"sym":"Db","zh":"Dubnium","en":"Dubnium","mass":"[268]","col":5,"row":7,"cat":"Transition Metal","catKey":"transition","fact":"Dubnium (Db, #105) is a super-rare synthetic transition metal forged inside high-energy particle colliders!","shells":[2,8,18,32,32,11,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Dubnium (Db) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":106,"sym":"Sg","zh":"Seaborgium","en":"Seaborgium","mass":"[269]","col":6,"row":7,"cat":"Transition Metal","catKey":"transition","fact":"Seaborgium (Sg, #106) is a super-rare synthetic transition metal forged inside high-energy particle colliders!","shells":[2,8,18,32,32,12,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Seaborgium (Sg) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":107,"sym":"Bh","zh":"Bohrium","en":"Bohrium","mass":"[270]","col":7,"row":7,"cat":"Transition Metal","catKey":"transition","fact":"Bohrium (Bh, #107) is a super-rare synthetic transition metal forged inside high-energy particle colliders!","shells":[2,8,18,32,32,13,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Bohrium (Bh) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":108,"sym":"Hs","zh":"Hassium","en":"Hassium","mass":"[269]","col":8,"row":7,"cat":"Transition Metal","catKey":"transition","fact":"Hassium (Hs, #108) is a super-rare synthetic transition metal forged inside high-energy particle colliders!","shells":[2,8,18,32,32,14,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Hassium (Hs) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":109,"sym":"Mt","zh":"Meitnerium","en":"Meitnerium","mass":"[278]","col":9,"row":7,"cat":"Element","catKey":"unknown","fact":"Meitnerium (Mt, #109) is a super-rare synthetic element forged inside high-energy particle colliders!","shells":[2,8,18,32,32,15,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#C084FC","rColorName":"Cosmic Nebula Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Meitnerium (Mt) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":110,"sym":"Ds","zh":"Darmstadtium","en":"Darmstadtium","mass":"[281]","col":10,"row":7,"cat":"Element","catKey":"unknown","fact":"Darmstadtium (Ds, #110) is a super-rare synthetic element forged inside high-energy particle colliders!","shells":[2,8,18,32,32,16,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#C084FC","rColorName":"Cosmic Nebula Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Darmstadtium (Ds) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":111,"sym":"Rg","zh":"Roentgenium","en":"Roentgenium","mass":"[282]","col":11,"row":7,"cat":"Element","catKey":"unknown","fact":"Roentgenium (Rg, #111) is a super-rare synthetic element forged inside high-energy particle colliders!","shells":[2,8,18,32,32,17,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#C084FC","rColorName":"Cosmic Nebula Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Roentgenium (Rg) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":112,"sym":"Cn","zh":"Copernicium","en":"Copernicium","mass":"[285]","col":12,"row":7,"cat":"Transition Metal","catKey":"transition","fact":"Copernicium (Cn, #112) is a super-rare synthetic transition metal forged inside high-energy particle colliders!","shells":[2,8,18,32,32,18,2],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#60A5FA","rColorName":"Electric Arc Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Copernicium (Cn) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":113,"sym":"Nh","zh":"Nihonium","en":"Nihonium","mass":"[286]","col":13,"row":7,"cat":"Element","catKey":"unknown","fact":"Nihonium (Nh, #113) is a super-rare synthetic element forged inside high-energy particle colliders!","shells":[2,8,18,32,32,18,3],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#C084FC","rColorName":"Cosmic Nebula Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Nihonium (Nh) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":114,"sym":"Fl","zh":"Flerovium","en":"Flerovium","mass":"[289]","col":14,"row":7,"cat":"Post-Transition Metal","catKey":"post","fact":"Flerovium (Fl, #114) is a super-rare synthetic post-transition metal forged inside high-energy particle colliders!","shells":[2,8,18,32,32,18,4],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#2DD4A8","rColorName":"Mint Metal Spark","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Flerovium (Fl) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":115,"sym":"Mc","zh":"Moscovium","en":"Moscovium","mass":"[289]","col":15,"row":7,"cat":"Element","catKey":"unknown","fact":"Moscovium (Mc, #115) is a super-rare synthetic element forged inside high-energy particle colliders!","shells":[2,8,18,32,32,18,5],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#C084FC","rColorName":"Cosmic Nebula Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Moscovium (Mc) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":116,"sym":"Lv","zh":"Livermorium","en":"Livermorium","mass":"[293]","col":16,"row":7,"cat":"Element","catKey":"unknown","fact":"Livermorium (Lv, #116) is a super-rare synthetic element forged inside high-energy particle colliders!","shells":[2,8,18,32,32,18,6],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#C084FC","rColorName":"Cosmic Nebula Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Livermorium (Lv) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":117,"sym":"Ts","zh":"Tennessine","en":"Tennessine","mass":"[294]","col":17,"row":7,"cat":"Element","catKey":"unknown","fact":"Tennessine (Ts, #117) is a super-rare synthetic element forged inside high-energy particle colliders!","shells":[2,8,18,32,32,18,7],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#C084FC","rColorName":"Cosmic Nebula Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Tennessine (Ts) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true},{"z":118,"sym":"Og","zh":"Oganesson","en":"Oganesson","mass":"[294]","col":18,"row":7,"cat":"Element","catKey":"unknown","fact":"Oganesson (#118) is the heaviest element ever created by humanity—forged in a particle collider and lasting less than a millisecond!","shells":[2,8,18,32,32,18,8],"g4":"","rarity":"UR","rarityLabel":"Collider UR","cost":12,"rColor":"#E879F9","rColorName":"Cosmic Nebula Blue","rRole":"fission","rMw":220,"rHeat":85,"rNote":"Oganesson (Og) triggers a heavy-nucleus fission chain reaction! Massive +220 MW power surge!","needsCollider":true}];

  const BY_Z = Object.create(null);
  ELEMENTS.forEach(e => { BY_Z[e.z] = e; });

  function readJson(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
  }

  function writeJson(key, val) {
    try {
      localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (e) { return false; }
  }

  function getSources() {
    const en = readJson(EN_KEY) || {};
    const enRawStars = count(Number(en.stars) || 0);
    const enMastered = en.mastered ? Object.keys(en.mastered).filter(k => en.mastered[k]).length : 0;
    const enStars = Math.max(enMastered, enRawStars);

    const enReviewCount = count(Number(en.reviewCount) || 0);
    const enReviewNeed = EN_REVIEWS_PER_POWER - (enReviewCount % EN_REVIEWS_PER_POWER);
    const gameHits = count(Number(en.gameHits) || 0);
    const gamePower = Math.floor(gameHits / GAME_HITS_PER_POWER);
    const enPower = Math.floor(enReviewCount / EN_REVIEWS_PER_POWER) + gamePower + count(en.reviewRewards);

    return {
      enStars,
      enMastered,
      enPower,
      enReviewCount,
      enReviewNeed,
      gameHits,
      zhStars: 0,
      zhPower: 0,
      zhReviewCount: 0,
      zhReviewNeed: 2,
      enEnergy: enStars,
      enNextNeed: 1,
      zhEnergy: 0
    };
  }

  function loadHub() {
    const raw = readJson(HUB_KEY) || {};
    const lit = Array.isArray(raw.lit)
      ? Array.from(new Set(raw.lit.map(Number).filter(n => n >= 1 && n <= 118)))
      : [];
    if (!lit.includes(1)) lit.unshift(1);
    const meta = raw.litMeta && typeof raw.litMeta === "object" ? { ...raw.litMeta } : { "1": { source: "starter", cost: 0 } };
    const levels = raw.levels && typeof raw.levels === "object" ? { ...raw.levels } : {};
    lit.forEach(z => { if (!levels[z] || levels[z] < 1) levels[z] = 1; });

    const spentStars = typeof raw.spentStars === "number" && raw.spentStars >= 0 ? raw.spentStars : 0;
    const spentPower = typeof raw.spentPower === "number" && raw.spentPower >= 0 ? raw.spentPower : 0;
    const starBonus = Number(raw.starBonus) || 0;
    const powerBonus = typeof raw.powerBonus === "number" ? raw.powerBonus : 6; // +6 ⚡ welcome starter power!

    return {
      lit,
      litMeta: meta,
      levels,
      spentStars,
      spentPower,
      starBonus,
      powerBonus,
      theme: raw.theme === "cream" ? "cream" : "dark",
      spentEnergy: spentStars,
      bonus: starBonus
    };
  }

  function saveHub(h) {
    h.spentEnergy = h.spentStars;
    h.bonus = h.starBonus;
    return writeJson(HUB_KEY, h);
  }

  function getElementLevel(z) {
    const hub = loadHub();
    return hub.lit.includes(Number(z)) ? Math.min(3, Math.max(1, Number(hub.levels[z]) || 1)) : 0;
  }

  function getUpgradeCost(z, currentLevel) {
    const el = BY_Z[Number(z)];
    if (!el) return 999;
    const lv = currentLevel || getElementLevel(z) || 1;
    if (lv >= 3) return 0;
    return lv === 1 ? Math.max(2, el.cost) : Math.max(4, el.cost * 2);
  }

  function getElementEffectiveMw(z) {
    const el = BY_Z[Number(z)];
    if (!el) return 0;
    const lv = Math.max(1, getElementLevel(z) || 1);
    const mult = LEVEL_MULTS[lv] || 1;
    return el.rMw !== 0 ? Math.round(el.rMw * mult) : 0;
  }

  function getElementStageTitle(el, lv) {
    if (!el) return "";
    if (el.z === 1) return ["", "Lv.1 Protium (Standard H)", "Lv.2 Deuterium (Heavy Fusion)", "Lv.3 Tritium (Mini-Sun Ace)"][lv];
    if (el.z === 2) return ["", "Lv.1 Helium-4 (Cryo Coolant)", "Lv.2 Superfluid Helium", "Lv.3 Lunar Helium-3"][lv];
    if (el.z === 92) return ["", "Lv.1 Natural Uranium U-238", "Lv.2 Enriched Uranium U-235", "Lv.3 Aerospace Core U-235"][lv];
    return ["", "Lv.1 Standard Purity", "Lv.2 Enriched Core (×1.5 MW)", "Lv.3 Ultra-Pure Crystal (×2.2 MW)"][lv] || "Lv.1 Standard";
  }

  function getReactorGridState() {
    const r = readJson(REACTOR_KEY) || {};
    const now = Date.now();
    const powerUntil = Number(r.powerUntil) || 0;
    const remainMs = Math.max(0, powerUntil - now);
    const peakMw = Number(r.peakMw ?? r.activeMw) || 0;
    const spanMs = remainMs > 0
      ? Math.max(remainMs, Number(r.powerSpanMs) || Math.max(remainMs, POWER_HOURS_PER_UNIT * 3600000))
      : (Number(r.powerSpanMs) || 0);
    const ratio = spanMs > 0 ? Math.min(1, remainMs / spanMs) : 0;
    let effectiveMw = 0;
    if (remainMs > 0 && peakMw > 0) {
      effectiveMw = ratio >= 0.85 ? peakMw : Math.max(1, Math.round(peakMw * (ratio / 0.85)));
    }
    const isPowered = remainMs > 0 && effectiveMw > 0;
    const hadPowerBefore = powerUntil > 0 && powerUntil <= now && (Number(r.lastActiveMw) || peakMw || 0) > 0;
    return {
      now,
      powerUntil,
      powerSpanMs: spanMs,
      remainMs,
      remainHours: remainMs / 3600000,
      batteryPct: Math.round(ratio * 100),
      isDraining: isPowered && ratio < 0.85,
      isPowered,
      isBlackout: hadPowerBefore && !isPowered,
      peakMw: isPowered ? peakMw : 0,
      activeMw: effectiveMw,
      activeTemp: isPowered ? Math.max(28, Math.round(28 + ((Number(r.activeTemp) || 28) - 28) * (peakMw > 0 ? effectiveMw / peakMw : 1))) : 28,
      droppedCount: isPowered ? count(Number(r.droppedCount) || 0) : 0,
      droppedZ: isPowered && Array.isArray(r.droppedZ) ? r.droppedZ : []
    };
  }

  function formatRemainTime(ms) {
    const m = Math.max(0, Math.ceil(ms / 60000));
    if (m <= 0) return "0m";
    const h = Math.floor(m / 60);
    const rem = m % 60;
    return h > 0 ? (rem > 0 ? `${h}h ${rem}m` : `${h}h`) : `${rem}m`;
  }

  function getSummary() {
    const hub = loadHub();
    const src = getSources();
    const totalStars = src.enStars + hub.starBonus;
    const availableStars = Math.max(0, totalStars - hub.spentStars);
    const totalPower = src.enPower + hub.powerBonus;
    const availablePower = Math.max(0, totalPower - hub.spentPower);
    const grid = getReactorGridState();
    return {
      hub,
      ...src,
      totalStars,
      spentStars: hub.spentStars,
      availableStars,
      totalPower,
      spentPower: hub.spentPower,
      availablePower,
      grid,
      totalEnergy: totalStars,
      spentEnergy: hub.spentStars,
      availableEnergy: availableStars,
      litCount: hub.lit.length,
      remainingCount: 118 - hub.lit.length
    };
  }

  function isLit(z) { return loadHub().lit.includes(Number(z)); }

  function lightElement(z, source) {
    const num = Number(z);
    const el = BY_Z[num];
    if (!el) return { ok: false, reason: "invalid" };
    const summary = getSummary();
    if (summary.hub.lit.includes(num)) return { ok: true, already: true, el };
    const cost = Math.max(1, Number(el.cost) || 1);
    if (summary.availableStars < cost) {
      return { ok: false, reason: "no_stars", need: cost, have: summary.availableStars, el };
    }
    const hub = summary.hub;
    hub.lit.push(num);
    hub.lit.sort((a, b) => a - b);
    hub.levels[num] = 1;
    hub.litMeta[num] = { source: source || "stars", cost, at: new Date().toISOString() };
    hub.spentStars += cost;
    if (!saveHub(hub)) return { ok: false, reason: "storage_error", el };
    return { ok: true, already: false, cost, el, summary: getSummary() };
  }

  function upgradeElement(z) {
    const num = Number(z);
    const el = BY_Z[num];
    if (!el) return { ok: false, reason: "invalid" };
    const summary = getSummary();
    const hub = summary.hub;
    if (!hub.lit.includes(num)) return { ok: false, reason: "not_lit", el };
    const curLv = Math.min(3, Math.max(1, Number(hub.levels[num]) || 1));
    if (curLv >= 3) return { ok: false, reason: "max_level", level: 3, el };
    const cost = getUpgradeCost(num, curLv);
    if (summary.availableStars < cost) {
      return { ok: false, reason: "no_stars", need: cost, have: summary.availableStars, level: curLv, el };
    }
    const nextLv = curLv + 1;
    hub.levels[num] = nextLv;
    hub.spentStars += cost;
    if (!saveHub(hub)) return { ok: false, reason: "storage_error", el };
    return {
      ok: true,
      el,
      level: nextLv,
      cost,
      effectiveMw: getElementEffectiveMw(num),
      stageTitle: getElementStageTitle(el, nextLv),
      summary: getSummary()
    };
  }

  function lightNextInOrder(source) {
    const summary = getSummary();
    const next = ELEMENTS.find(e => !summary.hub.lit.includes(e.z) && e.cost <= summary.availableStars);
    if (!next) return { ok: false, reason: summary.remainingCount === 0 ? "all_lit" : "no_stars" };
    return lightElement(next.z, source);
  }

  function consumePowerForDrop(z) {
    const el = BY_Z[Number(z)];
    if (!el) return { ok: false, reason: "invalid" };
    const summary = getSummary();
    if (el.rMw <= 0) {
      return { ok: true, freeCoolant: true, isControl: el.rMw < 0, el, availablePower: summary.availablePower, remainMs: summary.grid.remainMs };
    }
    if (summary.availablePower < 1) {
      return { ok: false, reason: "no_power", have: summary.availablePower, el };
    }
    const hub = summary.hub;
    hub.spentPower += 1;
    if (!saveHub(hub)) return { ok: false, reason: "storage_error", el };

    const r = readJson(REACTOR_KEY) || {};
    const now = Date.now();
    const base = Math.max(now, Number(r.powerUntil) || 0);
    const maxUntil = now + MAX_GRID_HOURS * 3600000;
    const nextUntil = Math.min(maxUntil, base + POWER_HOURS_PER_UNIT * 3600000);
    r.powerUntil = nextUntil;
    r.powerSpanMs = Math.max(POWER_HOURS_PER_UNIT * 3600000, nextUntil - now);
    r.lastDropAt = now;
    writeJson(REACTOR_KEY, r);
    const nextSum = getSummary();
    return { ok: true, freeCoolant: false, el, powerUntil: nextUntil, remainMs: nextUntil - now, availablePower: nextSum.availablePower };
  }

  function syncReactorTelemetry(mw, temp, droppedCount, droppedZ, isManualReset, isNaturalBlackout) {
    const r = readJson(REACTOR_KEY) || {};
    if (isManualReset) {
      r.activeMw = 0; r.peakMw = 0; r.activeTemp = 28; r.droppedCount = 0; r.droppedZ = [];
      r.powerUntil = isNaturalBlackout ? (Date.now() - 1000) : 0;
      r.powerSpanMs = 0;
      if (!isNaturalBlackout) r.lastActiveMw = 0;
    } else {
      const m = Math.max(0, Math.round(Number(mw) || 0));
      r.activeMw = m;
      r.peakMw = m;
      if (m > 0) r.lastActiveMw = m;
      r.activeTemp = Math.max(28, Math.round(Number(temp) || 28));
      r.droppedCount = count(Number(droppedCount) || 0);
      if (Array.isArray(droppedZ)) r.droppedZ = droppedZ.slice(-20);
      if (m > 0 && (!r.powerUntil || r.powerUntil < Date.now())) {
        r.powerUntil = Date.now() + POWER_HOURS_PER_UNIT * 3600000;
        r.powerSpanMs = POWER_HOURS_PER_UNIT * 3600000;
      }
    }
    writeJson(REACTOR_KEY, r);
  }

  function setTheme(theme) {
    const hub = loadHub();
    hub.theme = theme === "cream" ? "cream" : "dark";
    saveHub(hub);
    return hub.theme;
  }

  function encodePayload(obj) {
    const json = JSON.stringify(obj);
    const bytes = new TextEncoder().encode(json);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return "STARLABEN1:" + btoa(bin);
  }

  function decodePayload(code) {
    const clean = String(code || "").trim().replace(/\s+/g, "");
    if (!clean) throw new Error("Please paste a valid backup code first.");
    const m = clean.match(/^STARLABEN1:(.+)$/i);
    if (m) {
      const bin = atob(m[1]);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return JSON.parse(new TextDecoder().decode(bytes));
    }
    return JSON.parse(clean);
  }

  function exportAllProgress() {
    const payload = {
      v: 2,
      lang: "en",
      exportedAt: new Date().toISOString(),
      hub: loadHub(),
      en: readJson(EN_KEY) || {},
      reactor: readJson(REACTOR_KEY) || {}
    };
    return { code: encodePayload(payload), json: JSON.stringify(payload, null, 2), payload };
  }

  function importAllProgress(text) {
    const data = decodePayload(text);
    if (!data || typeof data !== "object") throw new Error("Invalid backup format.");
    if (data.en) writeJson(EN_KEY, data.en);
    if (data.reactor) writeJson(REACTOR_KEY, data.reactor);
    if (data.hub) writeJson(HUB_KEY, data.hub);
    return { ok: true, summary: getSummary() };
  }

  // =========================================================================
  // Starlight Town Residents' Chemical Wishes & Affection (❤️ 10~100%)
  // =========================================================================
  const TOWN_WISH_CATALOG = [
    { id: "w_h", resident: "Captain Nova", icon: "🚀", matchZ: [1], text: "I want to see a mini-sun Magenta Fusion lightning bolt!", hint: "Hint: Element #1 — the most common element in the universe!" },
    { id: "w_he", resident: "Director Joy", icon: "🎡", matchZ: [2], text: "The balloon festival needs Peach-Gold Superfluid cooling!", hint: "Hint: Element #2 — makes party balloons float!" },
    { id: "w_li", resident: "Dr. Spark", icon: "🔬", matchZ: [3], text: "The Science Hall wants a Crimson Flame that also powers batteries!", hint: "Hint: The lightest metal on Earth (#3)" },
    { id: "w_ctrl", resident: "Dr. Spark", icon: "🔬", matchZ: [5, 48], text: "The core is getting warm! Drop a neutron-gobbling Control Rod!", hint: "Hint: Nuclear reactor brakes — Boron (B) or Cadmium (Cd)" },
    { id: "w_c", resident: "Dr. Spark", icon: "🔬", matchZ: [6], text: "Let’s test a Graphite neutron moderator—same atoms as diamonds!", hint: "Hint: Pencil lead and diamonds are made of it (#6)" },
    { id: "w_n", resident: "Chef Sugar", icon: "🍰", matchZ: [7], text: "The ice-cream shop wants -196 °C Purple Liquid Mist for molecular gelato!", hint: "Hint: Almost 80% of the air you breathe (#7)" },
    { id: "w_ne", resident: "Chef Sugar", icon: "🍰", matchZ: [10], text: "Food Street wants dazzling Orange-Red Neon signs tonight!", hint: "Hint: Element #10, star of glowing city signs" },
    { id: "w_na", resident: "Director Joy", icon: "🎡", matchZ: [11], text: "The theme park wants Golden Alkali Fireworks—the metal that fizzes in water!", hint: "Hint: Teams up with Chlorine to make table salt (#11)" },
    { id: "w_mg", resident: "Captain Nova", icon: "🚀", matchZ: [12], text: "The launchpad needs a blinding Supernova-White searchlight flash!", hint: "Hint: Sits in the middle of green plant chlorophyll (#12)" },
    { id: "w_al", resident: "Director Joy", icon: "🎡", matchZ: [13], text: "Show us silver-white sparkler fireworks from airplane metal!", hint: "Hint: Light rust-proof metal in soda cans & jets (#13)" },
    { id: "w_si", resident: "Dr. Spark", icon: "🔬", matchZ: [14, 32], text: "The lab computers need Semiconductor Chip Cyan!", hint: "Hint: Found in beach sand and computer microchips (#14)" },
    { id: "w_p", resident: "Sunny", icon: "👧", matchZ: [15], text: "Ooh! I want to see the mysterious element that glows in the dark!", hint: "Hint: White Phosphorus (#15) is inside DNA too!" },
    { id: "w_s", resident: "Dr. Spark", icon: "🔬", matchZ: [16], text: "Let’s see the yellow volcanic nonmetal with a cool blue-violet flame!", hint: "Hint: Found near volcanoes and hot springs (#16)" },
    { id: "w_k", resident: "Sunny", icon: "👧", matchZ: [19], text: "I heard bananas hide a metal that burns dreamy lilac-purple!", hint: "Hint: Element #19 alkali metal" },
    { id: "w_fe", resident: "Conductor Bolt", icon: "🚆", matchZ: [26], text: "Send the most stable atomic nucleus in space to build our Steel Sea Bridge!", hint: "Hint: Earth’s hot core & the endpoint of star fusion (#26)" },
    { id: "w_cu", resident: "Conductor Bolt", icon: "🚆", matchZ: [29], text: "The Maglev station wants Peacock-Green flames & super power wires!", hint: "Hint: Reddish-brown metal inside home electric cables (#29)" },
    { id: "w_sr", resident: "Director Joy", icon: "🎡", matchZ: [38], text: "Tonight’s show needs authentic Ruby-Red chemical fireworks!", hint: "Hint: Element #38, king of red fireworks" },
    { id: "w_ba", resident: "Director Joy", icon: "🎡", matchZ: [56], text: "Let’s launch crisp Apple-Green fireworks above the Ferris wheel!", hint: "Hint: Element #56, star of green fireworks" },
    { id: "w_noble", resident: "Chef Sugar", icon: "🍰", matchZ: [18, 36, 54], text: "Main Street wants futuristic Noble Gas Plasma Glow!", hint: "Hint: Argon (#18), Krypton (#36), or Xenon (#54)" },
    { id: "w_gold", resident: "Chef Sugar", icon: "🍰", matchZ: [47, 79], text: "Upgrade our grid with Champion Silver or Imperial Gold!", hint: "Hint: Silver (#47) or Gold (#79)" },
    { id: "w_pb", resident: "Dr. Spark", icon: "🔬", matchZ: [82], text: "Bring out the heavy metal shield that blocks gamma rays!", hint: "Hint: Element #82 radiation armor" },
    { id: "w_fis", resident: "Captain Nova", icon: "🚀", matchZ: [90, 92, 94], text: "Rocket to the Moon! Trigger a massive Heavy-Nuclear Fission surge!", hint: "Hint: Thorium (#90), Uranium (#92), or Plutonium (#94)" }
  ];

  const TOWN_SOS_MESSAGES = [
    { resident: "Director Joy", icon: "🎡", text: "Chief, help! The Ferris wheel stopped mid-air in the dark—everyone is waiting for power!" },
    { resident: "Sunny", icon: "👧", text: "Lights out at Star Academy! Go earn ⚡ in Spelling Lab to power up our classroom!" },
    { resident: "Chef Sugar", icon: "🍰", text: "The burger oven just shut off mid-fries! Drop a fuel element to restart the grid!" },
    { resident: "Conductor Bolt", icon: "🚆", text: "The Maglev train halted on the bridge! Town affection is dropping—we need power!" },
    { resident: "Captain Nova", icon: "🚀", text: "Launch Control screens went black! Drop an element into the reactor to reboot!" }
  ];

  function pickNextTownWish(litList, excludeId) {
    const litSet = new Set(Array.isArray(litList) ? litList : [1]);
    const candidates = TOWN_WISH_CATALOG.filter(w => w.id !== excludeId && w.matchZ.some(z => litSet.has(z)));
    if (candidates.length) return candidates[Math.floor(Math.random() * candidates.length)];
    const anyMatch = TOWN_WISH_CATALOG.filter(w => w.matchZ.some(z => litSet.has(z)));
    if (anyMatch.length) return anyMatch[0];
    const fallbackZ = litList && litList.length ? litList[Math.floor(Math.random() * litList.length)] : 1;
    const el = BY_Z[fallbackZ] || BY_Z[1];
    return {
      id: "w_dyn_" + el.z,
      resident: "Dr. Spark",
      icon: "🔬",
      matchZ: [el.z],
      text: `The Science Hall wants to see "${el.rColorName}" power today!`,
      hint: `Hint: Look for a ${el.cat} element!`
    };
  }

  const WISH_COOLDOWN_MIN_MS = 20 * 60 * 1000;
  const WISH_COOLDOWN_MAX_MS = 40 * 60 * 1000;

  function getTownSocialState() {
    const hub = loadHub();
    const r = readJson(REACTOR_KEY) || {};
    const grid = getReactorGridState();
    const now = Date.now();
    let aff = typeof r.affection === "number" && Number.isFinite(r.affection) ? r.affection : 80;
    let lastAt = Number(r.affectionAt) || now;
    let dirty = typeof r.affection !== "number" || !r.affectionAt;

    if (now > lastAt) {
      const pu = Number(r.powerUntil) || 0;
      const hadPower = (Number(r.peakMw) || Number(r.lastActiveMw) || Number(r.activeMw) || 0) > 0;
      let poweredMs = 0, blackoutMs = 0;
      if (hadPower && pu > 0) {
        if (pu >= now) poweredMs = now - lastAt;
        else if (pu <= lastAt) blackoutMs = now - lastAt;
        else { poweredMs = pu - lastAt; blackoutMs = now - pu; }
      }
      if (poweredMs > 0) aff += (poweredMs / 3600000) * 2.5;
      if (blackoutMs > 0) aff -= (blackoutMs / 3600000) * 4.5;
      aff = Math.min(100, Math.max(10, Math.round(aff * 100) / 100));
      if (now - lastAt >= 30000) { lastAt = now; dirty = true; }
    }

    const litSet = new Set(hub.lit);
    let wish = r.wish || null;
    let nextWishAt = Number(r.nextWishAt) || 0;
    if (wish && (!Array.isArray(wish.matchZ) || !wish.matchZ.some(z => litSet.has(z)))) {
      wish = pickNextTownWish(hub.lit, wish.id);
      nextWishAt = 0;
      dirty = true;
    } else if (!wish && (!nextWishAt || now >= nextWishAt)) {
      wish = pickNextTownWish(hub.lit, r.lastWishId);
      nextWishAt = 0;
      dirty = true;
    }

    if (dirty) {
      r.affection = aff;
      r.affectionAt = lastAt;
      r.wish = wish;
      r.nextWishAt = nextWishAt;
      writeJson(REACTOR_KEY, r);
    }

    const sosIdx = Math.floor(now / 45000) % TOWN_SOS_MESSAGES.length;
    const sos = grid.isBlackout ? TOWN_SOS_MESSAGES[sosIdx] : null;
    const wishCooldownMs = !wish && nextWishAt > now ? (nextWishAt - now) : 0;

    return {
      affection: Math.round(aff),
      affectionRaw: aff,
      wish,
      nextWishAt,
      wishCooldownMs,
      sos,
      wishesFulfilled: count(Number(r.wishesFulfilled) || 0),
      isBlackout: grid.isBlackout,
      isPowered: grid.isPowered
    };
  }

  function checkTownWishOnDrop(z) {
    const num = Number(z);
    const state = getTownSocialState();
    const r = readJson(REACTOR_KEY) || {};
    const wish = state.wish;
    const matched = Boolean(wish && Array.isArray(wish.matchZ) && wish.matchZ.includes(num));
    const el = BY_Z[num];
    if (matched) {
      const nextAff = Math.min(100, Math.round((state.affectionRaw + 12) * 100) / 100);
      const cooldownMs = WISH_COOLDOWN_MIN_MS + Math.floor(Math.random() * (WISH_COOLDOWN_MAX_MS - WISH_COOLDOWN_MIN_MS + 1));
      const nextWishAt = Date.now() + cooldownMs;
      r.affection = nextAff;
      r.affectionAt = Date.now();
      r.lastWishId = wish.id;
      r.wish = null;
      r.nextWishAt = nextWishAt;
      r.wishesFulfilled = count(Number(r.wishesFulfilled) || 0) + 1;
      writeJson(REACTOR_KEY, r);
      return {
        matched: true,
        delta: 12,
        affection: Math.round(nextAff),
        resident: wish.resident,
        icon: wish.icon,
        elName: el ? el.en : "",
        nextWish: null,
        nextWishAt,
        cooldownMin: Math.round(cooldownMs / 60000),
        wishesFulfilled: r.wishesFulfilled
      };
    }
    return {
      matched: false,
      delta: 0,
      affection: state.affection,
      resident: wish ? wish.resident : "Town Resident",
      icon: wish ? wish.icon : "💌",
      hint: wish ? wish.hint : ""
    };
  }

  function adjustTownAffection(delta) {
    const sc = getTownSocialState();
    const r = readJson(REACTOR_KEY) || {};
    const nextAff = Math.min(100, Math.max(10, Math.round((sc.affectionRaw + (Number(delta) || 0)) * 100) / 100));
    r.affection = nextAff;
    r.affectionAt = Date.now();
    writeJson(REACTOR_KEY, r);
    return Math.round(nextAff);
  }

  global.StarElementsHub = {
    ELEMENTS,
    BY_Z,
    EN_REVIEWS_PER_POWER,
    GAME_HITS_PER_POWER,
    POWER_HOURS_PER_UNIT,
    MAX_GRID_HOURS,
    LEVEL_MULTS,
    getSummary,
    isLit,
    getElementLevel,
    getUpgradeCost,
    getElementEffectiveMw,
    getElementStageTitle,
    lightElement,
    upgradeElement,
    lightNextInOrder,
    getReactorGridState,
    formatRemainTime,
    consumePowerForDrop,
    syncReactorTelemetry,
    getTownSocialState,
    checkTownWishOnDrop,
    adjustTownAffection,
    setTheme,
    exportAllProgress,
    importAllProgress
  };
})(window);
