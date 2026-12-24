import {
  loot,
  lootOf
} from "./chunk-FXOGKCAM.js";

// app/games/day-shift/company/jobs.ts
var jobs = [
  {
    id: "garage",
    title: "The extension cord museum",
    again: "Garage on a cord",
    client: "jo",
    at: [34.0924, -118.2747],
    area: "Silver Lake",
    room: "garage",
    rank: 0,
    hours: 2e3,
    wage: 220,
    budget: 780,
    parts: 95,
    permit: 90,
    labor: 3,
    teaser: "Jo\u2019s own garage. One cord does the work of ten.",
    meet: [["jo", "First call is easy. It\u2019s right here.", "talk", "happy"], ["jo", "That workbench runs on an extension cord. Plugged into a power strip. Plugged into a power strip.", "point", "talk"], ["jo", "Look around and tell me what\u2019s wrong. Then we fix it like somebody\u2019s paying.", "arms", "smug"]],
    finds: [
      { id: "strips", name: "Power strips", text: "Three power strips, plugged into each other like a sad little train. Each one says \u201Cdo not do this.\u201D", bad: true, page: "cord" },
      { id: "tape", name: "Loose splice", text: "A splice hanging in open air, wrapped in pink tape. Who uses pink tape?", bad: true, page: "box", larry: true },
      { id: "fridge", name: "Mini fridge", text: "Jo\u2019s sandwich. There\u2019s a note on it. The note says \u201CI will know.\u201D", again: "There\u2019s a sandwich in here too. There\u2019s a note on it. It\u2019s Jo\u2019s handwriting.", bad: false },
      { id: "radio", name: "Radio", text: "It gets one station. It\u2019s all injury lawyers.", bad: false }
    ],
    steps: [
      { kind: "lockout", spot: "panel", say: "Shut off the garage circuit and lock it out", circuit: "GARAGE" },
      { kind: "box", spot: "bench", say: "Cut in a box above the bench" },
      { kind: "pull", spot: "bench", say: "Pull 12-2 cable from the panel", wire: 12, n: 3 },
      { kind: "strip", spot: "bench", say: "Strip the wires", wire: 12 },
      { kind: "device", spot: "bench", say: "Wire the GFCI receptacle", device: "gfci" },
      { kind: "tuck", spot: "bench", say: "Fold it all back into the box" },
      { kind: "breaker", spot: "panel", say: "Land the new 20 amp breaker", amps: 20, poles: 1, wire: 12 },
      { kind: "energize", spot: "panel", say: "Turn it on", circuit: "BENCH" },
      { kind: "gfci", spot: "bench", say: "Test the GFCI" }
    ],
    done: [["jo", "It works. Nobody\u2019s on fire. That\u2019s the whole job.", "thumbs", "happy"], ["jo", "About that pink tape. That\u2019s Lightning Larry. He\u2019ll beat any price in town, and most building codes.", "facepalm", "sad"], ["jo", "You\u2019ll see more of it. Bring trash bags.", "talk", "smug"]],
    review: ["New kid didn\u2019t touch my sandwich. Five stars. - Jo", "It\u2019s good work. I\u2019d know. I was watching the whole time. - Jo"],
    after: "larry1"
  },
  {
    id: "bath",
    title: "The horror movie bathroom",
    again: "Flickering bathroom",
    client: "marisol",
    at: [34.0783, -118.2606],
    area: "Echo Park",
    room: "bath",
    rank: 0,
    hours: 2500,
    wage: 260,
    budget: 940,
    parts: 110,
    permit: 105,
    labor: 4,
    teaser: "The light flickers when she dries her hair.",
    meet: [["marisol", "Thank you for coming! When I dry my hair, the light does a little horror movie.", "talk", "wow"], ["marisol", "And the outlet by the sink is dead. Lightning Larry said it was \u201Cresting.\u201D", "shrug", "sad"]],
    finds: [
      { id: "vanity", name: "Outlet by the sink", text: "An old two-prong outlet, eight inches from the sink. No GFCI. It isn\u2019t resting. It\u2019s plotting.", bad: true, page: "gfci" },
      { id: "light", name: "Vanity light", text: "You pull the cover. One wire connector is brown, crispy and wearing pink tape.", bad: true, page: "box", larry: true },
      { id: "duck", name: "Rubber duck", text: "It has seen things.", bad: false },
      { id: "plant", name: "Fern", text: "The only thing in here that\u2019s grounded.", bad: false }
    ],
    steps: [
      { kind: "lockout", spot: "panel", say: "Find the bathroom breaker and lock it out", circuit: "BATH" },
      { kind: "probe", spot: "vanity", say: "Prove the outlet is dead", volts: 0 },
      { kind: "splice", spot: "light", say: "Cut out the burnt splice and make a good one", n: 2 },
      { kind: "strip", spot: "vanity", say: "Strip fresh wire for the outlet", wire: 12 },
      { kind: "device", spot: "vanity", say: "Swap in a GFCI receptacle", device: "gfci" },
      { kind: "tuck", spot: "vanity", say: "Fold it all back into the box" },
      { kind: "energize", spot: "panel", say: "Take your lock off and turn it on", circuit: "BATH" },
      { kind: "gfci", spot: "vanity", say: "Test the GFCI" }
    ],
    done: [["marisol", "No flicker! I look amazing in steady light!", "cheer", "happy"], ["marisol", "I\u2019m telling my whole building. All forty of them.", "talk", "happy"]],
    agree: "So it wasn\u2019t resting. I knew it. Outlets don\u2019t rest.",
    review: ["The light stopped flickering. Now I can see how dirty my mirror is. Four and a half stars.", "They wore shoe covers. SHOE COVERS. Marry me."]
  },
  {
    id: "hall",
    title: "Nana Dot and the ghost",
    again: "Two stubborn switches",
    client: "nana",
    at: [34.0702, -118.2556],
    area: "Angelino Heights",
    room: "hall",
    rank: 0,
    hours: 2500,
    wage: 280,
    budget: 880,
    parts: 70,
    permit: 90,
    labor: 4,
    teaser: "Her hall light turns itself on. She blames Harold.",
    meet: [["nana", "Come in, dear. It\u2019s my late husband Harold. He keeps turning the hall light on.", "talk", "calm"], ["nana", "You flip the switch downstairs, and nothing. You flip it upstairs, and it comes on when it feels like it.", "shrug", "wow"], ["nana", "Forty years I told that man to leave the lights alone.", "arms", "grit"]],
    finds: [
      { id: "down", name: "Downstairs switch", text: "A three-way switch. The hot wire is on a traveler screw. Pink tape on everything.", bad: true, page: "threeway", larry: true },
      { id: "up", name: "Upstairs switch", text: "Same trouble up here. These two switches aren\u2019t talking. They need counseling.", bad: true, page: "threeway" },
      { id: "cat", name: "The cat", text: "His name is Breaker. He trips everyone.", again: "It\u2019s Breaker. Again. That cat gets around.", bad: false },
      { id: "photo", name: "Harold\u2019s portrait", text: "He\u2019s holding a roll of tape. It\u2019s not pink. You\u2019re relieved.", again: "It\u2019s Harold. Here too. Nobody in this house can explain it.", bad: false }
    ],
    steps: [
      { kind: "lockout", spot: "panel", say: "Lock out the hall light", circuit: "HALL LT" },
      { kind: "probe", spot: "down", say: "Prove the switch box is dead", volts: 0 },
      { kind: "fish", spot: "down", say: "Fish a new cable down the wall" },
      { kind: "threeway", spot: "down", say: "Sort out the travelers and the commons" },
      { kind: "energize", spot: "panel", say: "Turn the hall back on", circuit: "HALL LT" }
    ],
    done: [["nana", "Up. Down. Up. Down. Oh, it does what it\u2019s told now.", "cheer", "happy"], ["nana", "So it wasn\u2019t Harold.", "sad", "sad"], ["nana", "...Then who\u2019s been eating my cookies?", "think", "smug"]],
    agree: "Crossed wires. Harold had a few of those himself.",
    review: ["Not haunted after all. A little disappointed, honestly. Five stars. - Dot", "Fixed the ghost. Ate two cookies. Fair trade."]
  },
  {
    id: "dryer",
    title: "Hot laundry",
    again: "New dryer circuit",
    client: "dev",
    at: [34.1062, -118.2862],
    area: "Los Feliz",
    room: "laundry",
    rank: 1,
    hours: 2200,
    wage: 360,
    budget: 1450,
    parts: 230,
    permit: 130,
    labor: 6,
    teaser: "New electric dryer. No 240 volt outlet.",
    meet: [["dev", "The dryer came today. The plug has four prongs. My wall has... opinions.", "talk", "sad"], ["dev", "I watched nine videos. I\u2019ve never been less sure of anything.", "facepalm", "sad"]],
    finds: [
      { id: "wall", name: "Laundry wall", text: "No 240 volt receptacle. A new 30 amp circuit goes here.", bad: true, page: "two40" },
      { id: "vent", name: "Dryer vent", text: "Enough lint to knit a sweater. Lint burns. You point at it until somebody cleans it.", bad: true },
      { id: "panel", name: "Panel", text: "Two open spaces. That\u2019s nice. It\u2019s not the same as having the power.", bad: true, page: "load" },
      { id: "sock", name: "One sock", text: "They always come alone.", bad: false }
    ],
    steps: [
      { kind: "loadcalc", spot: "panel", say: "Make sure the panel can take a dryer", amps: 100, what: "dryer" },
      { kind: "lockout", spot: "panel", say: "Shut off the panel and lock it out", circuit: "MAIN" },
      { kind: "pull", spot: "wall", say: "Drill the studs and pull 10-3 cable", wire: 10, n: 4 },
      { kind: "strip", spot: "wall", say: "Strip the 10 gauge", wire: 10 },
      { kind: "device", spot: "wall", say: "Wire the four-prong dryer receptacle", device: "dryer" },
      { kind: "breaker", spot: "panel", say: "Land the 30 amp two-pole breaker", amps: 30, poles: 2, wire: 10 },
      { kind: "energize", spot: "panel", say: "Turn it on", circuit: "DRYER" },
      { kind: "probe", spot: "wall", say: "Check for 240 volts", volts: 240 }
    ],
    done: [["dev", "It\u2019s spinning. It\u2019s warm. I\u2019m not crying, that\u2019s steam.", "cheer", "happy"], ["dev", "I\u2019m deleting the videos.", "thumbs", "smug"]],
    agree: "Okay. I followed about half of that. I got \u201Clint.\u201D I\u2019ll clean the lint.",
    review: ["I now understand 240 volts. My wife asked me to stop explaining it.", "Clean work. They even found my sock."]
  },
  {
    id: "kitchen",
    title: "Chef Gigi trips again",
    again: "Kitchen that trips",
    client: "gigi",
    at: [34.0958, -118.3078],
    area: "East Hollywood",
    room: "kitchen",
    rank: 1,
    hours: 2600,
    wage: 430,
    budget: 2650,
    parts: 380,
    permit: 190,
    labor: 11,
    teaser: "She cooks live online. The breaker keeps ending the show.",
    meet: [["gigi", "I am LIVE in two hours. Last week the breaker cut me off in the middle of a souffl\xE9.", "talk", "wow"], ["gigi", "Forty thousand people watched it fall. FORTY. THOUSAND.", "cheer", "grit"], ["gigi", "The toaster, the kettle and the mixer can never be friends. Fix that.", "point", "smug"]],
    finds: [
      { id: "counter", name: "Counter outlets", text: "One tired 15 amp circuit feeds the whole counter. That\u2019s why it trips.", bad: true, page: "kitchen" },
      { id: "sink", name: "Outlet by the sink", text: "No GFCI, right next to the faucet. Pink tape on the plate, for decoration.", bad: true, page: "gfci", larry: true },
      { id: "souffle", name: "The souffl\xE9", text: "You bow your head for a moment.", bad: false },
      { id: "ring", name: "Ring light", text: "It makes everyone look rested. Even you.", bad: false }
    ],
    steps: [
      { kind: "spacing", spot: "counter", say: "Lay out the counter receptacles" },
      { kind: "lockout", spot: "panel", say: "Lock out the kitchen", circuit: "KITCHEN" },
      { kind: "attic", spot: "counter", say: "Cross the attic to the kitchen", n: 8 },
      { kind: "pull", spot: "counter", say: "Pull two 12 gauge circuits", wire: 12, n: 4 },
      { kind: "strip", spot: "counter", say: "Strip the wires", wire: 12 },
      { kind: "device", spot: "sink", say: "Wire a GFCI by the sink", device: "gfci" },
      { kind: "tuck", spot: "sink", say: "Fold it all back into the box" },
      { kind: "breaker", spot: "panel", say: "Land a 20 amp breaker for the counter", amps: 20, poles: 1, wire: 12 },
      { kind: "energize", spot: "panel", say: "Bring the kitchen back", circuit: "KITCHEN" },
      { kind: "gfci", spot: "sink", say: "Test by the sink" }
    ],
    done: [["gigi", "Toaster. Kettle. Mixer. ALL AT ONCE. Listen to them sing!", "dance", "happy"], ["gigi", "You were on camera the whole time, by the way. The chat calls you \u201CCaptain Outlet.\u201D It\u2019s sticking.", "shrug", "smug"]],
    agree: "ONE circuit for all of this? That\u2019s not a kitchen. That\u2019s camping with a countertop.",
    review: ["Souffl\xE9 stayed up. So did my view count.", "The chat wants them back every week."]
  },
  {
    id: "lights",
    title: "Nico\u2019s B flat buzz",
    again: "Buzzing lights",
    client: "nico",
    at: [34.0907, -118.2986],
    area: "Santa Monica Blvd",
    room: "taqueria",
    rank: 1,
    hours: 2300,
    wage: 390,
    budget: 1980,
    parts: 420,
    permit: 120,
    labor: 7,
    teaser: "The old tube lights hum. The customers hum along.",
    meet: [["nico", "Hear that? The lights buzz in B flat. My cousin wrote a song to it. It\u2019s not good.", "talk", "sad"], ["nico", "Change them to LED. And if you\u2019re hungry, you\u2019re hungry. Eat something.", "point", "happy"]],
    finds: [
      { id: "tube", name: "Tube lights", text: "Tired old ballasts, humming away. LED fixtures use far less power and know when to be quiet.", bad: true },
      { id: "strip", name: "Behind the salsa fridge", text: "Two fridges on one power strip, held to the wall with pink tape.", bad: true, page: "cord", larry: true },
      { id: "salsa", name: "The red salsa", text: "You try it. You can see through time.", bad: false },
      { id: "sign", name: "Hand-lettered menu", text: "\u201CWe reserve the right to call your mother.\u201D", bad: false }
    ],
    steps: [
      { kind: "lockout", spot: "panel", say: "Lock out the dining room lights", circuit: "LIGHTS" },
      { kind: "attic", spot: "light", say: "Cross the attic to the ceiling box", n: 9 },
      { kind: "probe", spot: "light", say: "Prove the ceiling box is dead", volts: 0 },
      { kind: "splice", spot: "light", say: "Join the new fixture wires", n: 3 },
      { kind: "mount", spot: "light", say: "Hang the fixture level", what: "light" },
      { kind: "energize", spot: "panel", say: "Lights on", circuit: "LIGHTS" }
    ],
    done: [["nico", "So quiet. I can hear the grill. I can hear my own thoughts. Turn it back on.", "think", "wow"], ["nico", "I\u2019m kidding! Here. Tacos. For life. Or until Thursday.", "thumbs", "happy"]],
    agree: "So the lights are old, loud and full of tape. Like my uncle. Okay. Do it.",
    review: ["My food finally looks as good as it tastes. My cousin needs a new hobby.", "Bright, quiet, on time. They tried the red salsa and lived."]
  },
  {
    id: "ev",
    title: "Range anxiety",
    again: "Car charger",
    client: "priya",
    at: [34.1172, -118.2617],
    area: "Atwater Village",
    room: "driveway",
    rank: 2,
    hours: 2700,
    wage: 620,
    budget: 2750,
    parts: 510,
    permit: 220,
    labor: 9,
    teaser: "Her car comes Friday. The charger is still in its box.",
    meet: [["priya", "My car gets here Friday. The charger is set to 32 amps. I read the whole manual. Twice.", "talk", "happy"], ["priya", "A man in a pink shirt offered to plug it into my dryer. I closed the door slowly.", "facepalm", "grit"]],
    finds: [
      { id: "panel", name: "Panel", text: "Room for a two-pole breaker. Run a load calculation before you promise anything.", bad: true, page: "load" },
      { id: "wall", name: "Driveway wall", text: "Good spot. Short run, dry wall, and the cord reaches the parking space.", bad: true, page: "steady" },
      { id: "gnome", name: "Garden gnome", text: "He\u2019s holding a tiny extension cord. You take it away from him.", bad: false },
      { id: "hose", name: "Garden hose", text: "You move it far away from the electrical work. Look at you, a professional.", bad: false }
    ],
    steps: [
      { kind: "loadcalc", spot: "panel", say: "Check that the house can feed a charger", amps: 200, what: "ev" },
      { kind: "lockout", spot: "panel", say: "Lock out the panel", circuit: "MAIN" },
      { kind: "mount", spot: "wall", say: "Mount the charger level", what: "charger" },
      { kind: "pull", spot: "wall", say: "Run the 8 gauge conductors", wire: 8, n: 3 },
      { kind: "device", spot: "wall", say: "Land the charger terminals", device: "ev" },
      { kind: "breaker", spot: "panel", say: "A 32 amp continuous load. Pick the breaker.", amps: 40, poles: 2, wire: 8 },
      { kind: "energize", spot: "panel", say: "Turn it on", circuit: "EV" },
      { kind: "probe", spot: "wall", say: "Check for 240 volts", volts: 240 }
    ],
    done: [["priya", "It\u2019s green! The little light is green! I made a playlist for this moment.", "dance", "happy"], ["priya", "You\u2019re the first contractor who told me the math. I liked the math.", "talk", "happy"]],
    cost: "Give me the number. I already made a column for it.",
    deal: "That\u2019s exactly what my spreadsheet said. I love my spreadsheet.",
    review: ["Explained the 125 percent rule without making me feel like a 25 percent customer.", "Car is charging. Heart is charged."]
  },
  {
    id: "study",
    title: "The building that ran out of power",
    again: "Load study",
    client: "walt",
    at: [34.0494, -118.2535],
    area: "Downtown LA",
    room: "switchroom",
    rank: 2,
    hours: 2800,
    wage: 700,
    budget: 3400,
    parts: 240,
    permit: 0,
    labor: 12,
    teaser: "The quote for a new service is $180,000. Walt would like a second opinion.",
    meet: [["walt", "They tell me this building\u2019s out of power. New service, $180,000. For four car chargers.", "arms", "grit"], ["walt", "I\u2019ve been here thirty years. The only thing we ever ran out of was coffee.", "shrug", "sad"], ["walt", "Can you prove it one way or the other?", "talk", "calm"]],
    finds: [
      { id: "board", name: "Main switchboard", text: "Rated 400 amps, three phase. Nobody has measured what it really uses.", bad: true, page: "study" },
      { id: "label", name: "Panel schedule", text: "Circuit 12 says \u201C???\u201D. Circuit 14 says \u201CNOT 12.\u201D", bad: true },
      { id: "mop", name: "Mop bucket", text: "A mop bucket in front of the switchboard. You move it. That space has to stay clear.", bad: true },
      { id: "chair", name: "Folding chair", text: "Walt\u2019s office.", again: "Somebody\u2019s office.", bad: false }
    ],
    steps: [
      { kind: "clamp", spot: "board", say: "Clamp a sensor on each phase" },
      { kind: "demand", spot: "board", say: "Record 30 days and read the peak" }
    ],
    done: [["walt", "So we\u2019ve got room. We had room the whole time.", "think", "wow"], ["walt", "You just saved me a hundred and eighty thousand dollars. I\u2019m going to buy the good coffee.", "cheer", "happy"]],
    cost: "And what do you charge to tell me the truth?",
    deal: "For $180,000 less than the other guy? Sold.",
    review: ["Everybody else brought me a quote. These folks brought me an answer.", "The good coffee is very good."]
  },
  {
    id: "panel",
    title: "The big one",
    again: "Panel upgrade",
    client: "dev",
    at: [34.1131, -118.1925],
    area: "Highland Park",
    room: "yard",
    rank: 3,
    hours: 3200,
    wage: 0,
    budget: 7800,
    parts: 2150,
    permit: 420,
    labor: 22,
    teaser: "Dev bought a house. The panel is older than disco.",
    meet: [["dev", "Remember me? I bought a house! It\u2019s a \u201Cfixer.\u201D The panel makes a sound.", "talk", "happy"], ["dev", "It\u2019s not a bad sound. It\u2019s more of a... sigh.", "shrug", "sad"]],
    finds: [
      { id: "old", name: "Old 100 amp panel", text: "Full. Two wires under half the screws. The cover is warm. Panels should not be warm.", bad: true, page: "torque" },
      { id: "rod", name: "Ground rod", text: "The clamp has turned to green dust. The house is grounded by hope.", bad: true, page: "ground" },
      { id: "drop", name: "Service drop", text: "Those wires come from the pole and nothing protects you from them. The utility schedules the shutoff.", bad: true, page: "utility" },
      { id: "flamingo", name: "Lawn flamingo", text: "It\u2019s pink, but it\u2019s not tape. You let it live.", bad: false }
    ],
    steps: [
      { kind: "loadcalc", spot: "panel", say: "Size the new service", amps: 200, what: "service" },
      { kind: "hammer", spot: "rod", say: "Drive two ground rods", n: 2 },
      { kind: "mount", spot: "panel", say: "Hang the new 200 amp panel", what: "panel" },
      { kind: "breaker", spot: "panel", say: "Move the range circuit to a 50 amp breaker", amps: 50, poles: 2, wire: 8 },
      { kind: "breaker", spot: "panel", say: "Move the kitchen circuit over", amps: 20, poles: 1, wire: 12 },
      { kind: "energize", spot: "panel", say: "The utility is here. Throw the main.", circuit: "MAIN" }
    ],
    done: [["dev", "Two hundred amps! I don\u2019t know what to do with this much power!", "cheer", "happy"], ["dev", "I\u2019m going to toast two breads at once.", "think", "smug"]],
    cost: "Okay. How bad is it? I\u2019m sitting down. I\u2019m not, but pretend.",
    deal: "Deal. I was saving up for a boat. I don\u2019t even like boats.",
    review: ["The panel no longer sighs. Neither do I.", "Every circuit is labeled. In handwriting you can READ."]
  },
  {
    id: "larrys",
    title: "Physician, heal thyself",
    again: "Larry\u2019s place",
    client: "larry",
    at: [34.0865, -118.2438],
    area: "Elysian Valley",
    room: "larrys",
    rank: 3,
    hours: 3400,
    wage: 0,
    budget: 5200,
    parts: 900,
    permit: 240,
    labor: 16,
    teaser: "Lightning Larry needs an electrician. Tell no one.",
    meet: [["larry", "Okay. Okay. Don\u2019t laugh.", "facepalm", "sad"], ["larry", "I did my own house. The lamp shocks the dog. The dog shocks the mailman.", "talk", "sad"], ["larry", "I never learned it right, kid. I just learned it cheap.", "shrug", "sad"]],
    finds: [
      { id: "lamp", name: "The lamp", text: "Hot and neutral are swapped. The whole lamp is live. The dog was right.", bad: true, page: "colors", larry: true },
      { id: "fuse", name: "Breaker with a coin", text: "A 40 amp breaker on 14 gauge wire. The wire was the fuse.", bad: true, page: "size", larry: true },
      { id: "ball", name: "Ball of tape", text: "The original ball of pink tape. It\u2019s the size of a cat. It\u2019s warm.", bad: true, page: "box", larry: true },
      { id: "trophy", name: "Trophy", text: "\u201CWorld\u2019s Okayest Electrician.\u201D It\u2019s taped together.", bad: false }
    ],
    steps: [
      { kind: "lockout", spot: "panel", say: "Shut off the whole house", circuit: "MAIN" },
      { kind: "splice", spot: "ball", say: "Replace the ball of tape with real splices", n: 3 },
      { kind: "fish", spot: "lamp", say: "Fish a real cable down to the outlet" },
      { kind: "strip", spot: "lamp", say: "Strip fresh wire", wire: 14 },
      { kind: "device", spot: "lamp", say: "Wire the outlet the right way around", device: "gfci" },
      { kind: "tuck", spot: "lamp", say: "Fold it all back into the box" },
      { kind: "breaker", spot: "panel", say: "14 gauge wire. Pick the right breaker.", amps: 15, poles: 1, wire: 14 },
      { kind: "energize", spot: "panel", say: "Turn it on", circuit: "MAIN" },
      { kind: "gfci", spot: "lamp", say: "Test it, for the dog" }
    ],
    done: [["larry", "It\u2019s so... quiet. Nothing\u2019s humming. Is this what it\u2019s supposed to be like?", "think", "wow"], ["larry", "You could have let me burn. Teach me. I\u2019ll start at the bottom. I\u2019ll carry the tape.", "talk", "sad"], ["larry", "...The other tape.", "facepalm", "smug"]],
    cost: "What\u2019s the damage, kid? And don\u2019t say forty bucks.",
    deal: "A real number, for real work. Huh. So that\u2019s how it\u2019s done.",
    review: ["I was the problem. Five stars. - L. Larry", "The dog is touching the lamp on purpose now. He\u2019s so happy. - L. Larry"],
    after: "larry4"
  }
];
var jobOf = (id) => jobs.find((j) => j.id === id);
var titleFor = (call) => call.story ? jobOf(call.job).title : jobOf(call.job).again;
var larryFinds = jobs.flatMap((j) => j.finds.filter((f) => f.larry).map((f) => j.id + ":" + f.id));
var twists = [
  { id: "none", name: "", text: "", pay: 1 },
  { id: "rush", name: "Rush job", text: "Guests arrive soon. Beat the clock for a big tip.", pay: 1.35, rush: 210 },
  { id: "vip", name: "Perfectionist", text: "Pays double for perfect work. Notices everything.", pay: 1.6, strict: true },
  { id: "parrot", name: "There\u2019s a parrot", text: "It repeats everything. Mostly your mistakes.", pay: 1.1 },
  { id: "dark", name: "After sunset", text: "No daylight. Your headlamp gets to be the hero.", pay: 1.2, blind: true },
  { id: "larry", name: "Larry was here", text: "Someone got a cheaper quote first. Expect tape.", pay: 1.25 }
];
var twistOf = (id) => twists.find((t) => t.id === id) ?? twists[0];
var regulars = ["marisol", "dev", "gigi", "priya", "walt", "nana", "ray", "celeste", "iris", "kai", "june", "lou", "rosa"];
var spots = [
  [34.0861, -118.2769, "Silver Lake"],
  [34.079, -118.27, "Echo Park"],
  [34.101, -118.282, "Los Feliz"],
  [34.0935, -118.314, "Hollywood"],
  [34.073, -118.296, "Koreatown"],
  [34.098, -118.251, "Frogtown"],
  [34.0655, -118.265, "Westlake"],
  [34.118, -118.267, "Atwater Village"],
  [34.086, -118.318, "Larchmont"],
  [34.104, -118.323, "Hollywood"],
  [34.056, -118.26, "Downtown LA"],
  [34.08, -118.285, "East Hollywood"]
];

