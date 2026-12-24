// app/games/day-shift/crew/looks.ts
var both = (...n) => n.flatMap((x) => [x + "L", x + "R"]);
var faceParts = ["head", ...both("eye", "iris", "pupil", "glint", "lid", "brow"), "mouth", "teeth", "tongue", "smile"];
var skins = [15910817, 14723192, 13206871, 11037249, 8210989, 5648674];
var hairs = [1840660, 3810585, 7029029, 10839599, 14264654, 9276296, 12075820, 2850749];
var styles = ["crop", "quiff", "curls", "bun", "long", "none"];
var me = () => ({ skin: 2, hair: 1, style: "crop", face: "none", outfit: "work" });
var work = ["shirt", "collar", ...both("sleeve", "cuff", "bare"), "vest", "stripe", "patch", "pants", "kneepads", "belt", "buckle", "pouches", "pouch_trim", "handles", "handles2", ...both("glove", "boot", "sole")];
var lamp = ["hat_hard", "hat_strap", "lamp_case", "lamp_lens"];
var outfits = [
  { id: "work", name: "Hi-vis classic", how: "Yours from day one", parts: work, colors: {}, hat: lamp },
  {
    id: "denim",
    name: "Denim and leather",
    how: "Finish 3 jobs",
    parts: ["shirt", "collar", ...both("sleeve", "cuff", "bare"), "pants", "belt", "buckle", "pouches", "pouch_trim", "handles", "handles2", ...both("glove", "boot", "sole")],
    colors: { shirt: 5205908, pants: 2766151, trim: 14263387, boot: 6109732, glove: 13210448 },
    hat: lamp
  },
  {
    id: "skate",
    name: "Off the clock",
    how: "Finish the river session",
    parts: ["shirt", "hood", ...both("long", "hand", "shoe", "shoesole"), "pants", "watch"],
    colors: { shirt: 2369066, pants: 9405544, boot: 15222575, sole: 16118248, hat: 2850749 },
    hat: ["hat_beanie"],
    skate: true
  },
  { id: "night", name: "Night crew", how: "Reach Journey level", parts: work, colors: { shirt: 2763825, vest: 14282298, pants: 2369067, stripe: 16053994, glove: 3356220, boot: 3354670, belt: 3814706, hat: 15987957 }, hat: lamp },
  {
    id: "aloha",
    name: "Friday shirt",
    how: "Make a Friday payroll",
    parts: ["shirt", "collar", ...both("short", "barearm", "hand", "shoe", "shoesole"), "shorts", "legs", "watch"],
    colors: { shirt: 15691597, trim: 16767392, pants: 14206624, boot: 15986662, sole: 14275268, hat: 15323031 },
    hat: ["hat_sun"]
  },
  {
    id: "boss",
    name: "Contractor",
    how: "Pass the C-10 exam",
    parts: ["shirt", "collar", ...both("sleeve", "cuff", "bare"), "tie", "pants", "belt", "buckle", ...both("hand", "boot", "sole"), "watch"],
    colors: { shirt: 16053490, pants: 2764083, accent: 2850749, boot: 3024418, hat: 16777215 },
    hat: lamp
  },
  {
    id: "pink",
    name: "Half price, full power",
    how: "Peel all 20 pieces of pink tape in the city",
    parts: ["shirt", "collar", ...both("short", "barearm", "hand", "boot", "sole"), "pants", "belt", "buckle", "watch"],
    colors: { shirt: 16743340, trim: 16769914, pants: 15986662, belt: 7031340, metal: 16762414, boot: 8014378, hat: 16743340 },
    hat: lamp
  },
  { id: "block", name: "Block captain", how: "Help all 12 people on the street", parts: work, colors: { shirt: 2850749, vest: 16777215, stripe: 2850749, pants: 2369067, hat: 16777215, glove: 2850749, boot: 3354670, belt: 3814706 }, hat: lamp },
  { id: "legend", name: "Solid gold", how: "Become an LA Legend", parts: work, colors: { shirt: 16774096, vest: 15247644, stripe: 16776166, pants: 3878684, hat: 16762414, glove: 15247644, boot: 12090648, belt: 7031320 }, hat: lamp }
];
var outfitOf = (id) => outfits.find((o) => o.id === id) ?? outfits[0];
var rankHats = [16761372, 2850749, 16119543, 2303531, 16762414];
function dress(m, rank = 0, board = false) {
  const o = outfitOf(m.outfit), hat = board && !o.skate ? ["hat_beanie"] : o.hat ?? [];
  const colors = { ...o.colors, skin: skins[m.skin] ?? skins[2], hair: hairs[m.hair] ?? hairs[1] };
  if (hat.includes("hat_hard") && (o.id === "work" || o.id === "denim")) colors.hat = rankHats[rank] ?? rankHats[0];
  if (board && !o.skate) colors.hat = 2850749;
  const hair = m.style === "none" ? [] : hat.length && (m.style === "quiff" || m.style === "curls") ? ["hair_crop"] : ["hair_" + m.style];
  return { parts: [...faceParts, ...hair, ...m.face === "none" ? [] : [m.face], ...hat, ...o.parts], colors, crew: !["skate", "aloha", "pink"].includes(o.id) };
}
var base = ["shirt", "collar", ...both("short", "barearm", "hand", "shoe", "shoesole"), "pants"];
var cast = {
  jo: { parts: ["hair_bun", "hat_cap", "shirt", "collar", ...both("sleeve", "cuff", "bare", "hand", "boot", "sole"), "pants", "belt", "buckle", "pouches", "handles"], colors: { skin: 9065779, hair: 2234388, hat: 2850749, shirt: 15921386, pants: 2832720, trim: 2850749 }, height: 0.98 },
  celeste: { parts: ["hair_curls", "specs", ...base, "hood"], colors: { skin: 6962984, hair: 1905939, shirt: 5983386, pants: 2763834, boot: 15777868 }, height: 0.97 },
  ray: { parts: ["hair_quiff", "tash", ...base, "tie"], colors: { skin: 14920574, hair: 2759960, shirt: 12071484, pants: 2500140, accent: 15777868 }, height: 1.02 },
  iris: { parts: ["hair_long", ...base, "apron"], colors: { skin: 14261100, hair: 5911584, shirt: 15986662, trim: 3112810, pants: 4866104 }, height: 0.96 },
  nico: { parts: ["hair_crop", "beard", ...base, "apron"], colors: { skin: 12155468, hair: 1840146, shirt: 15694394, trim: 16249834, pants: 3421756 }, height: 1.03 },
  june: { parts: ["hair_curls", "shades", "belly", "collar", ...both("short", "barearm", "hand", "shoe", "shoesole"), "shorts", "legs", "hat_sun"], colors: { skin: 8210989, hair: 1905939, shirt: 3124893, pants: 15260084, hat: 15784352 }, height: 0.95 },
  milo: { parts: ["hair_long", "hat_beanie", "shirt", "hood", ...both("long", "hand", "shoe", "shoesole"), "pants"], colors: { skin: 15250570, hair: 10119732, hat: 4173436, shirt: 9329584, pants: 3819360 }, height: 0.98 },
  lou: { parts: ["hair_crop", "hat_cap", "beard", "belly", "collar", ...both("short", "barearm", "hand", "shoe", "shoesole"), "pants"], colors: { skin: 14261100, hair: 9276296, hat: 2052e3, shirt: 16185074, trim: 2052e3, pants: 3949136 }, height: 1.02 },
  rosa: { parts: ["hair_bun", ...base, "apron"], colors: { skin: 12155468, hair: 2759446, shirt: 15228284, trim: 16774108, pants: 5917254 }, height: 0.94 },
  kai: { parts: ["hair_quiff", "specs", ...base, "watch"], colors: { skin: 14921863, hair: 1579036, shirt: 2850749, pants: 2763827, boot: 16118248 }, height: 1 },
  sam: { parts: ["hair_crop", "shirt", "collar", ...both("long", "hand", "shoe", "shoesole"), "tie", "pants"], colors: { skin: 5648674, hair: 1314831, shirt: 16053490, pants: 3224636, accent: 2850749, boot: 2892576 }, height: 1.05 },
  larry: { parts: ["hair_quiff", "shades", "tash", "belly", "collar", ...both("short", "barearm", "hand", "boot", "sole"), "pants", "belt", "buckle", "watch"], colors: { skin: 15117184, hair: 14725194, shirt: 16743340, trim: 16769914, pants: 15986662, belt: 7031340, metal: 16762414, boot: 8014378 }, height: 1.04 },
  pell: { parts: ["hair_crop", "specs", "tash", "shirt", "collar", ...both("long", "hand", "shoe", "shoesole"), "tie", "pants", "belt", "hat_hard"], colors: { skin: 15778972, hair: 7828332, hat: 16777215, shirt: 14673642, pants: 6117968, accent: 8004656, boot: 3352863 }, height: 1.07 },
  tala: { parts: ["hair_long", "hat_hard", "shirt", "collar", ...both("sleeve", "cuff", "bare", "glove", "boot", "sole"), "vest", "stripe", "pants", "belt", "buckle", "pouches", "handles"], colors: { skin: 13077082, hair: 1774610, hat: 2850749, shirt: 3817808, pants: 2962496 }, height: 0.95 },
  bix: { parts: ["hair_curls", "hat_hard", "shirt", "collar", ...both("short", "barearm", "glove", "boot", "sole"), "vest", "stripe", "pants", "belt", "buckle", "pouches", "handles2"], colors: { skin: 15251600, hair: 12075820, hat: 16761372, shirt: 4173436, pants: 4869980 }, height: 1.06 },
  marisol: { parts: ["hair_long", ...base.filter((p) => p !== "pants"), "skirt", "legs"], colors: { skin: 13077082, hair: 2759446, shirt: 16107596, pants: 3112858, boot: 15986662 }, height: 0.95 },
  dev: { parts: ["hair_crop", "beard", "specs", ...base, "watch"], colors: { skin: 10117688, hair: 1577487, shirt: 5003890, pants: 13219468 }, height: 1.01 },
  nana: { parts: ["hair_bun", "specs", "shirt", "collar", ...both("long", "hand", "shoe", "shoesole"), "skirt", "legs", "apron"], colors: { skin: 14723192, hair: 14210511, shirt: 12092612, trim: 16249834, pants: 7166598 }, height: 0.88 },
  priya: { parts: ["hair_long", ...base, "watch"], colors: { skin: 11037249, hair: 1577231, shirt: 15228236, pants: 2502719 }, height: 0.97 },
  walt: { parts: ["hair_crop", "hat_cap", "tash", "belly", "collar", ...both("long", "hand", "boot", "sole"), "pants", "belt", "buckle"], colors: { skin: 14920574, hair: 12170669, hat: 8204074, shirt: 6126156, pants: 4866616 }, height: 1 },
  gigi: { parts: ["hair_curls", "shades", ...base.filter((p) => p !== "pants"), "skirt", "legs"], colors: { skin: 8210989, hair: 14725194, shirt: 15986662, pants: 14169690, boot: 14169690 }, height: 1 },
  // The people behind the carts.
  marcus: { parts: ["hair_crop", "beard", ...base, "apron"], colors: { skin: 5648674, hair: 1314831, shirt: 16053490, trim: 7029029, pants: 3421756 }, height: 1.04 },
  theo: { parts: ["hair_long", "shades", "shirt", "hood", ...both("long", "hand", "shoe", "shoesole"), "pants"], colors: { skin: 13206871, hair: 1840660, shirt: 2369066, pants: 3819360, boot: 15222575 }, height: 1.01 },
  lupe: { parts: ["hair_bun", "shirt", "collar", ...both("short", "barearm", "hand", "shoe", "shoesole"), "skirt", "legs", "apron"], colors: { skin: 12155468, hair: 9276296, shirt: 14172987, trim: 16774108, pants: 4869996, boot: 3810585 }, height: 0.89 },
  bea: { parts: ["hair_long", "hat_sun", ...base, "apron"], colors: { skin: 15910817, hair: 12075820, hat: 15784352, shirt: 16107596, trim: 3840603, pants: 5205908 }, height: 0.95 },
  gus: { parts: ["hair_crop", "hat_cap", "tash", "belly", "collar", ...both("short", "barearm", "hand", "boot", "sole"), "shorts", "legs", "belt", "buckle"], colors: { skin: 15910817, hair: 9276296, hat: 3840603, shirt: 9416896, pants: 11902836, boot: 8014378 }, height: 1.03 },
  fitz: { parts: ["hair_quiff", "shades", "beard", "shirt", "collar", ...both("long", "hand", "shoe", "shoesole"), "pants", "watch"], colors: { skin: 14723192, hair: 3810585, shirt: 1776929, pants: 9405544, boot: 15986662 }, height: 1.03 },
  winnie: { parts: ["hair_bun", "specs", ...base, "apron"], colors: { skin: 15910817, hair: 1840660, shirt: 13219046, trim: 8015238, pants: 2502719 }, height: 0.94 },
  otis: { parts: ["hair_crop", "specs", "tash", ...base, "watch"], colors: { skin: 8210989, hair: 14210511, shirt: 15759918, pants: 5917254, boot: 3810585 }, height: 1 },
  harriet: { parts: ["hair_bun", "specs", "shirt", "collar", ...both("long", "hand", "shoe", "shoesole"), "skirt", "legs"], colors: { skin: 14723192, hair: 14210511, shirt: 11125976, pants: 5983386, boot: 2892576 }, height: 0.92 },
  pip: { parts: ["hair_curls", "specs", "shirt", "hood", ...both("long", "hand", "shoe", "shoesole"), "pants"], colors: { skin: 11037249, hair: 1840660, shirt: 16761372, pants: 3425375, boot: 15986662 }, height: 0.93 },
  luna: { parts: ["hair_long", ...base.filter((p) => p !== "pants"), "skirt", "legs", "watch"], colors: { skin: 13206871, hair: 2850749, shirt: 3813212, pants: 16041008, boot: 2369066 }, height: 0.97 },
  zed: { parts: ["hair_crop", "hat_cap", "shades", "shirt", "collar", ...both("short", "barearm", "hand", "shoe", "shoesole"), "shorts", "legs"], colors: { skin: 14723192, hair: 14264654, hat: 2369066, shirt: 10146123, pants: 3421756, boot: 15986662 }, height: 1 }
};
function castLook(id, far = false) {
  const c = cast[id], covered = c.parts.some((p) => p.startsWith("hat_"));
  return { parts: [...faceParts, ...c.parts.map((p) => covered && (p === "hair_curls" || p === "hair_quiff") ? "hair_crop" : p)], colors: c.colors, height: c.height, far, crew: ["jo", "tala", "bix"].includes(id) };
}
function stranger(n) {
  let s = n * 2654435761 >>> 0;
  const r = (k) => {
    s = Math.imul(s, 1664525) + 1013904223 >>> 0;
    return Math.floor(s / 4294967296 * k);
  };
  const tops = [2850749, 15691597, 16107596, 4173436, 16053490, 2369066, 9329584, 15228284, 5205908, 12071484], legs = [3425375, 2500140, 13219468, 5917254, 4869980, 9405544];
  let style = ["crop", "quiff", "curls", "bun", "long"][r(5)];
  const bottom = r(4), long = r(3) === 0, parts = [...faceParts, "hair_" + style, r(5) === 0 ? "belly" : "shirt", "collar", ...long ? both("long", "hand") : both("short", "barearm", "hand"), ...both("shoe", "shoesole")];
  if (bottom === 0) parts.push("skirt", "legs");
  else if (bottom === 1) parts.push("shorts", "legs");
  else parts.push("pants");
  const extra = r(9);
  if ((extra === 3 || extra === 4) && style !== "long" && style !== "curls") {
    parts[parts.indexOf("hair_" + style)] = "hair_crop";
    style = "crop";
  }
  if (extra === 0) parts.push("specs");
  if (extra === 1) parts.push("shades");
  if (extra === 2) parts.push("hood");
  if (extra === 3 && style !== "curls") parts.push("hat_cap");
  if (extra === 4 && style !== "curls") parts.push("hat_sun");
  if (extra === 5 && (style === "crop" || style === "quiff")) parts.push("beard");
  return { parts, far: true, height: 0.92 + r(14) / 100, colors: { skin: skins[r(6)], hair: hairs[r(7)], shirt: tops[r(10)], pants: legs[r(6)], trim: [15986662, 2369066, 15777868][r(3)], boot: [15986662, 2369066, 15222575, 8014378][r(4)], sole: [15986662, 2500652][r(2)], hat: tops[r(10)] } };
}

export {
  skins,
  hairs,
  styles,
  me,
  outfits,
  dress,
  castLook,
  stranger
};
