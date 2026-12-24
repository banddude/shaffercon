// app/games/day-shift/company/scenes.ts
var intro = [
  ["jo", "You\u2019re the new apprentice. You\u2019re early. I like that. Don\u2019t make it weird.", "wave", "happy"],
  ["jo", "I\u2019m Jo. I run this shop. Three rules.", "talk", "talk"],
  ["jo", "One. We test before we touch.", "point", "talk"],
  ["jo", "Two. We test again.", "point", "smug"],
  ["jo", "Three. The sandwich in that fridge is mine.", "arms", "grit"],
  ["jo", "You need 8,000 hours to sit for the state exam. You have zero. Let\u2019s fix that.", "thumbs", "happy"]
];
var larry = {
  larry1: [["larry", "Heyyy, Jo! New kid? Kid, whatever she\u2019s paying you, I\u2019ll pay you half.", "wave", "happy"], ["jo", "Larry. Why is there pink tape on my wall?", "arms", "grit"], ["larry", "That\u2019s not tape. That\u2019s a LIFESTYLE.", "shrug", "smug"], ["larry", "Lightning Larry! Half price, full power! No permit, no problem!", "cheer", "happy"], ["jo", "It\u2019s a big problem. That\u2019s the whole problem.", "facepalm", "sad"]],
  larry2: [["larry", "You again! I quoted that job at forty bucks and a burrito.", "arms", "grit"], ["larry", "Do you know what a permit costs? I don\u2019t. I\u2019ve never asked.", "shrug", "smug"]],
  larry3: [["larry", "Say, kid. Totally hypothetical. If a wall is warm, is that... cozy?", "think", "sad"], ["larry", "Asking for a friend. The friend is my house.", "facepalm", "sad"]],
  larry4: [["larry", "I threw out all the tape. Every roll. The dog cried. The dog is fine now, by the way.", "talk", "happy"], ["jo", "You start Monday. You sweep. You read the code book. You touch nothing pink.", "arms", "smug"], ["larry", "Best day of my life, boss.", "cheer", "happy"]]
};
var promo = {
  1: [["jo", "You passed. Journey electrician. The state says so, and so do I.", "cheer", "happy"], ["jo", "The hat\u2019s blue now. You look taller.", "thumbs", "smug"], ["jo", "You can bring a helper from here on. Check your phone. Choose carefully. One of them is Bix.", "talk", "happy"]],
  2: [["jo", "I\u2019m making you foreman.", "arms", "happy"], ["jo", "That means you talk to the customer, you write the estimate and you pull the permit.", "point", "talk"], ["jo", "Price it too low and we work for free. Price it too high and they call Larry. Nobody deserves that.", "shrug", "smug"]],
  3: [["jo", "C-10. Your own license. Your name on the wall.", "cheer", "happy"], ["jo", "I\u2019m going to say something nice, so nobody look at me.", "facepalm", "sad"], ["jo", "You\u2019re the best electrician who ever walked in here early. The shop\u2019s yours. The rent\u2019s due every fifth day.", "talk", "happy"], ["jo", "I\u2019m staying, though. Somebody has to guard the sandwich.", "arms", "smug"]],
  4: [["jo", "I looked out the window tonight. You know what I saw?", "think", "calm"], ["jo", "Lights. The whole way to the ocean. And I know which ones are yours.", "point", "happy"], ["jo", "Los Angeles thanks you. I thank you. ...You can have half the sandwich.", "thumbs", "happy"]]
};
var pell = {
  hello: ["Inspector Pell. I brought my own level.", "Nobody talk to me while I\u2019m looking at a box.", "I have a flashlight. I also have a second, smaller flashlight.", "I\u2019ve failed my own mother\u2019s porch light. Let\u2019s begin.", "Good afternoon. I can smell loose connections."],
  perfect: ["It\u2019s... perfect. I need a minute. There\u2019s something in my eye. It\u2019s joy.", "I\u2019d like to be buried next to this panel.", "I haven\u2019t seen work this clean since 1997. I married her.", "Signed. I\u2019m also framing a copy."],
  pass: ["Passed. I almost smiled. You didn\u2019t see it.", "That\u2019ll do. That\u2019ll do nicely.", "Approved. I\u2019m going to sit in my truck and feel hopeful."],
  fix: ["I\u2019m writing this down. In pen.", "We\u2019re going to fix that together. By \u201Cwe,\u201D I mean you.", "I\u2019ve seen worse. I\u2019ve seen Larry."]
};
var jo = {
  ready: ["Good eye. I pulled the permit already. Go get your materials from the van.", "That\u2019s all of it. Permit\u2019s on the wall. Let\u2019s work.", "You found what I found. I found it faster. Go load up."],
  trip: ["It tripped. Good. That\u2019s its whole job. Go find what you crossed.", "That sound you heard? That was the breaker saving somebody. Find the bad wire.", "Nobody\u2019s hurt. That\u2019s a win. Now fix it."],
  missing: ["Keep looking. There\u2019s more in here that wants to hurt somebody.", "Something else is off. Trust your nose."],
  night: ["Go home. Drink water. Dream about conduit.", "Good day. Tomorrow, another one just like it, but different.", "Lock up. Not like that. With the key."]
};
var barks = {
  skate: ["Nice kickflip, electrician!", "Is that company time?", "My guy is GRINDING.", "Do a manual!", "That\u2019s not up to code!", "My landlord should see this."],
  bail: ["Ooooh.", "You okay?", "I felt that.", "That\u2019s workers\u2019 comp.", "The curb wins again."],
  run: ["Where\u2019s the fire?", "Slow down, sparky!", "Somebody\u2019s late.", "Go get \u2019em!"],
  hello: ["Hey! You fixed my cousin\u2019s lights!", "Morning!", "Nice hat.", "Do you do ceiling fans?", "Is it going to rain? It\u2019s never going to rain.", "I love your van.", "My outlet buzzes. Is that bad?", "Can you look at my toaster?"],
  van: ["HEY! I\u2019m walking here!", "Nice driving, Shaffer!", "Blinker! BLINKER!", "There\u2019s a phone number on that van!", "I felt the WIND of it!", "You missed. Do you feel good about that?"],
  jam: ["MOVE IT, SPARKY!", "Is this a parking lot?", "I have a dentist appointment!", "Honk honk. That\u2019s car for please.", "You in the hard hat! Any day now!", "Some of us have JOBS."],
  dent: ["MY BUMPER!", "I\u2019m calling the number on that van!", "That is SO going in the review.", "Did you even LOOK?", "My car! It\u2019s a rental!", "You drive like you\u2019re paid by the hour!"],
  red: ["That was RED!", "Red means stop, Shaffer!", "There\u2019s a camera on that light!", "I saw that. The whole block saw that."],
  honk: ["I HEARD you!", "It\u2019s a sidewalk. I live here.", "Honk if you love permits!", "Do it again. DO IT AGAIN.", "My baby was asleep. My baby is a parrot."],
  mess: ["That was a perfectly good trash can.", "I JUST set those up!", "My flamingo! HAROLD!", "The city is going to hear about this.", "Do you feel better now?", "That box had my name on it. Literally.", "Who\u2019s going to pick that up? You? No?"],
  combo: ["WHAT.", "That was SICK!", "Somebody film this!", "Free taco if you do it again!"]
};
var phoneTips = ["Test before you touch.", "Black to brass. White to silver. Green to green.", "The breaker protects the wire. You protect the people.", "Six inches of free wire. Always.", "If it\u2019s warm, it\u2019s wrong.", "Label it so a stranger can read it.", "Measure twice. Then ask Tala."];
var hello = ["Thank goodness. Come in, come in.", "You\u2019re the electrician? You look like you\u2019ve seen a breaker or two.", "I called three people. You\u2019re the only one who called back.", "Shoes off. Kidding. Boots are fine. Mostly.", "My neighbor says you\u2019re the best. My neighbor also talks to birds, but still."];
var bye = ["Look at that! It just works!", "You\u2019re a wizard. A licensed, permitted wizard.", "I\u2019m going to flip this switch forty times today.", "I made you a sandwich. It\u2019s mostly mustard.", "Tell Jo she raised you right.", "It\u2019s so good I want to break it so you can fix it again. I won\u2019t. I want to."];
var agree = ["That sounds expensive. And scary. Please fix it.", "I\u2019m going to nod like I understood that.", "So it\u2019s bad, but you\u2019ve seen worse. You\u2019ve seen worse, right?", "I knew it. I didn\u2019t know it, but I knew it."];
var cost = ["Okay. So what\u2019s this going to cost me?", "Give it to me straight. How much?", "I\u2019ve got a number in my head. What\u2019s the one in yours?"];
var deal = ["Deal. Where do I sign?", "That\u2019s fair. Larry said forty bucks, but I also like my house.", "You explained every line. I almost enjoyed it.", "Cheaper than a new house. Let\u2019s do it."];
var trouble = {
  garage: ["The garage runs on one extension cord. It\u2019s older than I am.", "I plugged in a saw and the whole garage went to sleep."],
  bath: ["The bathroom light flickers and the outlet\u2019s dead.", "The bathroom outlet sparked at me. We\u2019re not speaking."],
  hall: ["My two light switches are fighting.", "The hall light only works if you flip both switches and say something nice."],
  dryer: ["New dryer. Big plug. No outlet.", "I\u2019ve been drying my socks in the oven. Don\u2019t write that down."],
  kitchen: ["The breaker trips every time I cook two things.", "I can have toast or coffee. Not both. That\u2019s no way to live."],
  lights: ["The lights hum. I hum back. It\u2019s not healthy.", "One of these tubes blinks. I\u2019ve started blinking with it."],
  ev: ["New car. No charger. I\u2019ve been driving to a parking lot at midnight.", "I\u2019ve got an electric car and a very long orange cord. Help."],
  study: ["They say we\u2019re out of power. I\u2019d like that in numbers.", "Two companies, two different answers. You\u2019re the tiebreaker."],
  panel: ["The panel is warm. The panel shouldn\u2019t be warm, right?", "My panel has a fuse in it. Like a museum."]
};
var people = {
  marisol: { hello: ["You came back! I told all forty neighbors. This one\u2019s for my sister."], bye: ["I\u2019m telling the building again. They\u2019re tired of hearing it."] },
  dev: { hello: ["I watched a tenth video. I touched nothing. I\u2019m growing."], bye: ["I\u2019m not going to explain it to my wife. I\u2019m not. I\u2019m going to."] },
  gigi: { hello: ["Captain Outlet! We\u2019re live! Wave to the chat!"], bye: ["The chat just raised your rates. They think you\u2019re underpaid."] },
  priya: { hello: ["I made you a color-coded list. Red means now. It\u2019s all red."], bye: ["Marking you green. That\u2019s the best color. There\u2019s a key."] },
  walt: { hello: ["I made the good coffee. Sit down. No, stand up. The breaker."], bye: ["Thirty years. First time I\u2019ve heard this place be quiet."] },
  nana: { hello: ["There you are, dear. I baked. Fix it first, then cookies. Then fix it again."], bye: ["Take the cookies. All of them. You\u2019re too thin to be on a ladder."] },
  ray: { hello: ["I\u2019m Ray. I don\u2019t trust toasters, and this week I was right."], bye: ["I still don\u2019t trust the toaster. But I trust you."] },
  celeste: { hello: ["The stars said a stranger in a hard hat would come. I also called."], bye: ["Your aura is extremely grounded."] },
  iris: { hello: ["Shh. The baby just fell asleep. The baby is a parrot."], bye: ["You worked so quietly. The baby didn\u2019t swear once."] },
  kai: { hello: ["Dude. The outlet, like, bit me."], bye: ["Dude. It doesn\u2019t bite anymore. You tamed it."] },
  june: { hello: ["I\u2019m a notary. I notice when things aren\u2019t signed off. This wasn\u2019t."], bye: ["I\u2019d like to notarize this. It moved me."] },
  lou: { hello: ["I used to fix these myself. That\u2019s why you\u2019re here."], bye: ["Don\u2019t tell my wife how fast you did that. I\u2019ve had that ladder out since May."] },
  rosa: { hello: ["My grandson said he could fix it. My grandson is nine."], bye: ["I\u2019ll tell my grandson he can stop crying. And that he\u2019s off the ladder."] }
};
var board = [
  ["jo", "One more thing. Parking in this city is a crime. Mostly by the city.", "facepalm", "sad"],
  ["jo", "So take this. It\u2019s my nephew\u2019s old skateboard. He\u2019s a dentist now.", "thumbs", "smug"],
  ["jo", "If you fall, fall like a professional.", "arms", "grit"]
];
var quiz = {
  ask: ["Pop quiz. The answer\u2019s on the wall. Don\u2019t look at the wall.", "Question of the day. Winner gets twenty-five bucks.", "Quick one. No phone. I can see your phone.", "Think fast. But, you know. Correctly."],
  yes: ["Right. Here\u2019s twenty-five bucks. Don\u2019t spend it on stickers.", "Correct. I taught you that. I\u2019m great.", "Yep. A hundred and fifty hours closer to that license."],
  no: ["Nope. Good confidence, though. It\u2019s page one of tonight\u2019s reading.", "No. Read that page again. It\u2019s a good page.", "Wrong, but nobody got shocked. That\u2019s why we do it here."]
};
var credits = [
  ["garage", "Jo\u2019s garage", "The power strips are in a museum now. The museum is a box under the bench."],
  ["bath", "Marisol\u2019s bathroom", "Steady light. All forty neighbors have come to see it. Some twice."],
  ["hall", "Nana Dot\u2019s hall", "The light does what it\u2019s told. The cookies still go missing."],
  ["dryer", "Dev\u2019s laundry", "Every lost sock has been found. There were eleven."],
  ["kitchen", "Gigi\u2019s kitchen", "The souffl\xE9 stayed up. So did forty thousand people."],
  ["lights", "Nico\u2019s taquer\xEDa", "It\u2019s quiet now. The B flat song is number one in Belgium."],
  ["ev", "Priya\u2019s driveway", "Fully charged. The playlist is four hours long."],
  ["study", "Walt\u2019s building", "$180,000 saved. The coffee is very, very good."],
  ["panel", "Dev\u2019s new house", "Two breads. At once. Whenever he likes."],
  ["larrys", "Larry\u2019s place", "Every wall is cool. The dog forgave him. The mailman\u2019s still deciding."],
  ["", "Inspector Pell", "He smiled. There\u2019s a photo. He denies the photo."]
];
var lent = {
  tala: ["Done. It\u2019s level. I checked twice. Then I checked the level.", "Torqued to the printed number. I also alphabetized your screws.", "Finished. I left you a note about it. And a drawing. And an index."],
  bix: ["Done! The wall is fine. The wall is mostly fine.", "I did it! I didn\u2019t even need the instructions! There were instructions?", "All set, boss. I only broke the thing I was supposed to break."],
  larry: ["Done, boss. No tape. I WANTED to. But no tape.", "I did it the long way. The long way is so LONG.", "Look at that. It\u2019s safe. I made a safe thing."]
};
var parrot = ["Wrong wire!", "Pay the electrician!", "That\u2019s crooked!", "Call Jo!", "Forty bucks! Forty bucks!", "Is it dead? Is it dead?", "Test it twice!", "Larry did it!", "Righty tighty!", "Who\u2019s a good apprentice?"];

export {
  intro,
  larry,
  promo,
  pell,
  jo,
  barks,
  phoneTips,
  hello,
  bye,
  agree,
  cost,
  deal,
  trouble,
  people,
  board,
  quiz,
  credits,
  lent,
  parrot
};