// app/games/day-shift/company/book.ts
var pages = [
  {
    id: "test",
    title: "Live, dead, live",
    text: "Check your tester on something you know is live. Test the circuit you turned off. Then check the tester on the live source again. If the tester died halfway, the last step tells you.",
    ask: "You turned a breaker off. How do you prove the circuit is dead?",
    right: "Test a live source, the circuit, then the live source again",
    wrong: ["Touch it quickly with the back of your hand", "Trust the label on the panel"]
  },
  {
    id: "lockout",
    title: "Lockout, tagout",
    text: "Switch it off, put your own lock on it and tag it with your name. A breaker that is only switched off can be switched back on by someone who wants to watch TV.",
    ask: "Why put a lock on a breaker you just turned off?",
    right: "So nobody can turn it on while you work",
    wrong: ["It keeps the breaker cool", "It is only for show"]
  },
  {
    id: "gfci",
    title: "GFCI",
    text: "A GFCI compares the current going out with the current coming back. If a few thousandths of an amp go missing, maybe through a person, it shuts off. Look for them in kitchens, bathrooms, garages, laundry areas and outdoors.",
    ask: "What does a GFCI watch for?",
    right: "Current going out that does not come back",
    wrong: ["Too many things plugged in", "A loose cover plate"]
  },
  {
    id: "line",
    title: "Line and load",
    text: "Power comes in on the LINE screws. The LOAD screws feed anything downstream you also want protected. Swap them and the receptacle will not protect you.",
    ask: "Where does incoming power land on a GFCI receptacle?",
    right: "On the LINE terminals",
    wrong: ["On the LOAD terminals", "On the green screw"]
  },
  {
    id: "colors",
    title: "Which wire goes where",
    text: "At a receptacle: black (hot) to brass, white (neutral) to silver, bare or green (ground) to green. Swap black and white and it still runs, but the parts you can touch may be live.",
    ask: "Which screw takes the white neutral wire?",
    right: "Silver",
    wrong: ["Brass", "Green"]
  },
  {
    id: "block",
    title: "Fire blocks",
    text: "The inside of a wall can act like a chimney. Fire blocks are boards across the bay that slow a fire from climbing. When you drill one to pass a cable, close the gap around it with an approved sealant.",
    ask: "You drilled through a fire block to run a cable. What\u2019s left to do?",
    right: "Seal the gap around the cable with an approved material",
    wrong: ["Nothing. Small holes don\u2019t count", "Stuff it with whatever tape is handy"]
  },
  {
    id: "joist",
    title: "Attic rules",
    text: "Step on the framing, never on the insulation. Under it is about half an inch of drywall, and under that is somebody\u2019s dinner. Bring a light, bring water, tell someone you\u2019re up there and come down when it gets too hot.",
    ask: "What holds you up in an attic?",
    right: "The joists",
    wrong: ["The insulation", "The drywall, if you walk softly"]
  },
  {
    id: "size",
    title: "Wire and breaker, a matched pair",
    text: "The breaker protects the wire. Common copper pairs in a house: 14 AWG with 15 amps, 12 with 20, 10 with 30. A bigger breaker on a small wire lets the wire cook first.",
    ask: "A circuit is wired in 12 AWG copper. What is the usual breaker?",
    right: "20 amps",
    wrong: ["30 amps", "40 amps"]
  },
  {
    id: "box",
    title: "Every splice lives in a box",
    text: "Joined wires go inside a box you can get to later, with a cover on it. A box keeps a bad joint from lighting the wall on fire.",
    ask: "Where can you hide a wire splice?",
    right: "Nowhere. It stays in an accessible box",
    wrong: ["Inside the wall, wrapped in tape", "Behind the insulation"]
  },
  {
    id: "six",
    title: "Leave six inches",
    text: "Leave at least 6 inches of free wire at each box. The next person has to work on it, and the next person is usually you.",
    ask: "How much free wire do you leave at a box?",
    right: "At least 6 inches",
    wrong: ["About 1 inch", "As little as you can"]
  },
  {
    id: "stud",
    title: "Mind the edge",
    text: "Drill cable holes in the middle of the stud. Closer than 1 1/4 inches to the edge, add a steel plate so a drywall screw cannot find your cable.",
    ask: "Your hole ended up close to the edge of a stud. Now what?",
    right: "Cover it with a steel nail plate",
    wrong: ["Nothing, drywall will hide it", "Fill it with glue"]
  },
  {
    id: "threeway",
    title: "Three-way switches",
    text: "Two switches, one light. The dark screw is the common. It takes the hot on one switch and the light on the other. The two travelers run between the brass screws.",
    ask: "What goes on the dark common screw of a three-way switch?",
    right: "The incoming hot, or the wire to the light",
    wrong: ["The travelers", "The ground"]
  },
  {
    id: "two40",
    title: "240 volts",
    text: "Two hot legs at 120 volts, on opposite swings, make 240 between them. A two-pole breaker shuts both off together. Modern dryers use four wires: two hots, a neutral and a ground.",
    ask: "Why does a 240 volt circuit use a two-pole breaker?",
    right: "It turns off both hot wires together",
    wrong: ["It is twice as fast", "One pole is a spare"]
  },
  {
    id: "kitchen",
    title: "Kitchens are hungry",
    text: "Counters get at least two 20 amp circuits. Receptacles are spaced so no spot along the counter is more than 24 inches from one.",
    ask: "What is the least you can run to a kitchen counter?",
    right: "Two 20 amp circuits",
    wrong: ["One 15 amp circuit", "One 50 amp circuit"]
  },
  {
    id: "steady",
    title: "The 125 percent rule",
    text: "A load that runs three hours or more is continuous. Size the circuit for 125 percent of it. A 32 amp car charger needs a 40 amp circuit.",
    ask: "A charger pulls 32 amps all night. What size circuit?",
    right: "40 amps",
    wrong: ["32 amps", "20 amps"]
  },
  {
    id: "torque",
    title: "Tight, not tighter",
    text: "Loose connections get hot. Crushed ones break. Manufacturers print a torque value, and code says to use a tool that measures it.",
    ask: "How tight is a breaker lug supposed to be?",
    right: "The torque printed by the manufacturer",
    wrong: ["As tight as you can get it", "Finger tight"]
  },
  {
    id: "load",
    title: "Do the math first",
    text: "Before adding a big load, add up what the building already uses. Counting empty breaker slots tells you nothing about the power that is left.",
    ask: "How do you know a panel can take a new charger?",
    right: "A load calculation",
    wrong: ["There are two empty slots", "The neighbor has one"]
  },
  {
    id: "study",
    title: "The 30-day load study",
    text: "No year of utility data? Record the demand for 30 days, averaged every 15 minutes. Take the highest reading, multiply by 125 percent, and see what is left. It can save a building a costly upgrade.",
    ask: "After a 30-day recording, what do you multiply the peak by?",
    right: "125 percent",
    wrong: ["50 percent", "200 percent"]
  },
  {
    id: "ground",
    title: "Ground rods",
    text: "Rods are driven at least 8 feet into the soil. One rod is rarely proven good enough, so crews drive two, at least 6 feet apart, and tie them to the service.",
    ask: "How far into the soil does a standard ground rod go?",
    right: "8 feet",
    wrong: ["2 feet", "Until you get tired"]
  },
  {
    id: "utility",
    title: "Whose wires are they?",
    text: "Everything ahead of your main belongs to the utility, and no breaker protects you from it. Schedule the shutoff. Never work it live.",
    ask: "Who shuts off the wires coming in from the pole?",
    right: "The utility, on a scheduled visit",
    wrong: ["You, with thick gloves", "The tenant"]
  },
  {
    id: "cord",
    title: "Cords are not wiring",
    text: "Extension cords are for today, not for ten years. Never plug a power strip into a power strip. If you need power there for good, add a receptacle.",
    ask: "A garage has run on one extension cord for years. What is the fix?",
    right: "Install a receptacle",
    wrong: ["A longer cord", "A second power strip"]
  },
  {
    id: "permit",
    law: true,
    title: "Permits",
    text: "A permit puts a second set of eyes on your work. Skip it and the owner can get stuck when they sell or file a claim, and you can lose your license.",
    ask: "A customer offers cash to skip the permit. You say:",
    right: "No. The job gets a permit",
    wrong: ["Sure, for 20 percent off", "Only if it is dark out"]
  },
  {
    id: "deposit",
    law: true,
    title: "Down payments",
    text: "In California, a home improvement contractor can ask for 10 percent or $1,000 up front, whichever is less.",
    ask: "A home job is $6,000. What is the most you can take up front in California?",
    right: "$600",
    wrong: ["$3,000", "$1,000"]
  },
  {
    id: "contract",
    law: true,
    title: "Get it in writing",
    text: "Scope, price, schedule and changes all go on paper and get signed. When the customer adds an outlet, write a change order before you do the work.",
    ask: "Halfway through, the customer wants two more lights. First you:",
    right: "Write a change order and get it signed",
    wrong: ["Add them and send a surprise bill", "Pretend you did not hear"]
  },
  {
    id: "card",
    law: true,
    title: "Becoming certified",
    text: "In California, a general electrician needs 8,000 hours on the job and a passing score on the state exam. Until then you are a trainee, working under a certified electrician.",
    ask: "How many hours do you need for general electrician certification in California?",
    right: "8,000",
    wrong: ["80", "800"]
  },
  {
    id: "c10",
    law: true,
    title: "The C-10 license",
    text: "To run an electrical contracting business in California: four years at journey level or above in the last ten, a trade exam, a law and business exam, and a $25,000 bond.",
    ask: "Which license lets you run an electrical contracting business in California?",
    right: "C-10",
    wrong: ["C-note", "A fishing license"]
  },
  {
    id: "comp",
    law: true,
    title: "Take care of your crew",
    text: "If you have employees, you carry workers\u2019 compensation insurance, pay them on time and send them home with all their fingers.",
    ask: "You hire your first employee. What do you need?",
    right: "Workers\u2019 compensation insurance",
    wrong: ["A bigger truck", "A louder radio"]
  }
];
var page = (id) => pages.find((p) => p.id === id);
function exam(kind, known, seed) {
  let s = seed >>> 0;
  const roll = () => {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    return s / 4294967296;
  };
  const pick = (from, n) => {
    const list = [...from].sort((a, b) => +known.includes(b.id) - +known.includes(a.id));
    const pool = list.slice(0, Math.max(n + 2, Math.min(list.length, known.length)));
    const out = [];
    while (out.length < n && pool.length) out.push(pool.splice(Math.floor(roll() * pool.length), 1)[0].id);
    return out;
  };
  const trade = pages.filter((p) => !p.law), law = pages.filter((p) => p.law);
  return kind === "journey" ? { title: "State certification exam", ids: [...pick(trade, 5), "card"], need: 5, at: 0, right: 0 } : { title: "C-10 exams", ids: [...pick(trade, 4), ...pick(law.filter((p) => p.id !== "c10"), 3), "c10"], need: 6, at: 0, right: 0 };
}
function answers(id) {
  const p = page(id), all = [{ text: p.right, right: true }, ...p.wrong.map((text) => ({ text, right: false }))];
  let h = 0;
  for (const c of id) h = h * 31 + c.charCodeAt(0) >>> 0;
  return h % 3 === 0 ? all : h % 3 === 1 ? [all[1], all[0], all[2]] : [all[2], all[1], all[0]];
}

