// Story beats between jobs. Lines are short because phones are small.
import type {Line} from './jobs';
export const intro:Line[]=[
 ['jo','You’re the new apprentice. You’re early. I like that. Don’t make it weird.','wave','happy'],
 ['jo','I’m Jo. I run this shop. Three rules.','talk','talk'],
 ['jo','One. We test before we touch.','point','talk'],
 ['jo','Two. We test again.','point','smug'],
 ['jo','Three. The sandwich in that fridge is mine.','arms','grit'],
 ['jo','You need 8,000 hours to sit for the state exam. You have zero. Let’s fix that.','thumbs','happy']];
export const larry:Record<string,Line[]>={
 larry1:[['larry','Heyyy, Jo! New kid? Kid, whatever she’s paying you, I’ll pay you half.','wave','happy'],['jo','Larry. Why is there pink tape on my wall?','arms','grit'],['larry','That’s not tape. That’s a LIFESTYLE.','shrug','smug'],['larry','Lightning Larry! Half price, full power! No permit, no problem!','cheer','happy'],['jo','It’s a big problem. That’s the whole problem.','facepalm','sad']],
 larry2:[['larry','You again! I quoted that job at forty bucks and a burrito.','arms','grit'],['larry','Do you know what a permit costs? I don’t. I’ve never asked.','shrug','smug']],
 larry3:[['larry','Say, kid. Totally hypothetical. If a wall is warm, is that... cozy?','think','sad'],['larry','Asking for a friend. The friend is my house.','facepalm','sad']],
 larry4:[['larry','I threw out all the tape. Every roll. The dog cried. The dog is fine now, by the way.','talk','happy'],['jo','You start Monday. You sweep. You read the code book. You touch nothing pink.','arms','smug'],['larry','Best day of my life, boss.','cheer','happy']]};
export const promo:Record<number,Line[]>={
 1:[['jo','You passed. Journey electrician. The state says so, and so do I.','cheer','happy'],['jo','The hat’s blue now. You look taller.','thumbs','smug'],['jo','You can bring a helper from here on. Check your phone. Choose carefully. One of them is Bix.','talk','happy']],
 2:[['jo','I’m making you foreman.','arms','happy'],['jo','That means you talk to the customer, you write the estimate and you pull the permit.','point','talk'],['jo','Price it too low and we work for free. Price it too high and they call Larry. Nobody deserves that.','shrug','smug']],
 3:[['jo','C-10. Your own license. Your name on the wall.','cheer','happy'],['jo','I’m going to say something nice, so nobody look at me.','facepalm','sad'],['jo','You’re the best electrician who ever walked in here early. The shop’s yours. The rent’s due every fifth day.','talk','happy'],['jo','I’m staying, though. Somebody has to guard the sandwich.','arms','smug']],
 4:[['jo','I looked out the window tonight. You know what I saw?','think','calm'],['jo','Lights. The whole way to the ocean. And I know which ones are yours.','point','happy'],['jo','Los Angeles thanks you. I thank you. ...You can have half the sandwich.','thumbs','happy']]};
export const pell={
 hello:['Inspector Pell. I brought my own level.','Nobody talk to me while I’m looking at a box.','I have a flashlight. I also have a second, smaller flashlight.','I’ve failed my own mother’s porch light. Let’s begin.','Good afternoon. I can smell loose connections.'],
 perfect:['It’s... perfect. I need a minute. There’s something in my eye. It’s joy.','I’d like to be buried next to this panel.','I haven’t seen work this clean since 1997. I married her.','Signed. I’m also framing a copy.'],
 pass:['Passed. I almost smiled. You didn’t see it.','That’ll do. That’ll do nicely.','Approved. I’m going to sit in my truck and feel hopeful.'],
 fix:['I’m writing this down. In pen.','We’re going to fix that together. By “we,” I mean you.','I’ve seen worse. I’ve seen Larry.']};
export const jo={
 ready:['Good eye. I pulled the permit already. Go get your materials from the van.','That’s all of it. Permit’s on the wall. Let’s work.','You found what I found. I found it faster. Go load up.'],
 trip:['It tripped. Good. That’s its whole job. Go find what you crossed.','That sound you heard? That was the breaker saving somebody. Find the bad wire.','Nobody’s hurt. That’s a win. Now fix it.'],
 missing:['Keep looking. There’s more in here that wants to hurt somebody.','Something else is off. Trust your nose.'],
 night:['Go home. Drink water. Dream about conduit.','Good day. Tomorrow, another one just like it, but different.','Lock up. Not like that. With the key.']};
