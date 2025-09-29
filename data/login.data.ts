export const invalidLogins = [
  { u: "", p: "", note: "tušti laukai" },
  { u: "Admin", p: "1", note: "per trumpas slaptažodis (1 simbolis)" },
  { u: "A".repeat(255), p: "B".repeat(255), note: "255 simbolių (riba)" },
  { u: "A".repeat(256), p: "B".repeat(256), note: "256 simbolių (už ribos)" },
  { u: "Admin", p: "' OR 1=1 --", note: "SQL bandymas slaptažodyje" },
  { u: "' OR 1=1 --", p: "x", note: "SQL bandymas username" },
  { u: "Admin!!", p: "wrong", note: "vardas su simboliais" },
];