// app/games/day-shift/company/favors.ts
var favors = [
  {
    id: "coffee",
    name: "Marcus",
    look: "marcus",
    sign: "COFFEE",
    kind: "cart",
    color: 7029029,
    pay: 55,
    wall: 15194306,
    step: { kind: "gfci", spot: "street", say: "Bring the coffee cart back" },
    ask: "The outlet quit and there\u2019s a line. They\u2019re starting to look at me.",
    thanks: "You pushed a BUTTON? That was it? Tell no one. Latte\u2019s free."
  },
  {
    id: "amp",
    name: "Theo",
    look: "theo",
    sign: "THEO",
    kind: "amp",
    color: 2764083,
    pay: 60,
    wall: 13616856,
    step: { kind: "splice", spot: "street", say: "Fix the amp cord", n: 2 },
    ask: "My amp went pop in the middle of my solo. People clapped. It wasn\u2019t a compliment.",
    thanks: "Listen to that! No buzz! Now they\u2019ll hear every mistake!"
  },
  {
    id: "tamales",
    name: "Do\xF1a Lupe",
    look: "lupe",
    sign: "TAMALES",
    kind: "cart",
    color: 14172987,
    pay: 70,
    wall: 15785134,
    step: { kind: "device", spot: "street", say: "Wire a new outlet for the cart", device: "gfci" },
    ask: "My grandson fixed my plug. With gum. The gum is winning.",
    thanks: "No gum! Take a tamale. Take six. You look like a six."
  },
  {
    id: "flowers",
    name: "Bea",
    look: "bea",
    sign: "FLOWERS",
    kind: "cart",
    color: 3840603,
    pay: 55,
    wall: 14674134,
    step: { kind: "mount", spot: "street", say: "Hang her light level", what: "light" },
    ask: "My new light\u2019s crooked. Everybody who walks by tilts their head.",
    thanks: "Straight! Now they can look at the flowers!"
  },
  {
    id: "shed",
    name: "Gus",
    look: "gus",
    sign: "GUS\u2019S SHED",
    kind: "shed",
    color: 9068351,
    pay: 65,
    wall: 13350807,
    step: { kind: "breaker", spot: "street", say: "14 gauge wire. Pick the breaker.", amps: 15, poles: 1, wire: 14 },
    ask: "I\u2019m wiring my shed. I said biggest breaker they sell. My wife said ask somebody.",
    thanks: "The LITTLE one? Oh, she\u2019s going to be so happy."
  },
  {
    id: "film",
    name: "Fitz",
    look: "fitz",
    sign: "FILM",
    kind: "film",
    color: 1776929,
    pay: 90,
    wall: 12174543,
    step: { kind: "splice", spot: "street", say: "Splice the set light", n: 3 },
    ask: "We\u2019ve got nine minutes of good light and one dead lamp. No pressure. Some pressure.",
    thanks: "And... ACTION! You\u2019re in the shot. Look natural. Less natural."
  },
  {
    id: "boba",
    name: "Winnie",
    look: "winnie",
    sign: "BOBA",
    kind: "cart",
    color: 8015238,
    pay: 65,
    wall: 15129068,
    step: { kind: "breaker", spot: "street", say: "12 gauge wire. Pick the breaker.", amps: 20, poles: 1, wire: 12 },
    ask: "The blender trips the breaker. No blender, no boba. No boba, riots.",
    thanks: "It blends! Here\u2019s a loyalty card. It\u2019s already full."
  },
  {
    id: "records",
    name: "Otis",
    look: "otis",
    sign: "RECORDS",
    kind: "cart",
    color: 15759918,
    pay: 50,
    wall: 14271144,
    step: { kind: "strip", spot: "street", say: "Strip a fresh cord", wire: 14 },
    ask: "This record player shocked me. It was playing jazz, so it might\u2019ve been on purpose.",
    thanks: "Smooth. Like the trumpet in this next one. Shh. Here it comes."
  },
  {
    id: "porch",
    name: "Harriet",
    look: "harriet",
    sign: "NO. 12",
    kind: "porch",
    color: 15852488,
    pay: 60,
    wall: 15852488,
    step: { kind: "mount", spot: "street", say: "Level the porch light", what: "light" },
    ask: "I got a letter. It says my porch light is \u201Cemotionally crooked.\u201D What does that even mean?",
    thanks: "Dead level. Let\u2019s see them write a letter about THAT."
  },
  {
    id: "arcade",
    name: "Pip",
    look: "pip",
    sign: "ARCADE",
    kind: "arcade",
    color: 2850749,
    pay: 75,
    wall: 9406136,
    step: { kind: "probe", spot: "street", say: "Prove it\u2019s dead before you open it", volts: 0 },
    ask: "My arcade machine died. The high score\u2019s still in there. It\u2019s mine. Please be careful.",
    thanks: "You tested it first. Respect. Nobody touched the score, right?"
  },
  {
    id: "lights",
    name: "Luna",
    look: "luna",
    sign: "NIGHT MARKET",
    kind: "lights",
    color: 16041008,
    pay: 85,
    wall: 10465481,
    step: { kind: "threeway", spot: "street", say: "Make both switches work" },
    ask: "Two switches. One string of lights. They hate each other.",
    thanks: "On! Off! On! Off! I\u2019m never leaving this spot."
  },
  {
    id: "scooter",
    name: "Zed",
    look: "zed",
    sign: "SCOOTERS",
    kind: "scooter",
    color: 10146123,
    pay: 80,
    wall: 13884619,
    step: { kind: "device", spot: "street", say: "Land the charger terminals", device: "ev" },
    ask: "My scooter charger\u2019s loose. It wiggles. Electricity shouldn\u2019t wiggle.",
    thanks: "No wiggle! You\u2019re the best wiggle-remover in Los Angeles."
  }
];
var favorOf = (id) => favors.find((f) => f.id === id);

