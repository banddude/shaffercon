// app/games/day-shift/company/loot.ts
var loot = [
  { id: "news", name: "Newspaper, 1962", text: "The headline says a new freeway will finally fix traffic." },
  { id: "taco", name: "Petrified taco", text: "Carbon dating says Tuesday." },
  { id: "letter", name: "Love letter", text: "\u201CDear Harold, please stop touching the lights.\u201D" },
  { id: "cowboy", name: "Tiny cowboy", text: "He\u2019s been on watch for fifty years. At ease, sheriff." },
  { id: "retainer", name: "Retainer", text: "Somebody got in so much trouble." },
  { id: "tape", name: "Another fish tape", text: "The last electrician lost his in here. The circle of life." },
  { id: "card", name: "Larry\u2019s business card", text: "\u201CIf it sparks, it works.\u201D It\u2019s laminated in pink tape." },
  { id: "spoon", name: "Very old spoon", text: "Somebody was trying to dig out." },
  { id: "mix", name: "Mixtape", text: "Side A is \u201CSongs to Wire By.\u201D Side B is just humming, at 60 cycles." },
  { id: "duck", name: "A second duck", text: "They\u2019ve been communicating." },
  { id: "lunch", name: "Lunchbox", text: "Still packed. You don\u2019t open it. You\u2019re brave, not stupid." },
  { id: "penny", name: "Steel penny, 1943", text: "It conducts. You checked." }
];
var lootOf = (id) => loot.find((x) => x.id === id);

export {
  loot,
  lootOf
};