/** Things strangers say. Skating, sprinting and near misses set them off. */
export const barks={
 skate:['Nice kickflip, electrician!','Is that company time?','My guy is GRINDING.','Do a manual!','That’s not up to code!','My landlord should see this.'],
 bail:['Ooooh.','You okay?','I felt that.','That’s workers’ comp.','The curb wins again.'],
 run:['Where’s the fire?','Slow down, sparky!','Somebody’s late.','Go get ’em!'],
 hello:['Hey! You fixed my cousin’s lights!','Morning!','Nice hat.','Do you do ceiling fans?','Is it going to rain? It’s never going to rain.','I love your van.','My outlet buzzes. Is that bad?','Can you look at my toaster?'],
 van:['HEY! I’m walking here!','Nice driving, Shaffer!','Blinker! BLINKER!','There’s a phone number on that van!','I felt the WIND of it!','You missed. Do you feel good about that?'],
 jam:['MOVE IT, SPARKY!','Is this a parking lot?','I have a dentist appointment!','Honk honk. That’s car for please.','You in the hard hat! Any day now!','Some of us have JOBS.'],
 dent:['MY BUMPER!','I’m calling the number on that van!','That is SO going in the review.','Did you even LOOK?','My car! It’s a rental!','You drive like you’re paid by the hour!'],
 red:['That was RED!','Red means stop, Shaffer!','There’s a camera on that light!','I saw that. The whole block saw that.'],
 honk:['I HEARD you!','It’s a sidewalk. I live here.','Honk if you love permits!','Do it again. DO IT AGAIN.','My baby was asleep. My baby is a parrot.'],
 mess:['That was a perfectly good trash can.','I JUST set those up!','My flamingo! HAROLD!','The city is going to hear about this.','Do you feel better now?','That box had my name on it. Literally.','Who’s going to pick that up? You? No?'],
 rain:['What IS this?','It’s coming from the SKY!','I just washed my car. Of course.','Do we... go home?','My convertible is open. It’s always been open.','I moved here so this wouldn’t happen.','Is this legal?','Everybody drive slower! No, SLOWER!'],
 spout:['That’s a plumber’s problem!','Free car wash!','We’re in a DROUGHT!','My shoes. My SHOES.','Finally, a water feature!'],
 snow:['He’s inflatable. My feelings aren’t.','It took me an HOUR to blow him up.','He’s fine. He’s full of air. Like my cousin.','That was my best snowman. My only snowman.'],
 season:['Are you here about the lights?','Nine strings. One outlet. What could go wrong?','He’s been on the roof since Thanksgiving.','Happy holidays! It’s 74 degrees.','I never take mine down. That’s called planning.','My inflatable snowman passed out again.','The reindeer lights up and the microwave dies.','We have snow at home. It’s in the freezer.'],
 combo:['WHAT.','That was SICK!','Somebody film this!','Free taco if you do it again!']};
export const phoneTips=['Test before you touch.','Black to brass. White to silver. Green to green.','The breaker protects the wire. You protect the people.','Six inches of free wire. Always.','If it’s warm, it’s wrong.','Label it so a stranger can read it.','Measure twice. Then ask Tala.'];

/** Anybody on a repeat call. */
export const hello=['Thank goodness. Come in, come in.','You’re the electrician? You look like you’ve seen a breaker or two.','I called three people. You’re the only one who called back.','Shoes off. Kidding. Boots are fine. Mostly.','My neighbor says you’re the best. My neighbor also talks to birds, but still.'];
export const bye=['Look at that! It just works!','You’re a wizard. A licensed, permitted wizard.','I’m going to flip this switch forty times today.','I made you a sandwich. It’s mostly mustard.','Tell Jo she raised you right.','It’s so good I want to break it so you can fix it again. I won’t. I want to.'];
export const agree=['That sounds expensive. And scary. Please fix it.','I’m going to nod like I understood that.','So it’s bad, but you’ve seen worse. You’ve seen worse, right?','I knew it. I didn’t know it, but I knew it.'];
export const cost=['Okay. So what’s this going to cost me?','Give it to me straight. How much?','I’ve got a number in my head. What’s the one in yours?'];
export const deal=['Deal. Where do I sign?','That’s fair. Larry said forty bucks, but I also like my house.','You explained every line. I almost enjoyed it.','Cheaper than a new house. Let’s do it.'];
export const trouble:Record<string,string[]>={
 garage:['The garage runs on one extension cord. It’s older than I am.','I plugged in a saw and the whole garage went to sleep.'],
 bath:['The bathroom light flickers and the outlet’s dead.','The bathroom outlet sparked at me. We’re not speaking.'],
 hall:['My two light switches are fighting.','The hall light only works if you flip both switches and say something nice.'],
 dryer:['New dryer. Big plug. No outlet.','I’ve been drying my socks in the oven. Don’t write that down.'],
 kitchen:['The breaker trips every time I cook two things.','I can have toast or coffee. Not both. That’s no way to live.'],
 lights:['The lights hum. I hum back. It’s not healthy.','One of these tubes blinks. I’ve started blinking with it.'],
 ev:['New car. No charger. I’ve been driving to a parking lot at midnight.','I’ve got an electric car and a very long orange cord. Help.'],
 study:['They say we’re out of power. I’d like that in numbers.','Two companies, two different answers. You’re the tiebreaker.'],
 panel:['The panel is warm. The panel shouldn’t be warm, right?','My panel has a fuse in it. Like a museum.']};