// app/games/day-shift/company/logic.ts
var ranks = [
  { name: "Apprentice", next: "8,000 hours and the state exam", hours: 0 },
  { name: "Journey electrician", next: "14,000 hours to make foreman", hours: 8e3 },
  { name: "Foreman", next: "20,000 hours and the C-10 exams", hours: 14e3 },
  { name: "C-10 contractor", next: "Finish every story call", hours: 2e4 },
  { name: "LA Legend", next: "You did it. Now do it again.", hours: 26e3 }
];
var helpers = {
  bix: { name: "Bix", line: "Very strong. Very fast. Has never read a label.", perk: "Carries the materials and takes one step off your hands on every job", skill: 0.82, pay: 260 },
  tala: { name: "Tala", line: "Measures twice. Then measures you.", perk: "Catches one mistake and takes one step off your hands on every job", skill: 0.96, pay: 320 },
  larry: { name: "Larry", line: "Reformed. Mostly. We check his pockets for tape.", perk: "Spots every problem and takes one step off your hands on every job", skill: 0.88, pay: 180 }
};
var upgrades = [
  { id: "meter", name: "Better meter", text: "Problems at a job site show up with a marker", cost: 240, rank: 0 },
  { id: "coffee", name: "Espresso machine", text: "Run faster all day. Jo pretends she didn\u2019t cry.", cost: 320, rank: 0 },
  { id: "laser", name: "Laser level", text: "Boxes almost level themselves, and heavy fixtures are easier to hold straight", cost: 480, rank: 1 },
  { id: "driver", name: "Torque driver", text: "A wider sweet spot on every screw", cost: 560, rank: 1 },
  { id: "van", name: "Stocked van", text: "Materials cost 10 percent less and are loaded when you arrive", cost: 900, rank: 1 },
  { id: "ramp", name: "Quarter pipe in the shop", text: "Not a business expense. Jo has concerns.", cost: 750, rank: 1 },
  { id: "neon", name: "Neon shop sign", text: "Better calls. Every job pays 8 percent more.", cost: 1400, rank: 2 },
  { id: "desk", name: "Second desk", text: "Room for two helpers. One of them hums.", cost: 1800, rank: 3 }
];
var fresh = (seed = Math.floor(Math.random() * 1e9)) => ({
  v: 2,
  seed,
  day: 1,
  hours: 0,
  rank: 0,
  cash: 0,
  stars: 4,
  rated: 0,
  count: 0,
  known: ["card"],
  best: {},
  calls: [{ job: "garage", twist: "none", client: "jo", at: -1, story: true }],
  worked: false,
  trained: 0,
  active: null,
  reviews: [],
  crew: [],
  sent: "",
  upgrades: [],
  outfits: ["work"],
  me: { skin: 2, hair: 1, style: "crop", face: "none", outfit: "work" },
  seen: [],
  quiz: null,
  quizDay: 0,
  owed: 0,
  perfect: 0,
  street: [],
  helped: [],
  loot: [],
  popDay: 0,
  ledger: []
});
function dice(c, salt) {
  let s = (c.seed ^ Math.imul(c.day * 31 + salt, 2654435761)) >>> 0;
  return () => {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    return s / 4294967296;
  };
}
var has = (c, id) => c.upgrades.includes(id);
var firstTime = (c, id) => !(id in c.best);
var storyLeft = (c) => jobs.filter((j) => firstTime(c, j.id));
var boss = (c) => c.rank < 2;
var book = (c, text, cash) => ({ ...c, cash: Math.round(c.cash + cash), ledger: [{ day: c.day, text, cash: Math.round(cash) }, ...c.ledger].slice(0, 30) });
var learn = (c, id) => !id || c.known.includes(id) || !pages.some((p) => p.id === id) ? c : { ...c, known: [...c.known, id] };
function board(c) {
  const r = dice(c, 7), out = [];
  const story = storyLeft(c).find((j) => j.rank <= c.rank);
  if (story) out.push({ job: story.id, twist: "none", client: story.client, at: -1, story: true });
  const pool = jobs.filter((j) => !firstTime(c, j.id) && j.id !== "larrys");
  const want = c.day < 2 ? 0 : story ? 1 + +(c.count > 2) : 3;
  for (let i = 0; i < want && pool.length; i++) {
    const j = pool.splice(Math.floor(r() * pool.length), 1)[0];
    const t = twists[1 + Math.floor(r() * (twists.length - 1))];
    const people = regulars.filter((p) => !out.some((o) => o.client === p));
    out.push({ job: j.id, twist: t.id, client: people[Math.floor(r() * people.length)], at: Math.floor(r() * spots.length), story: false });
  }
  return out;
}
var where = (call) => call.at < 0 ? jobOf(call.job).at : [spots[call.at][0], spots[call.at][1]];
var areaOf = (call) => call.at < 0 ? jobOf(call.job).area : spots[call.at][2];
function take(c, i) {
  const call = c.calls[i];
  if (!call || c.active || c.worked) return c;
  return { ...c, active: { call, beat: "meet", found: [], step: 0, marks: [], redo: 0, price: 0, deposit: 0, clock: 0, caught: false } };
}
function drop(c) {
  return c.active && !c.active.call.story ? { ...c, active: null } : c;
}
function street(c) {
  const r = dice(c, 91), fresh2 = favors.filter((f) => !c.helped.includes(f.id)), old = favors.filter((f) => c.helped.includes(f.id)), out = [];
  while (out.length < 3 && fresh2.length + old.length) {
    const from = fresh2.length ? fresh2 : old;
    out.push({ id: from.splice(Math.floor(r() * from.length), 1)[0].id, at: Math.floor(r() * 1e6), done: false });
  }
  return out;
}
function help(c, id) {
  const f = favorOf(id);
  if (!f || !c.street.some((s) => s.id === id && !s.done)) return c;
  let n = { ...c, hours: c.hours + 100, street: c.street.map((s) => s.id === id ? { ...s, done: true } : s), helped: c.helped.includes(id) ? c.helped : [...c.helped, id] };
  n = learn(book(n, "Helped " + f.name, f.pay), teaches[f.step.kind]);
  return n.helped.length >= favors.length ? earn(n, "block") : n;
}
var after = (c, b) => {
  const order = ["meet", "find", "quote", "permit", "load", "work", "inspect", "pay"], j = jobOf(c.active.call.job);
  let i = order.indexOf(b) + 1;
  while (boss(c) && (order[i] === "quote" || order[i] === "permit") || order[i] === "permit" && !j.permit || order[i] === "load" && (c.crew.includes("bix") || has(c, "van"))) i++;
  return order[i];
};
var step = (c, patch) => c.active ? { ...c, active: { ...c.active, ...patch } } : c;
var met = (c) => c.active?.beat === "meet" ? step(c, { beat: "find", found: c.crew.includes("larry") ? jobOf(c.active.call.job).finds.filter((f) => f.bad).map((f) => f.id) : [] }) : c;
function find(c, id) {
  const a = c.active;
  if (!a || a.beat !== "find") return c;
  const j = jobOf(a.call.job), f = j.finds.find((x) => x.id === id);
  if (!f || a.found.includes(id)) return c;
  let next = learn(step(c, { found: [...a.found, id] }), f.page);
  if (f.larry && !c.seen.includes("tape:" + j.id)) next = { ...next, seen: [...next.seen, "tape:" + j.id] };
  return next;
}
var allFound = (c) => {
  const a = c.active;
  return !!a && jobOf(a.call.job).finds.every((f) => !f.bad || a.found.includes(f.id));
};
var surveyed = (c) => c.active?.beat === "find" && allFound(c) ? step(c, { beat: after(c, "find") }) : c;
var rate = (rank) => [0, 0, 68, 78, 84][rank] ?? 84;
function costs(c, j) {
  const parts = Math.round(j.parts * (has(c, "van") ? 0.9 : 1)), labor = Math.round(j.labor * rate(c.rank));
  return { parts, permit: j.permit, labor, total: parts + j.permit + labor };
}
var cap = (price) => Math.min(1e3, Math.floor(price * 0.1));
var mood = (c) => 1 + (c.stars - 4) * 0.1 + (has(c, "neon") ? 0.08 : 0);
var ceiling = (c) => {
  const a = c.active;
  return Math.round(jobOf(a.call.job).budget * mood(c) * twistOf(a.call.twist).pay);
};
function quote(c, price) {
  const a = c.active;
  if (!a || a.beat !== "quote" || !Number.isFinite(price)) return { c, reply: "high" };
  const j = jobOf(a.call.job);
  if (price > ceiling(c)) return { c, reply: "high" };
  if (price < costs(c, j).total) return { c, reply: "low" };
  const deposit = cap(price);
  let n = learn(learn(step(c, { price: Math.round(price), deposit, beat: after(c, "quote") }), "deposit"), "contract");
  n = book(n, "Down payment, " + titleFor(a.call), deposit);
  return { c: n, reply: "deal" };
}
function permit(c) {
  const a = c.active;
  if (!a || a.beat !== "permit") return c;
  return book(learn(step(c, { beat: after(c, "permit") }), "permit"), "Permit", -jobOf(a.call.job).permit);
}
var loaded = (c) => c.active?.beat === "load" ? step(c, { beat: "work" }) : c;
var steps = (c) => c.active ? jobOf(c.active.call.job).steps : [];
var stepNow = (c) => c.active?.beat === "work" ? steps(c)[c.active.step] : void 0;
var handy = ["box", "pull", "strip", "device", "splice", "breaker", "mount", "hammer", "clamp", "spacing"];
function spare(c) {
  const a = c.active, s = stepNow(c);
  if (!a || !s || a.back !== void 0 || !handy.includes(s.kind) || !c.seen.includes("did:" + s.kind)) return null;
  return c.crew.find((id) => id !== a.call.client && !a.lent?.includes(id)) ?? null;
}
var lend = (c, id) => spare(c) ? finish(step(c, { lent: [...c.active.lent ?? [], id] }), { score: helpers[id].skill, faults: [] }) : c;
var teaches = { lockout: "lockout", probe: "test", pull: "stud", fish: "block", attic: "joist", strip: "six", breaker: "size", gfci: "gfci", threeway: "threeway", loadcalc: "load", hammer: "ground", clamp: "study", demand: "study", spacing: "kitchen", mount: "torque" };
var spotless = (m) => m.score > 0.94 && !m.faults.length;
var nextLoot = (c) => {
  const left = loot.filter((x) => !c.loot.includes(x.id));
  return left.length ? left[Math.floor(Math.random() * left.length)].id : void 0;
};
var streak = (marks) => {
  let n = 0;
  for (let i = marks.length - 1; i >= 0 && spotless(marks[i]); i--) n++;
  return n;
};
function finish(c, mark2) {
  const a = c.active, s = stepNow(c);
  if (!a || !s) return c;
  let faults = mark2.faults, score = Math.max(0, Math.min(1, mark2.score)), caught = a.caught;
  if (faults.length && c.crew.includes("tala") && !caught) {
    faults = [];
    score = Math.max(score, 0.85);
    caught = true;
  }
  const done = { kind: s.kind, score, faults }, redo = a.back !== void 0;
  let n = step(c, redo ? { step: a.back, back: void 0, caught, marks: a.marks.map((m, i) => i === a.step ? done : m) } : { step: a.step + 1, caught, marks: [...a.marks, done] });
  if (!redo) {
    const k = streak(n.active.marks);
    if (k > 1) n = step(n, { extra: Math.min(400, (a.extra ?? 0) + Math.min(25, 5 * (k - 1))) });
  }
  if (mark2.loot && lootOf(mark2.loot) && !n.loot.includes(mark2.loot)) n = { ...n, loot: [...n.loot, mark2.loot] };
  n = learn(n, teaches[s.kind]);
  if (s.kind === "device") n = learn(learn(n, "colors"), s.device === "gfci" ? "line" : "two40");
  if (s.kind === "breaker") n = learn(n, "torque");
  if (s.kind === "loadcalc" && s.what === "ev") n = learn(n, "steady");
  if (s.kind === "splice") n = learn(n, "box");
  if (n.active.step >= steps(n).length) n = step(n, { beat: "inspect" });
  return n;
}
function rework(c, kind) {
  const a = c.active;
  if (!a || a.beat !== "work") return c;
  const list = steps(c);
  let i = a.step;
  while (i > 0 && list[i].kind !== kind) i--;
  return list[i].kind === kind && i < a.step ? step(c, { step: i, back: a.step, redo: a.redo + 1 }) : c;
}
var tick = (c, dt) => c.active && c.active.beat === "work" ? step(c, { clock: c.active.clock + dt }) : c;
var faultText = {
  loose: "Loose screw. It gets warm, then it gets worse.",
  pinched: "There\u2019s a wire pinched behind the device. It\u2019s thinking about it.",
  crushed: "That screw was tightened by a bear.",
  nick: "The wire is nicked. It breaks right there, in about a year.",
  short: "Not enough free wire in the box. Six inches, please.",
  crooked: "The box is crooked. The house is straight.",
  ragged: "The hole looks chewed.",
  plate: "Cable too close to the stud edge, and no nail plate.",
  snag: "The cable jacket is scraped.",
  label: "The circuit isn\u2019t labeled.",
  untested: "You didn\u2019t prove it was dead. Live, dead, live.",
  tilt: "That\u2019s leaning. I brought a level. I always bring a level.",
  shallow: "The rod isn\u2019t driven all the way.",
  spacing: "There\u2019s a dead zone on this counter.",
  phase: "One sensor was backward."
};
function inspection(c) {
  const a = c.active;
  if (!a) return [];
  const names = {
    lockout: "Circuit locked out and tested",
    box: "Box is flush, level and solid",
    pull: "Cable run and protected",
    strip: "Clean conductors, 6 inches free",
    device: "Terminals right and tight",
    tuck: "Wires folded, nothing pinched",
    fish: "New cable fished and secured",
    attic: "Attic run neat, ceiling intact",
    splice: "Splices in a covered box",
    breaker: "Breaker matches the wire",
    gfci: "GFCI trips and resets",
    threeway: "Both switches do their job",
    mount: "Mounted level and secure",
    hammer: "Ground rods all the way down",
    clamp: "Sensors on every phase",
    spacing: "Receptacles every 4 feet of counter",
    demand: "Peak demand worked out",
    loadcalc: "Load calculation on file",
    probe: "Voltage checks out"
  };
  return a.marks.filter((m) => m.kind !== "energize").map((m) => ({ ok: !m.faults.length, text: m.faults.length ? faultText[m.faults[0]] ?? "Needs a second look." : names[m.kind] ?? m.kind })).slice(-7);
}
function quality(c) {
  const a = c.active;
  if (!a || !a.marks.length) return 0;
  const avg = a.marks.reduce((n, m) => n + m.score, 0) / a.marks.length, faults = a.marks.reduce((n, m) => n + m.faults.length, 0);
  return Math.max(0, Math.min(1, avg - faults * 0.06 - a.redo * 0.1));
}
var starsFor = (q) => q >= 0.93 ? 5 : q >= 0.8 ? 4 : q >= 0.62 ? 3 : q >= 0.4 ? 2 : 1;
var inspected = (c) => c.active?.beat === "inspect" ? step(c, { beat: "pay" }) : c;
function settle(c) {
  const a = c.active;
  if (!a || a.beat !== "pay") return null;
  const j = jobOf(a.call.job), t = twistOf(a.call.twist), q = quality(c), stars = starsFor(q), lines = [];
  const rushed = !!t.rush && a.clock <= t.rush, vip = t.strict ? stars === 5 ? 2 : 0.8 : 1;
  let n = c;
  if (boss(c)) {
    const wage = Math.round(j.wage * (a.call.story ? 1 : 0.8) * (t.rush && !rushed ? 1 : t.pay) * vip * (has(c, "neon") ? 1.08 : 1));
    lines.push(["Pay from Jo", wage]);
  } else {
    const k = costs(c, j);
    lines.push(["Contract price", a.price], ["Already paid", -a.deposit], ["Materials", -k.parts], ["Labor", -k.labor]);
    if (vip !== 1) lines.push([vip > 1 ? "Perfect work bonus" : "Punch list", Math.round(a.price * (vip > 1 ? 0.15 : -0.05))]);
  }
  const tip = Math.round((boss(c) ? j.wage : j.budget * 0.06) * (q > 0.6 ? q * 0.45 : 0) * (rushed ? 1.8 : 1) / 5) * 5;
  if (tip) lines.push([rushed ? "Tip, for beating the clock" : "Tip", tip]);
  if (a.extra) lines.push(["Perfect streak", a.extra]);
  if (a.marks.some((m) => m.faults.length) && !boss(c)) lines.push(["Reinspection", -75]);
  const total = lines.reduce((s, [, v]) => s + v, 0), hours = Math.round(j.hours * (a.call.story && firstTime(c, j.id) ? 1 : 0.5) / 50) * 50;
  const story = a.call.story && firstTime(c, j.id);
  const bad = ["It works. I have follow-up questions.", "The lights are on. So is the smell.", "They tried. I could tell because of the noises."], fine = ["Good work. Left the place cleaner than they found it.", "On time, explained everything, petted the dog.", "My sparks are all indoors now, where they belong.", "Would call again. Hope I never have to."];
  const okay = ["It works, and nobody got hurt. The good kind of boring.", "Solid. A little crooked, like me.", "Took a couple of tries. So did my marriage."];
  const r = dice(c, c.count + 31), pool = (stars <= 2 ? bad : stars === 3 ? okay : story ? j.review : [...j.review.slice(1), ...fine]).filter((t2) => stars === 5 || !/five stars/i.test(t2));
  const review = pool[Math.floor(r() * pool.length)] ?? fine[0];
  n = book(n, titleFor(a.call), total);
  const rated = n.rated + 1;
  n = {
    ...n,
    active: null,
    worked: true,
    count: n.count + 1,
    hours: n.hours + hours,
    rated,
    stars: Math.round((n.stars * Math.min(rated, 12) + stars) / (Math.min(rated, 12) + 1) * 100) / 100,
    perfect: n.perfect + +(stars === 5),
    best: { ...n.best, [j.id]: Math.max(n.best[j.id] ?? 0, stars) },
    reviews: [{ day: n.day, who: a.call.client, text: review, stars }, ...n.reviews].slice(0, 20)
  };
  if (!n.street.length) n = { ...n, street: street(n) };
  const unlocked = [], open = (id) => {
    if (!n.outfits.includes(id)) {
      n = { ...n, outfits: [...n.outfits, id] };
      unlocked.push(id);
    }
  };
  if (n.count >= 3) open("denim");
  let promoted = false;
  if (n.rank === 1 && n.hours >= ranks[2].hours) {
    n = { ...n, rank: 2 };
    promoted = true;
  }
  if (n.rank === 3 && "larrys" in n.best && "panel" in n.best) {
    n = { ...n, rank: 4 };
    promoted = true;
    open("legend");
  }
  if (j.id === "larrys" && !n.crew.includes("larry")) n = { ...n, crew: [...n.crew, "larry"] };
  return { c: n, bill: { lines, total, stars, review, who: a.call.client, hours, promoted, unlocked, rushed } };
}
function train(c) {
  if (c.trained >= 2) return { c, hours: 0 };
  return { c: { ...c, trained: c.trained + 1, hours: c.hours + 300 }, hours: 300 };
}
var examReady = (c) => c.day <= c.quizDay ? null : c.rank === 0 && c.hours >= ranks[1].hours ? "journey" : c.rank === 2 && c.hours >= ranks[3].hours ? "c10" : null;
var sit = (c) => {
  const k = examReady(c);
  return k ? { ...c, quiz: exam(k, c.known, c.seed + c.day * 97) } : c;
};
var popReady = (c) => c.popDay !== c.day && c.count > 0 && c.known.length > 3 && !examReady(c);
var popQuiz = (c) => popReady(c) ? { ...c, quiz: { title: "Pop quiz", ids: [c.known[Math.floor(dice(c, 77)() * c.known.length)]], need: 1, at: 0, right: 0, pop: true } } : c;
function mark(c, right) {
  const q = c.quiz;
  if (!q) return { c, passed: null };
  if (q.pop) {
    const n2 = { ...c, quiz: null, popDay: c.day, hours: c.hours + (right ? 150 : 0) };
    return { c: right ? book(n2, "Pop quiz", 25) : n2, passed: null };
  }
  const n = { ...q, at: q.at + 1, right: q.right + +right };
  let next = learn({ ...c, quiz: n }, q.ids[q.at]);
  if (n.at < n.ids.length) return { c: next, passed: null };
  const passed = n.right >= n.need;
  next = { ...next, quiz: null, quizDay: c.day };
  if (passed) {
    next = { ...next, rank: c.rank + 1 };
    const o = next.rank === 1 ? "night" : "boss";
    if (!next.outfits.includes(o)) next = { ...next, outfits: [...next.outfits, o] };
    if (next.rank === 3) next = learn(next, "comp");
    if (!next.active && !next.worked) next = { ...next, calls: board(next) };
  }
  return { c: next, passed };
}
var desks = (c) => c.rank < 1 ? 0 : c.rank < 3 ? 1 : has(c, "desk") ? 2 : 1;
var canHire = (c, id) => !c.crew.includes(id) && id !== "larry" && c.crew.filter((x) => x !== "larry").length < desks(c);
var hire = (c, id) => canHire(c, id) ? { ...c, crew: [...c.crew, id] } : c;
var letGo = (c, id) => id === "larry" ? c : { ...c, crew: c.crew.filter((x) => x !== id) };
var buy = (c, id) => {
  const u = upgrades.find((x) => x.id === id);
  return !u || has(c, id) || c.cash < u.cost || c.rank < u.rank ? c : book({ ...c, upgrades: [...c.upgrades, id] }, u.name, -u.cost);
};
var wear = (c, me) => me.outfit && !c.outfits.includes(me.outfit) ? c : { ...c, me: { ...c.me, ...me } };
var earn = (c, id) => c.outfits.includes(id) ? c : { ...c, outfits: [...c.outfits, id] };
var saw = (c, id) => c.seen.includes(id) ? c : { ...c, seen: [...c.seen, id] };
var send = (c, job) => c.rank >= 3 && c.crew.length && !c.sent && !firstTime(c, job) ? { ...c, sent: job } : c;
function sleep(c) {
  if (c.active) return { c, night: { day: c.day, notes: [], friday: false, cash: 0 } };
  const r = dice(c, 53), notes = [];
  let n = c;
  const before = c.cash;
  if (c.sent) {
    const j = jobOf(c.sent), who = helpers[c.crew[Math.floor(r() * c.crew.length)]], roll = r(), good = roll > 0.22;
    const earn2 = good ? Math.round((j.budget - costs(c, j).total) * 0.55) : -120;
    n = book({ ...n, sent: "" }, who.name + " ran " + j.again, earn2);
    notes.push(good ? who.name + " finished \u201C" + j.again + "\u201D and brought back $" + earn2 + "." : who.name + " wired it backward, then wired it forward. It cost you $120.");
  }
  const friday = c.day % 5 === 0;
  if (friday && c.rank >= 3) {
    const pay = c.crew.reduce((s, id) => s + helpers[id].pay * 2, 0);
    n = book(n, "Shop rent", -450);
    notes.push("Rent is paid. $450.");
    if (pay) {
      n = book(n, "Payroll", -pay);
      notes.push("Payroll went out. $" + pay + ". Everyone smiled at you.");
    }
    if (!n.outfits.includes("aloha")) n = { ...n, outfits: [...n.outfits, "aloha"] };
  }
  if (n.cash < 0) {
    n = { ...n, owed: n.owed - n.cash, cash: 0 };
    notes.push("Jo covered you. She\u2019ll mention it forever.");
  } else if (n.owed > 0 && n.cash > 300) {
    const back = Math.min(n.owed, Math.floor(n.cash * 0.4));
    n = book({ ...n, owed: n.owed - back }, "Paid Jo back", -back);
    notes.push("You paid Jo back $" + back + ".");
  }
  n = { ...n, day: n.day + 1, worked: false, trained: 0, calls: [] };
  n = { ...n, calls: board(n), street: street(n) };
  return { c: n, night: { day: n.day, notes, friday, cash: n.cash - before } };
}
function load(raw) {
  try {
    const s = JSON.parse(raw || "null");
    if (!s || s.v !== 2) return null;
    const f = fresh(1), num = ["seed", "day", "hours", "rank", "cash", "stars", "rated", "count", "trained", "quizDay", "popDay", "owed", "perfect"];
    const c = { ...f, ...s };
    for (const k of num) if (!Number.isFinite(c[k])) c[k] = f[k];
    for (const k of ["known", "reviews", "crew", "upgrades", "outfits", "seen", "calls", "ledger", "street", "helped", "loot"]) if (!Array.isArray(c[k])) c[k] = f[k];
    c.rank = Math.max(0, Math.min(4, Math.floor(c.rank)));
    c.day = Math.max(1, Math.floor(c.day));
    const ok = (x) => !!x && jobs.some((j) => j.id === x.job) && twists.some((t) => t.id === x.twist) && x.at < spots.length;
    c.calls = c.calls.filter(ok);
    c.known = c.known.filter((id) => pages.some((p) => p.id === id));
    c.crew = c.crew.filter((id) => id in helpers);
    if (typeof c.best !== "object" || !c.best) c.best = {};
    if (typeof c.me !== "object" || !c.me) c.me = f.me;
    const a = c.active;
    if (a && ok(a.call) && Array.isArray(a.marks)) {
      const list = jobOf(a.call.job).steps;
      for (let i = 0; i < a.marks.length && i < list.length; i++) if (["tuck", "fish", "attic"].includes(list[i].kind) && a.marks[i]?.kind !== list[i].kind) {
        a.marks = [...a.marks.slice(0, i), { kind: list[i].kind, score: 1, faults: [] }, ...a.marks.slice(i)];
        a.step++;
        if (a.back !== void 0) a.back++;
      }
    }
    if (a && (!ok(a.call) || !Array.isArray(a.found) || !Array.isArray(a.marks) || !Number.isInteger(a.step) || a.step < 0 || a.step > jobOf(a.call.job).steps.length)) c.active = null;
    if (c.quiz && (!Array.isArray(c.quiz.ids) || !c.quiz.ids.every((id) => !!page(id)))) c.quiz = null;
    c.helped = c.helped.filter((id) => !!favorOf(id));
    c.loot = c.loot.filter((id) => !!lootOf(id));
    c.street = c.street.filter((s2) => !!s2 && !!favorOf(s2.id) && Number.isFinite(s2.at));
    if (!c.street.length && c.count) c.street = street(c);
    if (!c.calls.length && !c.active && !c.worked) c.calls = board(c);
    return c;
  } catch {
    return null;
  }
}

export {
  jobs,
  jobOf,
  titleFor,
  twistOf,
  spots,
  pages,
  page,
  answers,
  favors,
  favorOf,
  ranks,
  helpers,
  upgrades,
  fresh,
  has,
  firstTime,
  storyLeft,
  boss,
  where,
  areaOf,
  take,
  drop,
  help,
  met,
  find,
  allFound,
  surveyed,
  costs,
  cap,
  quote,
  permit,
  loaded,
  stepNow,
  spare,
  lend,
  nextLoot,
  streak,
  finish,
  rework,
  tick,
  inspection,
  quality,
  inspected,
  settle,
  train,
  examReady,
  sit,
  popReady,
  popQuiz,
  mark,
  canHire,
  hire,
  letGo,
  buy,
  wear,
  earn,
  saw,
  send,
  sleep,
  load
};
