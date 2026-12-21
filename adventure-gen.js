// Random adventure generator for the Gull Point text adventure.
// generate(seed, themeId) builds a whole new adventure as plain JSON: a map of rooms on a grid,
// a chain of obstacles (locked doors, rubble, chasms, guards...) and the items that get past them.
// Every item is placed somewhere you can already reach before its obstacle, so each adventure is solvable.
(function(){
'use strict';

// ---------- Worlds ----------
// rooms: [name, description]. kinds: obstacle types this world uses, with their names and items.
const THEMES = [
{
  id:'manor', title:'The Secret of {place} Manor',
  places:['Blackmoor','Ravensgate','Ashcombe','Wraithmoor','Hollowmere','Crowhurst'],
  intro:"Your great-aunt has left you {place} Manor in her will, along with a shaky note: \"Find my silver locket and the house will rest.\" The villagers say nobody who spends a night there comes out quite the same...",
  start:['Front Porch',"You stand on the sagging porch of {place} Manor. Rain drums on the roof and every window is dark. Your car waits at the end of the drive."],
  goal:['silver locket',"A tarnished silver locket. Inside is a tiny photograph of a smiling girl."],
  win:"You step out onto the porch with the locket in your hand. For an instant every window of {place} Manor glows warm and golden. A long, soft sigh runs through the old house... and then it is quiet and peaceful. The haunting is over.",
  rooms:[
    ['Entrance Hall',"A grand hall with a cracked marble floor. A chandelier hangs at a worrying angle."],
    ['Library',"Shelves of mouldering books climb to the ceiling. Somewhere, pages are turning by themselves."],
    ['Dining Room',"A long table is still laid for a dinner party that ended a century ago."],
    ['Kitchen',"Copper pans hang over a cold iron range. Something has been nibbling the bread."],
    ['Conservatory',"Dead plants in cracked pots. Rain streams down the glass roof."],
    ['Portrait Gallery',"Stern ancestors glare down from gilt frames. Their eyes seem to follow you."],
    ['Ballroom',"A vast, dusty ballroom. A gramophone in the corner crackles, though nobody has wound it."],
    ['Study',"A cramped study that smells of pipe smoke and old secrets."],
    ['Wine Cellar',"Cobwebbed racks of bottles stretch into the gloom. It is very cold down here."],
    ["Servants' Passage","A narrow, bare passage where the servants once hurried about unseen."],
    ['Nursery',"A rocking horse creaks slowly back and forth. The toys are watching you."],
    ['Chapel',"A tiny private chapel. Candle stubs line the altar."],
    ['Billiard Room',"The balls lie mid-game on the green baize, as if the players just stepped out."],
    ['Attic',"Trunks and dust-sheeted shapes crowd beneath the low rafters."],
    ['Master Bedroom',"A four-poster bed with moth-eaten curtains. The mirror is cracked from corner to corner."],
  ],
  kinds:{
    door:{obs:['oak door','panelled door','iron-bound door','creaking door'], adj:['silver','iron','brass','bone','tarnished','skeleton'], noun:'key'},
    rubble:{obs:'heap of fallen beams and plaster', item:['crowbar',"A heavy iron crowbar."], solve:"You lever the beams aside with the crowbar. Plaster dust everywhere, but the way {dir} is open!"},
    gap:{obs:'gaping hole in the floorboards', item:['long plank',"A long, sturdy floorboard."]},
    guard:{obs:'snarling ghostly hound', growl:'its eyes glowing green', mood:'hungry, even for a ghost', bribe:'meaty', happy:'crunches it happily, wags a see-through tail and fades away', item:['meaty bone',"A big meaty bone. Something would love this."]},
    vines:{obs:'thick curtain of ancient cobwebs', item:['old sabre',"A cavalry sabre, still sharp."], cutverb:'slash'},
    code:{obs:'heavy door with a brass combination dial', note:['torn diary page',"A page torn from a diary."]},
    dark:{lamp:['oil lamp',"A brass oil lamp."], igniter:['box of matches',"A box of matches. Several left."], lightText:"You strike a match and light the oil lamp. A warm glow fills the room."},
  },
  containers:[['writing desk',"An old writing desk with a stiff drawer."],['wardrobe',"A tall walnut wardrobe."],['toy chest',"A painted toy chest."],['grandfather clock',"The clock stopped at midnight. Its case has a little door."],['sea trunk',"A battered travelling trunk."],['sideboard',"A carved oak sideboard."]],
  fillers:[['candlestick',"A heavy brass candlestick."],['porcelain doll',"A doll with one eye that blinks. Creepy."],['dusty teacup',"Fine china, chipped at the rim."],['music box',"When you open it, it plays a sad little waltz."],['moth-eaten top hat',"Too small for you anyway."]],
  hazards:[
    {name:'bottle of green tonic', desc:"A dusty bottle labelled DR. MORDAUNT'S TONIC. It fizzes on its own.", verbs:['drink'], death:"You gulp the tonic. It tastes of peppermint... then of nothing at all. You have joined the manor's other permanent residents."},
    {name:'cracked mirror', fixed:true, desc:"Your reflection in the cracked mirror is a second slow. It smiles when you don't.", verbs:['touch'], death:"You touch the mirror. Your reflection grabs your wrist and pulls. Now YOU are the one behind the glass, watching."},
  ],
},
{
  id:'temple', title:'The Lost Temple of {place}',
  places:['Xantuu','Ka-Moro','Itzalan','Oyotepa','Zan-Kesh','Tamaruk'],
  intro:"Your old professor vanished looking for the Jade Idol of {place}. All he left was a soggy map. Now you stand where he last stood, at the edge of the ruins, with the jungle buzzing all around you...",
  start:['Jungle Clearing',"A steaming clearing at the edge of the ruins of {place}. Parrots scream overhead. Your canoe is tied up by the river."],
  goal:['jade idol',"A small green idol with ruby eyes, heavy and cold in your hand."],
  win:"You stagger back into the clearing clutching the Jade Idol. A low rumble rolls through the ruins behind you as the temple settles back into its long sleep. You've done it. The professor would be proud.",
  rooms:[
    ['Temple Steps',"Vine-choked steps climb towards a carved doorway shaped like a jaguar's mouth."],
    ['Hall of Statues',"Rows of stone warriors stand guard, their faces worn smooth by the centuries."],
    ['Serpent Corridor',"Carved snakes twist along both walls. Their tongues point the way."],
    ['Sunken Pool',"A still green pool fills half the chamber. Something ripples beneath it."],
    ['Collapsed Shrine',"Half the roof has fallen in. Sunlight spears down through the dust."],
    ["Priests' Quarters","Stone sleeping-shelves line the walls. Broken pottery lies everywhere."],
    ['Mural Chamber',"Faded paintings cover every wall: warriors, jaguars and a great green idol."],
    ['Root Tunnel',"Giant roots have burrowed through the ceiling. You crawl beneath them."],
    ['Echo Chamber',"Every step you take whispers back at you a dozen times."],
    ['Waterfall Ledge',"Spray soaks you as a waterfall thunders past a narrow stone ledge."],
    ['Observatory Platform',"A round platform open to the sky, marked with star patterns."],
    ['Overgrown Courtyard',"Trees grow right out of the paving stones of an ancient courtyard."],
    ['Burial Chamber',"Stone coffins line the walls. The air is thick and stale."],
    ['Bat Roost',"Thousands of bats hang from the ceiling, rustling. Try not to look up."],
  ],
  kinds:{
    door:{obs:['stone door carved with a jaguar','sun-disc door','heavy stone slab'], adj:['jade','obsidian','gold','bronze','turquoise'], noun:'key'},
    rubble:{obs:'wall of fallen stones', item:['pickaxe',"A rusty but solid pickaxe."]},
    gap:{obs:'deep crevasse', item:['bamboo ladder',"A light bamboo ladder, long enough to bridge a gap."]},
    guard:{obs:'enormous coiled snake', growl:'its tongue flickering', mood:'hungry', bribe:'tasty', happy:'swallows it whole and slithers off to sleep it off', item:['dead rat',"A dead rat. Lovely. Something might like it, though."]},
    vines:{obs:'wall of thorny vines', item:['machete',"A long, wicked machete."], cutverb:'hack'},
    code:{obs:'stone door with four number-dials', note:["professor's notebook page","A page from the professor's notebook."]},
    dark:{lamp:['torch',"A wooden torch wrapped in oily rags."], igniter:['flint and steel',"Flint and steel for making sparks."], lightText:"You strike sparks onto the torch. It catches with a WHOOMPH and burns brightly."},
  },
  containers:[['stone urn',"A tall stone urn."],['clay pot',"A big clay storage pot."],['carved chest',"A chest carved from a single block of stone."],["explorer's satchel","A rotting leather satchel. Maybe the professor's?"],['altar niche',"A small niche behind the altar."]],
  fillers:[['clay figurine',"A little figure of a dancing monkey."],['broken spear',"Just the tip of an ancient spear."],['feather headdress',"Bright parrot feathers, still beautiful."],['monkey skull',"Hopefully just a monkey's."],['gold coin',"A single gold coin stamped with a jaguar."]],
  hazards:[
    {name:'cluster of red berries', desc:"Plump, shiny red berries. Very tempting.", verbs:['eat'], death:"You eat the berries. Sweet! Then your tongue goes numb, then your legs. The jungle claims another explorer."},
    {name:'golden lever', fixed:true, desc:"A golden lever set into the wall, just begging to be pulled.", verbs:['pull','push'], death:"You pull the lever. CLUNK. The floor tips away beneath you. That was a trap, and you were the mouse."},
  ],
},
{
  id:'station', title:'Derelict Station {place}',
  places:['Kepler-9','Orion Deep','Vesta Relay','Halcyon','Nadir-4','Perseus'],
  intro:"Your shuttle's navigation chip burned out on approach to Station {place}, and nobody answered your hails. The station should have a spare chip somewhere. Without one, you're not going home.",
  start:['Docking Bay',"Your little shuttle is clamped to the docking bay of Station {place}. Warning lights blink lazily. It is very, very quiet."],
  goal:['navigation chip',"A spare navigation chip, still sealed in its anti-static wrapper."],
  win:"You slot the chip into your shuttle's console. The screens flicker, then blaze to life: COURSE PLOTTED. HOME. The docking clamps release and Station {place} drifts away behind you, silent as ever.",
  rooms:[
    ['Airlock Corridor',"A long corridor of round windows. Stars wheel slowly past."],
    ['Mess Hall',"Food trays float gently above the tables. Gravity is patchy in here."],
    ['Crew Quarters',"Rows of sleeping pods, all empty. One still has a book open on the pillow."],
    ['Medical Bay',"Clean white beds and a silent robot surgeon folded up in the corner."],
    ['Hydroponics Garden',"Tomato vines have run wild under the purple grow-lights."],
    ['Observation Deck',"A great curved window looks down on a blue-green planet."],
    ['Engineering',"Pipes hiss and gauges twitch. Most of the needles point to red."],
    ['Reactor Access',"The hum of the reactor makes your teeth buzz."],
    ['Cargo Hold',"Crates are strapped to every wall, labelled in six languages."],
    ['Comms Room',"Screens show nothing but static. A headset dangles from its hook."],
    ['Science Lab',"Sample jars line the shelves. Something in one of them waves at you."],
    ['Maintenance Shaft',"A cramped shaft full of ladders and cables. Mind your head."],
    ['Bridge',"The captain's chair faces a dark main screen. A coffee cup sits on the armrest."],
    ['Gymnasium',"An exercise bike pedals slowly by itself in the low gravity."],
  ],
  kinds:{
    door:{obs:['sealed bulkhead door','security hatch','blast door'], adj:['red','blue','green','yellow','violet','white'], noun:'keycard', solve:"You swipe the {item}. The {obs} slides open with a hiss.", need:"The door's reader blinks red. You need the right keycard."},
    rubble:{obs:'tangle of collapsed girders', item:['hydraulic jack',"A heavy-duty hydraulic jack."], solve:"You wedge the hydraulic jack between the girders and pump. They groan apart. The way {dir} is open!"},
    gap:{obs:'hole torn in the deck plating', item:['metal grating panel',"A long panel of floor grating."]},
    guard:{obs:'malfunctioning security robot', growl:'its red eye sweeping back and forth', mood:'like it is running out of power', bribe:'to recharge it', happy:'plugs it into its chest, beeps happily and trundles off to recharge', item:['battery pack',"A fully charged battery pack."], need:"The robot won't let you past. It looks low on power."},
    vines:{obs:'mass of sparking cables', item:['insulated cutters',"Rubber-handled cable cutters."], cutverb:'snip'},
    code:{obs:'door with a glowing keypad', note:['crumpled memo',"A crumpled crew memo."]},
    dark:{lamp:['flashlight',"A chunky flashlight. It has no power cell."], igniter:['power cell',"A small glowing power cell."], lightText:"You snap the power cell into the flashlight. Click! A bright white beam shoots out."},
  },
  containers:[['storage locker',"A dented metal locker."],['medical cabinet',"A white cabinet with a red cross."],['tool crate',"A crate stencilled TOOLS."],['vending machine',"A vending machine. Its glass front is cracked."],['bunk drawer',"A drawer under a crew bunk."]],
  fillers:[['rubber duck',"A yellow rubber duck. Someone's lucky mascot."],['coffee mug',"WORLD'S OKAYEST ENGINEER."],['tube of space ice cream',"Freeze-dried. Strawberry."],['broken helmet',"A cracked space helmet."],['zero-gravity pen',"It writes upside down!"]],
  hazards:[
    {name:'red airlock release', fixed:true, desc:"A big red handle marked DANGER: AIRLOCK. DO NOT PULL.", verbs:['pull','push','touch'], death:"You pull the handle. WHOOSH! The airlock blasts open and you sail out among the stars. The view is lovely. Briefly."},
    {name:'vial of blue serum', desc:"A glowing blue vial labelled EXPERIMENTAL. DO NOT DRINK.", verbs:['drink'], death:"You drink the blue serum. You feel amazing... and very, very small. A cleaning robot hoovers you up."},
  ],
},
{
  id:'island', title:'The Treasure of {place} Isle',
  places:['Blackwater','Skull Rock','Cutlass','Gallowsbay','Marooner','Barnacle'],
  intro:"A dying sailor pressed a scrap of map into your hand: \"The Captain's Crown... buried on {place} Isle...\" Now your rowboat crunches up onto the sand. Somewhere on this island is the pirate king's lost crown.",
  start:['Sandy Beach',"Your rowboat is pulled up on the sand of {place} Isle. Palm trees sway and a parrot shrieks rude words at you."],
  goal:["Captain's Crown","A heavy golden crown studded with sea-green emeralds."],
  win:"You row away from {place} Isle with the Captain's Crown glinting in the bottom of the boat. Behind you, the parrot screeches one last rude word. You're rich!",
  rooms:[
    ['Palm Grove',"Tall palms rattle in the breeze. Coconuts thud down every now and then."],
    ['Shipwreck',"The rotting hull of a pirate ship lies on its side, half buried in sand."],
    ["Smugglers' Cove","A hidden cove with a rickety jetty. Barrels lie scattered about."],
    ['Lookout Hill',"From up here you can see the whole island and the endless sea."],
    ['Pirate Camp',"An abandoned camp. The fire pit is cold and the hammocks are torn."],
    ['Waterfall Pool',"A sparkling waterfall tumbles into a clear blue pool."],
    ['Old Fort',"Crumbling stone walls. A rusty cannon still points out to sea."],
    ["Captain's Cabin","A slanting cabin inside the wreck. Charts are pinned to every wall."],
    ['Mangrove Swamp',"Twisted roots and sucking mud. Things plop into the water."],
    ['Skull Cave',"The cave mouth is shaped like a grinning skull. Charming."],
    ['Tide Pools',"Rock pools full of crabs, starfish and tiny darting fish."],
    ['Jungle Path',"A muddy path winds through thick, buzzing jungle."],
    ['Gun Deck',"Cannons lie tipped over in the wreck's lower deck."],
    ['Cliff Top',"A windy cliff top. Gulls wheel far below."],
  ],
  kinds:{
    door:{obs:['barred gate','stout timber door','iron grille'], adj:['rusty','gold','iron','silver','coral'], noun:'key'},
    rubble:{obs:'landslide of rocks and sand', item:['shovel',"A pirate's shovel. Of course."]},
    gap:{obs:'rushing river', item:['long plank',"A long plank from the shipwreck."]},
    guard:{obs:'hungry crocodile', growl:'its jaws wide open', mood:'very hungry', bribe:'fishy', happy:'snaps it up and slides off into the water', item:['smelly fish',"A large, very smelly fish."]},
    vines:{obs:'tangle of jungle creepers', item:['cutlass',"A pirate cutlass, notched but sharp."], cutverb:'hack'},
    code:{obs:'iron door with a four-number combination lock', note:['scrap of treasure map',"A torn scrap of treasure map."]},
    dark:{lamp:['ship lantern',"An old ship's lantern."], igniter:['tinderbox',"A tinderbox with flint and dry tinder."], lightText:"You strike a spark and light the ship's lantern. It swings, throwing warm light about."},
  },
  containers:[['sea chest',"A pirate's sea chest."],['rum barrel',"An empty rum barrel. Sadly."],['hollow log',"A hollow log, perfect for hiding things."],['crab trap',"A wicker crab trap."],['sailcloth bundle',"A bundle of old sailcloth."]],
  fillers:[['coconut',"A big hairy coconut."],['conch shell',"Hold it to your ear and you hear the sea."],['tattered flag',"A skull-and-crossbones flag."],['spyglass',"A brass telescope. The lens is cracked."],['message in a bottle',"A rolled-up message inside a bottle.", "HELP! Marooned since 1702. Send biscuits."]],
  hazards:[
    {name:'murky green water', fixed:true, desc:"A pool of murky green water. It smells awful.", verbs:['drink','swim'], death:"You drink the green water. Your stomach makes a noise like a cannon. That's the last thing you remember."},
    {name:'cliff edge', fixed:true, desc:"A sheer drop to the rocks below.", verbs:['jump'], death:"You leap off the cliff, shouting YO HO HO. The rocks are not impressed."},
  ],
},
{
  id:'tower', title:'The Tower of {place} the Sorcerer',
  places:['Morvane','Quillon','Abernathy','Zarathel','Elspeth Grey','Old Thimbleby'],
  intro:"A strange winter has gripped the valley ever since the sorcerer {place} vanished. The village elders say only the Staff of Stars can break the spell. It lies somewhere in the sorcerer's tower, and you're the only one brave (or silly) enough to fetch it.",
  start:['Tower Gate',"You stand at the gate of {place}'s crooked tower. Snow falls around you, but none of it lands on the tower."],
  goal:['Staff of Stars',"A tall staff of dark wood. Tiny stars swirl inside the crystal at its tip."],
  win:"You raise the Staff of Stars at the tower gate. Light bursts from the crystal and races across the sky. The snow turns to warm rain, the frozen river cracks and flows, and far below the villagers begin to cheer.",
  rooms:[
    ['Entrance Hall',"Suits of armour line the hall. One of them sneezes."],
    ['Alchemy Lab',"Bubbling flasks, coloured smoke and a smell like burnt toffee."],
    ['Library of Whispers',"The books whisper to each other as you pass. Rude ones, mostly."],
    ['Star Chamber',"The ceiling is a perfect night sky, with real twinkling stars."],
    ["Familiar's Den","A comfy basket, a scratching post and a lot of cat hair."],
    ['Potion Store',"Shelves of potions in every colour, all with handwritten labels."],
    ['Spiral Stair',"A staircase that seems to go round more times than it should."],
    ['Mirror Room',"Dozens of mirrors. Your reflections are all doing slightly different things."],
    ['Enchanted Garden',"Flowers hum softly. A rose winks at you."],
    ['Crystal Cave',"A cave under the tower, glittering with purple crystals."],
    ['Summoning Circle',"A circle of runes is chalked on the floor. Best not to step in it."],
    ['Clockwork Workshop',"Tiny brass birds and beetles tick and whirr on every bench."],
    ['Bell Tower',"A huge bronze bell hangs above you, humming faintly."],
    ['Owlery',"Owls blink at you from every rafter. One hoots disapprovingly."],
  ],
  kinds:{
    door:{obs:['door carved with runes','silver-banded door','door with a sleeping face'], adj:['moon','sun','star','crystal','copper'], noun:'key'},
    rubble:{obs:'heap of fallen masonry', item:['enchanted spade',"A spade that hums. It seems eager to dig."], solve:"The enchanted spade practically digs by itself. In moments the way {dir} is clear!"},
    gap:{obs:'swirling magical void', item:['flying carpet',"A small rolled-up flying carpet."], solve:"You unroll the flying carpet over the void. It stiffens into a perfect bridge. The way {dir} is open!"},
    guard:{obs:'giant warty toad', growl:'its tongue flicking in and out', mood:'peckish', bribe:'buzzy', happy:'gulps them all down, burps, and hops away contentedly', item:['jar of flies',"A jar of buzzing flies. Yuck."]},
    vines:{obs:'mass of living brambles', item:['silver sickle',"A curved silver sickle that glints with magic."], cutverb:'slice'},
    code:{obs:'door with four glowing number-runes', note:['scrap of parchment',"A scrap of the sorcerer's parchment."]},
    dark:{lamp:['glow-orb',"A glass orb, dark and dull right now."], igniter:['magic wand',"A short wand that crackles with sparks."], lightText:"You tap the glow-orb with the wand. It blazes with soft blue light."},
  },
  containers:[['iron cauldron',"A big iron cauldron."],['bookcase',"A tall bookcase."],['apothecary cabinet',"A cabinet with a hundred tiny drawers."],["sorcerer's trunk","A trunk covered in stars and moons."],['hollow statue',"A statue of a wizard with a loose head."]],
  fillers:[['pointy hat',"Slightly singed."],['feather quill',"It writes in sparkling ink."],['dragon scale',"A shimmering red scale, warm to the touch."],['enchanted teaspoon',"It stirs things by itself."],['crystal ball',"Cloudy. It shows you eating breakfast. Tomorrow's?"]],
  hazards:[
    {name:'bubbling purple potion', desc:"A potion labelled in shaky writing: DO NOT DRINK (SERIOUSLY).", verbs:['drink'], death:"You drink the purple potion and turn into a small, surprised frog. Frogs cannot finish adventures. Ribbit."},
    {name:'spotted toadstool', desc:"A red toadstool with white spots, growing out of the floor.", verbs:['eat'], death:"You eat the toadstool. The room spins, the walls sing, and you fall asleep for a hundred years."},
  ],
},
{
  id:'arctic', title:'Whiteout at {place} Station',
  places:['Polaris','Frostfall','Aurora','Glacier Point','Nordheim','Icecap'],
  intro:"A blizzard has cut {place} Research Station off from the world, and the scientists have taken shelter in the ice caves. Your job is to find the station's emergency beacon and switch it on before the storm gets worse.",
  start:['Snowmobile Shelter',"Your snowmobile is parked under a lean-to by the entrance of {place} Station. The wind howls. You can barely see your own gloves."],
  goal:['emergency beacon',"A bright orange emergency beacon with a big ON switch."],
  win:"Back at the shelter, you flick the beacon's switch. A red light pulses into the storm. Within the hour you hear rotor blades, and a rescue helicopter drops out of the clouds. Everyone is going home.",
  rooms:[
    ['Boot Room',"Rows of snow boots and frozen jackets on hooks."],
    ['Mess Hut',"Half-eaten bowls of porridge have frozen solid on the table."],
    ['Bunk Room',"Bunks piled with sleeping bags. Someone left the radio playing softly."],
    ['Radio Room',"Dials, switches and a microphone. Only static comes through."],
    ['Generator Shed',"The diesel generator coughs and splutters."],
    ['Ice Core Lab',"Long tubes of ancient ice lie in freezer racks."],
    ['Greenhouse Dome',"Lettuces grow under warm lamps. It smells of summer."],
    ['Weather Tower',"Instruments spin madly in the storm above you."],
    ['Storage Tunnel',"A tunnel dug through packed snow, lined with supply crates."],
    ['Ice Cave',"Walls of glowing blue ice. Your breath hangs in the air."],
    ['Vehicle Garage',"A broken-down snow tractor and a lot of spanners."],
    ['Infirmary',"A tidy little sick bay. Everything smells of antiseptic."],
    ['Kennel',"Empty dog baskets. The huskies must be with the scientists."],
    ['Observation Hut',"A tiny hut with big windows. Normally you'd see the aurora from here."],
  ],
  kinds:{
    door:{obs:['frozen steel door','insulated hatch','frosted door'], adj:['red','blue','orange','frosted','brass'], noun:'key'},
    rubble:{obs:'huge snowdrift', item:['snow shovel',"A wide snow shovel."]},
    gap:{obs:'crevasse in the ice', item:['aluminium ladder',"A light aluminium ladder."]},
    guard:{obs:'curious polar bear', growl:'sniffing the air', mood:'hungry but not unfriendly', bribe:'smelly', happy:'gobbles them up, licks its nose and ambles away contentedly', item:['tin of sardines',"A tin of sardines. Very smelly."]},
    vines:{obs:'curtain of jagged icicles', item:['ice axe',"A climber's ice axe."], cutverb:'smash', solve:"You smash through the icicles with the ice axe. Shards tinkle everywhere. The way {dir} is open!"},
    code:{obs:'door with a numeric keypad', note:['frosty sticky note',"A sticky note, stiff with frost."]},
    dark:{lamp:['headlamp',"A headlamp with an empty battery slot."], igniter:['batteries',"A pair of fresh batteries."], lightText:"You click the batteries into the headlamp. A bright beam cuts through the gloom."},
  },
  containers:[['locker',"A tall metal locker."],['first-aid cabinet',"A white first-aid cabinet."],['sample freezer',"A chest freezer full of samples."],['toolbox',"A heavy red toolbox."],['duffel bag',"A bulging duffel bag."]],
  fillers:[['mug of frozen cocoa',"A solid block of cocoa, still in its mug."],['snow goggles',"Tinted goggles."],['penguin plushie',"A soft toy penguin. Someone's mascot."],['wool mitten',"Just the one. The other is lost forever."],['thermos flask',"Empty, sadly."]],
  hazards:[
    {name:'thin ice', fixed:true, desc:"A patch of dark, thin ice. It creaks if you look at it.", verbs:['jump','swim','touch'], death:"You jump on the thin ice. CRACK. The water below is colder than anything you've ever imagined, briefly."},
    {name:'unlabelled canister', desc:"A metal canister with no label. It sloshes.", verbs:['drink'], death:"You drink from the canister. It was antifreeze. Your adventure is over."},
  ],
},
];

// ---------- Obstacle texts ----------
const KT = {
  door:  {blocked:"The {obs} to the {dir} is locked.", open:"The {obs} to the {dir} stands open.", solve:"You turn the {item} in the lock. The {obs} swings open.", need:"It's locked, and you don't have a key that fits.", desc:"A sturdy {obs} with a lock."},
  rubble:{blocked:"A {obs} blocks the way {dir}.", open:"A cleared path leads {dir}.", solve:"You set to work with the {item}. Soon the {obs} is cleared and the way {dir} is open!", need:"Far too much to move with your bare hands. You'd need a tool.", desc:"A {obs}. Far too much to shift by hand."},
  gap:   {blocked:"A {obs} cuts across the way {dir}. Much too far to jump.", open:"Your {item} spans the {obs} to the {dir}.", solve:"You lay the {item} across the {obs}. It just reaches! The way {dir} is open.", need:"You'd need something to get across.", desc:"A {obs}. Jumping it would be madness."},
  guard: {blocked:"A {obs} blocks the way {dir}, {growl}.", open:"The way {dir} is clear now.", solve:"You offer the {item} to the {obs}. It {happy}. The way {dir} is clear!", need:"It won't let you pass. Maybe something {bribe} would distract it.", desc:"A {obs}, {growl}. It looks {mood}."},
  vines: {blocked:"A {obs} blocks the way {dir}.", open:"A way has been cut through to the {dir}.", solve:"You {cutverb} through the {obs} with the {item}. The way {dir} is open!", need:"You'd need something sharp to get through that.", desc:"A {obs}. Your hands won't get through it."},
  code:  {blocked:"The way {dir} is sealed by a {obs}.", open:"The {obs} to the {dir} stands open.", solve:"You enter {code}. Click... clunk! The {obs} opens.", need:"It needs a four-digit code. Perhaps someone wrote it down. (Type ENTER and the code, like ENTER 1234.)", desc:"A {obs}. It needs a four-digit code."},
  dark:  {blocked:"The way {dir} leads into pitch darkness. You don't dare go in without a light.", open:"The way {dir} leads into darkness, but your light will see you through.", solve:"Your {item} pushes back the darkness as you step through.", need:"You need a light, and something to light it with.", desc:"Utter, total darkness."},
};

// ---------- Helpers ----------
function mulberry32(a){ return function(){ a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const DV = {n:[0,-1], s:[0,1], e:[1,0], w:[-1,0]};
const DN = {n:'north', s:'south', e:'east', w:'west'};
const OPP = {n:'s', s:'n', e:'w', w:'e'};
const SKIP = new Set(['of','the','a','an','and','with','in','on','to']);
function wordsOf(name){ return name.toLowerCase().replace(/[^a-z0-9 '-]/g, '').replace(/'s\b/g, '').replace(/'/g, '').split(/[\s-]+/).filter(w => w && !SKIP.has(w)); }
function fill(s, v){ return String(s).replace(/\{(\w+)\}/g, (m, k) => v[k] !== undefined ? v[k] : m); }
function cap(s){ return s.charAt(0).toUpperCase() + s.slice(1); }

function generate(seed, themeId){
  const R = mulberry32(seed >>> 0);
  const rnd = n => Math.floor(R() * n), pick = a => a[rnd(a.length)];
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const T = THEMES.find(t => t.id === themeId) || pick(THEMES);
  const V = {place: pick(T.places)};

  // ----- rooms on a grid -----
  const n = Math.min(T.rooms.length + 1, 8 + rnd(4));
  const pool = shuffle(T.rooms).slice(0, n - 1);
  const rooms = {}, order = [], pos = {}, cells = {};
  const newRoom = (i, [name, d]) => { const id = 'r' + i; rooms[id] = {name: fill(name, V), desc: fill(d, V), exits: {}}; order.push(id); return id; };
  const start = newRoom(0, T.start); pos[start] = [0, 0]; cells['0,0'] = start;

  const K = 3 + rnd(2);                      // number of obstacles (the last one guards the goal room)
  const gates = new Set([n - 1]);
  for (const c of shuffle(Array.from({length: n - 3}, (_, i) => i + 2))){ if (gates.size >= K) break; gates.add(c); }

  const kindsAvail = shuffle(Object.keys(T.kinds));
  const usedKinds = [];
  const nextKind = () => {
    const k = kindsAvail.find(k => !usedKinds.includes(k)) || 'door';
    usedKinds.push(k); return k;
  };

  const items = {}, locks = [];
  let itemN = 0;
  const addItem = (name, desc, loc, extra) => { const id = 'i' + (itemN++); items[id] = Object.assign({name, words: wordsOf(name), desc, loc}, extra || {}); return id; };
  const containerIn = {};
  const usedContainers = new Set();
  const placeKey = (id, reachable) => {
    // anywhere already reachable; prefer not the start room
    let room = pick(reachable);
    if (room === start && reachable.length > 1 && R() < 0.7) room = pick(reachable.slice(1));
    items[id].loc = room;
    if (R() < 0.5){   // hide it inside something
      if (!containerIn[room]){
        const opts = T.containers.filter(c => !usedContainers.has(c[0]));
        if (opts.length){
          const c = pick(opts); usedContainers.add(c[0]);
          containerIn[room] = addItem(c[0], c[1], room, {fixed: true, container: true, open: false, show: true});
        }
      }
      if (containerIn[room]) items[id].loc = containerIn[room];
    }
  };
  const doorAdjs = shuffle(T.kinds.door.adj);

  for (let i = 1; i < n; i++){
    // attach to an existing room, preferring the newest to make winding paths
    const parents = R() < 0.6 ? [order[order.length - 1], ...shuffle(order)] : shuffle(order);
    let placed = false;
    for (const p of parents){
      const free = shuffle(Object.keys(DV)).filter(d => !cells[(pos[p][0] + DV[d][0]) + ',' + (pos[p][1] + DV[d][1])]);
      if (!free.length) continue;
      const d = free[0];
      const id = newRoom(i, pool[i - 1]);
      const xy = [pos[p][0] + DV[d][0], pos[p][1] + DV[d][1]];
      pos[id] = xy; cells[xy.join(',')] = id;
      rooms[p].exits[d] = id; rooms[id].exits[OPP[d]] = p;
      if (gates.has(i)){
        const reachable = order.slice(0, i);
        const kind = (i === n - 1 && R() < 0.5) ? 'door' : nextKind();
        const k = T.kinds[kind];
        const v = Object.assign({}, V, {dir: DN[d]});
        const lock = {id: 'L' + locks.length, order: locks.length, room: p, dir: d, to: id, kind, solved: false};
        if (kind === 'dark'){
          lock.item = addItem(k.lamp[0], k.lamp[1], null, {lamp: true, lit: false});
          lock.item2 = addItem(k.igniter[0], k.igniter[1], null, {igniter: true});
          items[lock.item].igniter = lock.item2;
          items[lock.item].lightText = k.lightText;
          placeKey(lock.item, reachable); placeKey(lock.item2, reachable);
          v.item = k.lamp[0]; v.obs = 'darkness';
          lock.obs = addItem('darkness', KT.dark.desc, p, {fixed: true, obstacle: lock.id, words: ['darkness', 'dark', 'passage', 'blackness']});
        } else if (kind === 'code'){
          const code = String(1000 + rnd(9000));
          lock.code = code;
          lock.item = addItem(k.note[0], k.note[1] + ' You could READ it.', null, {read: 'Scrawled on it are four numbers: ' + code + '.', note: true, code});
          placeKey(lock.item, reachable);
          v.obs = pick([].concat(k.obs)); v.code = code;
          lock.obs = addItem(v.obs, fill(KT.code.desc, v), p, {fixed: true, obstacle: lock.id});
        } else if (kind === 'door'){
          const adj = doorAdjs[locks.filter(l => l.kind === 'door').length % doorAdjs.length];
          const keyName = adj + ' ' + k.noun;
          lock.item = addItem(keyName, cap(keyName) + '. It must open something.', null, {key: true});
          placeKey(lock.item, reachable);
          const used = locks.filter(l => l.kind === 'door').map(l => l.obsName);
          const fresh = [].concat(k.obs).filter(o => !used.includes(o));
          v.obs = fresh.length ? pick(fresh) : adj + ' ' + pick([].concat(k.obs)); v.item = keyName;
          lock.obs = addItem(v.obs, fill(KT.door.desc, v), p, {fixed: true, obstacle: lock.id});
        } else {
          lock.item = addItem(k.item[0], k.item[1], null, {tool: kind});
          placeKey(lock.item, reachable);
          Object.assign(v, k, {obs: [].concat(k.obs)[0], item: k.item[0]});
          lock.obs = addItem(v.obs, fill(KT[kind].desc, v), p, {fixed: true, obstacle: lock.id});
        }
        const txt = Object.assign({}, KT[kind]);
        for (const key of ['solve', 'need', 'blocked', 'open']) if (k[key]) txt[key] = k[key];
        lock.text = {};
        for (const key of ['blocked', 'open', 'solve', 'need']) lock.text[key] = fill(txt[key], v);
        lock.obsName = v.obs;
        locks.push(lock);
      }
      placed = true; break;
    }
    if (!placed) throw new Error('could not place room');
  }

  // ----- goal, extras, hazard -----
  const goalRoom = order[n - 1];
  const goal = addItem(T.goal[0], T.goal[1], goalRoom, {goal: true});
  for (const f of shuffle(T.fillers).slice(0, 2 + rnd(2))){
    addItem(f[0], f[1], pick(order), f[2] ? {read: f[2]} : {});
  }
  const hz = pick(T.hazards);
  addItem(hz.name, hz.desc, pick(order.slice(1, n - 1)), {hazard: hz.verbs, death: hz.death, fixed: !!hz.fixed, show: !!hz.fixed});

  return {
    theme: T.id, title: fill(T.title, V), intro: fill(T.intro, V), win: fill(T.win, V),
    start, goal, rooms, items, locks, max: locks.length * 10 + 30,
  };
}

window.AdvGen = {THEMES, generate, themeIds: THEMES.map(t => t.id)};
})();
