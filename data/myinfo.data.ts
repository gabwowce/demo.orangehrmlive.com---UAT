export const badPhones = [
  { phone: "0++++101------9+1029+3-", note: "simboliai telefone" },
  { phone: "A", note: "1 simbolis (raidė)" },
  { phone: "9".repeat(255), note: "255 simbolių (riba)" },
  { phone: "9".repeat(256), note: "256 simbolių (už ribos)" },
];

export const badBirthdays = [
  { dob: "2100-12-31", note: "ateities data" },
  { dob: "2025-31-12", note: "neteisingas formatas (mėnuo/diena sukeisti)" },
  { dob: "0001-01-01", note: "kraštinė reikšmė (labai sena data)" },
];