/** The regulars have opinions of their own. */
export const people:Record<string,{hello:string[];bye:string[]}>={
 marisol:{hello:['You came back! I told all forty neighbors. This one’s for my sister.'],bye:['I’m telling the building again. They’re tired of hearing it.']},
 dev:{hello:['I watched a tenth video. I touched nothing. I’m growing.'],bye:['I’m not going to explain it to my wife. I’m not. I’m going to.']},
 gigi:{hello:['Captain Outlet! We’re live! Wave to the chat!'],bye:['The chat just raised your rates. They think you’re underpaid.']},
 priya:{hello:['I made you a color-coded list. Red means now. It’s all red.'],bye:['Marking you green. That’s the best color. There’s a key.']},
 walt:{hello:['I made the good coffee. Sit down. No, stand up. The breaker.'],bye:['Thirty years. First time I’ve heard this place be quiet.']},
 nana:{hello:['There you are, dear. I baked. Fix it first, then cookies. Then fix it again.'],bye:['Take the cookies. All of them. You’re too thin to be on a ladder.']},
 ray:{hello:['I’m Ray. I don’t trust toasters, and this week I was right.'],bye:['I still don’t trust the toaster. But I trust you.']},
 celeste:{hello:['The stars said a stranger in a hard hat would come. I also called.'],bye:['Your aura is extremely grounded.']},
 iris:{hello:['Shh. The baby just fell asleep. The baby is a parrot.'],bye:['You worked so quietly. The baby didn’t swear once.']},
 kai:{hello:['Dude. The outlet, like, bit me.'],bye:['Dude. It doesn’t bite anymore. You tamed it.']},
 june:{hello:['I’m a notary. I notice when things aren’t signed off. This wasn’t.'],bye:['I’d like to notarize this. It moved me.']},
 lou:{hello:['I used to fix these myself. That’s why you’re here.'],bye:['Don’t tell my wife how fast you did that. I’ve had that ladder out since May.']},
 rosa:{hello:['My grandson said he could fix it. My grandson is nine.'],bye:['I’ll tell my grandson he can stop crying. And that he’s off the ladder.']}};

/** The end of the first day. Jo hands over a way to get around. */
export const board:Line[]=[
 ['jo','One more thing. Parking in this city is a crime. Mostly by the city.','facepalm','sad'],
 ['jo','So take this. It’s my nephew’s old skateboard. He’s a dentist now.','thumbs','smug'],
 ['jo','If you fall, fall like a professional.','arms','grit']];
export const quiz={
 ask:['Pop quiz. The answer’s on the wall. Don’t look at the wall.','Question of the day. Winner gets twenty-five bucks.','Quick one. No phone. I can see your phone.','Think fast. But, you know. Correctly.'],
 yes:['Right. Here’s twenty-five bucks. Don’t spend it on stickers.','Correct. I taught you that. I’m great.','Yep. A hundred and fifty hours closer to that license.'],
 no:['Nope. Good confidence, though. It’s page one of tonight’s reading.','No. Read that page again. It’s a good page.','Wrong, but nobody got shocked. That’s why we do it here.']};
/** What happened to everybody. Each line lights up an address. */
export const credits:[job:string,who:string,text:string][]=[
 ['garage','Jo’s garage','The power strips are in a museum now. The museum is a box under the bench.'],
 ['bath','Marisol’s bathroom','Steady light. All forty neighbors have come to see it. Some twice.'],
 ['hall','Nana Dot’s hall','The light does what it’s told. The cookies still go missing.'],
 ['dryer','Dev’s laundry','Every lost sock has been found. There were eleven.'],
 ['kitchen','Gigi’s kitchen','The soufflé stayed up. So did forty thousand people.'],
 ['lights','Nico’s taquería','It’s quiet now. The B flat song is number one in Belgium.'],
 ['ev','Priya’s driveway','Fully charged. The playlist is four hours long.'],
 ['study','Walt’s building','$180,000 saved. The coffee is very, very good.'],
 ['panel','Dev’s new house','Two breads. At once. Whenever he likes.'],
 ['larrys','Larry’s place','Every wall is cool. The dog forgave him. The mailman’s still deciding.'],
 ['','Inspector Pell','He smiled. There’s a photo. He denies the photo.']];

/** A helper finishes a step. */
export const lent:Record<string,string[]>={
 tala:['Done. It’s level. I checked twice. Then I checked the level.','Torqued to the printed number. I also alphabetized your screws.','Finished. I left you a note about it. And a drawing. And an index.'],
 bix:['Done! The wall is fine. The wall is mostly fine.','I did it! I didn’t even need the instructions! There were instructions?','All set, boss. I only broke the thing I was supposed to break.'],
 larry:['Done, boss. No tape. I WANTED to. But no tape.','I did it the long way. The long way is so LONG.','Look at that. It’s safe. I made a safe thing.']};

export const parrot=['Wrong wire!','Pay the electrician!','That’s crooked!','Call Jo!','Forty bucks! Forty bucks!','Is it dead? Is it dead?','Test it twice!','Larry did it!','Righty tighty!','Who’s a good apprentice?'];
