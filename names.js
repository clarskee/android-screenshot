"use strict";

// Polish first names and surnames from the Faker library (MIT licence, see CREDITS.md), put together at random.
const MEN = [
  "Jakub", "Jan", "Mateusz", "Bartek", "Kacper", "Michał", "Szymon", "Antoni", "Filip", "Piotr", "Maciej", "Aleksander", "Franciszek", "Mikołaj",
  "Adam", "Stanisław", "Wiktor", "Krzysztof", "Wojciech", "Igor", "Maksymilian", "Karol", "Dawid", "Tomasz", "Patryk", "Oskar", "Paweł", "Dominik",
  "Kamil", "Oliwier", "Ignacy", "Marcel", "Hubert", "Adrian", "Łukasz", "Sebastian", "Julian", "Tymon", "Krystian", "Marcin", "Damian", "Miłosz",
  "Leon", "Alan", "Tymoteusz", "Kajetan", "Grzegorz", "Daniel", "Rafał", "Eryk", "Konrad", "Ksawery", "Gabriel", "Nikodem", "Bruno", "Przemysław",
  "Borys", "Artur", "Olaf", "Jerzy", "Marek", "Tadeusz", "Andrzej", "Witold", "Iwo", "Juliusz", "Robert", "Błażej", "Cezary", "Jeremi",
  "Jacek", "Konstanty", "Ryszard", "Stefan", "Aleks", "Gustaw", "Radosław", "Emil", "Norbert", "Fabian", "Jędrzej", "Alex", "Kazimierz", "Arkadiusz",
  "Kornel", "Józef", "Natan", "Cyprian", "Mieszko", "Nataniel", "Maks", "Maurycy", "Olgierd", "Dariusz", "Leonard", "Mariusz", "Albert", "Fryderyk",
  "Ernest", "Tobiasz",
];
const WOMEN = [
  "Kamila", "Ewa", "Blanka", "Olga", "Kalina", "Klara", "Urszula", "Sandra", "Kaja", "Marianna", "Kornelia", "Justyna", "Monika", "Sara",
  "Adrianna", "Aniela", "Agnieszka", "Róża", "Marcelina", "Roksana", "Natasza", "Lidia", "Malwina", "Karina", "Ada", "Marika", "Anastazja", "Sonia",
  "Nela", "Dorota", "Apolonia", "Ida", "Eliza", "Angelika", "Liwia", "Ewelina", "Julita", "Rozalia", "Inga", "Krystyna", "Bianka", "Dagmara",
  "Melania", "Sylwia", "Nicole", "Anita", "Aurelia", "Elżbieta", "Janina", "Julianna", "Tola", "Gaja",
];
// The commonest first.
const SURNAMES = [
  "Kowalski", "Wiśniewski", "Dąbrowski", "Lewandowski", "Wójcik", "Kamiński", "Kowalczyk", "Zieliński", "Szymański", "Woźniak", "Kozłowski", "Jankowski", "Wojciechowski", "Kwiatkowski",
  "Kaczmarek", "Mazur", "Krawczyk", "Piotrowski", "Grabowski", "Nowakowski", "Pawłowski", "Michalski", "Nowicki", "Adamczyk", "Dudek", "Zając", "Wieczorek", "Jabłoński",
  "Król", "Majewski", "Olszewski", "Jaworski", "Wróbel", "Malinowski", "Pawlak", "Witkowski", "Walczak", "Stępień", "Górski", "Rutkowski", "Michalak", "Sikora",
  "Ostrowski", "Baran", "Duda", "Szewczyk", "Tomaszewski", "Pietrzak", "Marciniak", "Wróblewski", "Zalewski", "Jakubowski", "Jasiński", "Zawadzki", "Sadowski", "Bąk",
  "Chmielewski", "Włodarczyk", "Borkowski", "Czarnecki", "Sawicki", "Sokołowski", "Urbański", "Kubiak", "Maciejewski", "Szczepański", "Kucharski", "Wilk", "Kalinowski", "Lis",
  "Mazurek", "Wysocki", "Adamski", "Kaźmierczak", "Wasilewski", "Sobczak", "Czerwiński", "Andrzejewski", "Cieślak", "Głowacki", "Zakrzewski", "Kołodziej", "Sikorski", "Krajewski",
  "Gajewski", "Szymczak", "Szulc", "Baranowski", "Laskowski", "Brzeziński", "Makowski", "Ziółkowski", "Przybylski", "Domański", "Nowacki", "Borowski", "Błaszczyk", "Chojnacki",
  "Ciesielski", "Mróz", "Szczepaniak", "Wesołowski", "Górecki", "Krupa", "Kaczmarczyk", "Leszczyński", "Lipiński", "Kowalewski", "Urbaniak", "Kozak", "Kania", "Mikołajczyk",
  "Czajkowski", "Mucha", "Tomczak", "Kozioł", "Markowski", "Kowalik", "Nawrocki", "Brzozowski", "Janik", "Musiał", "Wawrzyniak", "Markiewicz", "Orłowski", "Tomczyk",
  "Jarosz", "Kołodziejczyk", "Kurek", "Kopeć", "Żak", "Wolski", "Łuczak", "Dziedzic", "Kot", "Stasiak", "Stankiewicz", "Piątek", "Jóźwiak", "Urban",
  "Dobrowolski", "Pawlik", "Kruk", "Domagała", "Piasecki", "Wierzbicki", "Karpiński", "Jastrzębski", "Polak", "Zięba", "Janicki", "Wójtowicz", "Stefański", "Sosnowski",
  "Bednarek", "Majchrzak", "Bielecki", "Małecki", "Maj", "Sowa", "Milewski", "Gajda", "Klimek", "Olejniczak", "Ratajczak", "Romanowski", "Matuszewski", "Śliwiński",
  "Madej", "Kasprzak", "Wilczyński", "Grzelak", "Socha", "Czajka", "Marek", "Kowal", "Bednarczyk", "Skiba", "Wrona", "Owczarek", "Marcinkowski", "Matusiak",
  "Orzechowski", "Sobolewski", "Kędzierski", "Kurowski", "Rogowski", "Olejnik", "Dębski", "Barański", "Skowroński", "Mazurkiewicz", "Pająk", "Czech", "Janiszewski", "Bednarski",
  "Łukasik", "Chrzanowski", "Bukowski", "Leśniak",
];
// What friends call them.
const SHORT = {
  Jakub: "Kuba", Mateusz: "Mati", Bartosz: "Bartek", Michał: "Michu", Sebastian: "Seba", Krzysztof: "Krzychu", Paweł: "Pablo", Tomasz: "Tomek", Maciej: "Maciek", Dariusz: "Daro", Grzegorz: "Grzesiek", Wojciech: "Wojtek",
  Łukasz: "Łuki", Kamil: "Kamilek", Marcin: "Cinek", Patryk: "Pati", Dawid: "Dejw", Adrian: "Adi", Piotr: "Piotrek", Stanisław: "Staszek", Andrzej: "Jędrek", Szymon: "Szymek", Franciszek: "Franek", Mikołaj: "Miki", Aleksander: "Olek",
  Katarzyna: "Kasia", Małgorzata: "Gosia", Aleksandra: "Ola", Natalia: "Natka", Agnieszka: "Aga", Joanna: "Asia", Anna: "Ania", Magdalena: "Magda", Zuzanna: "Zuza", Wiktoria: "Wika", Karolina: "Karo", Barbara: "Basia", Monika: "Monia",
  Julia: "Julka", Weronika: "Wera", Paulina: "Paula", Patrycja: "Pati", Dominika: "Domi", Justyna: "Justa", Ewa: "Ewka", Maja: "Majka", Kinga: "Kinia", Martyna: "Marti", Gabriela: "Gabi", Urszula: "Ula", Kamila: "Kama",
};
const NICKNAMES = ["Gruby", "Łysy", "Rudy", "Siwy", "Młody", "Misiek", "Kebab", "Bober", "Ziomal", "Wąski", "Długi", "Mały", "Szczupak", "Pyza", "Kapeć", "Ogór", "Baton", "Kluska", "Dzik", "Profesor", "Czarny", "Bolo", "Kaczor", "Diabeł", "Sołtys"];
const FAMILY = [["Mama", "f"], ["Tata", "m"], ["Babcia", "f"], ["Dziadek", "m"], ["Siostra", "f"], ["Brat", "m"], ["Wujek Andrzej", "m"], ["Ciocia Bożena", "f"], ["Wujek Staszek", "m"], ["Ciocia Krysia", "f"]];
// The picture of him never goes with another name.
const SRUBA = "sruba/0", SRUBA_NAMES = ["Daniel Wójcik", "Śruba"];

// { full: "Katarzyna Wiśniewska", first: "Kasia", sex: "f" }
function randomPerson() {
  const sex = chance(0.55) ? "m" : "f", first = pick(sex === "m" ? MEN : WOMEN), short = SHORT[first] || first;
  const last = SURNAMES[Math.floor(Math.random() ** 1.7 * SURNAMES.length)];
  const surname = sex === "f" ? last.replace(/([scdz]k)i$/, "$1a").replace(/([nłtr])y$/, "$1a") : last;
  const full = `${chance(0.45) ? short : first} ${surname}`;
  return SRUBA_NAMES.includes(full) ? randomPerson() : { full, first: short, sex }; // he comes with his picture
}
// Somebody in a group, by the name the others use.
function randomMember() {
  const roll = Math.random(), person = randomPerson();
  if (roll < 0.04) return { name: pick([...SRUBA_NAMES.slice(1), "Daniel"]), sex: "m" };
  if (roll < 0.24) return { name: pick(NICKNAMES), sex: "m" };
  if (roll < 0.32) { const [name, sex] = pick(FAMILY); return { name, sex }; }
  return { name: person.first, sex: person.sex };
}
// Somebody writing to you alone: mostly the full name, as Messenger shows it.
function randomSender() {
  if (chance(0.88)) { const { full, sex } = randomPerson(); return { name: full, sex }; }
  let member;
  do member = randomMember(); while (SRUBA_NAMES.includes(member.name) || member.name === "Daniel"); // he comes with his picture
  return member;
}
// How people are saved in the phone book. An empty name is a private number.
const CONTACTS = [
  "Szef", "Kierownik", "Kierowniczka", "Praca", "Kadry", "Kurier", "Kurier DPD", "Paczkomat gość", "Mechanik", "Mechanik Zbyszek", "Hydraulik", "Elektryk", "Fryzjer", "Barber", "Dentysta", "Przychodnia", "Weterynarz", "Taxi", "Pizzeria", "Kebab", "Kebab pod blokiem",
  "Nie odbierać", "NIE ODBIERAĆ!!!", "Nie odbieraj", "Fotowoltaika", "Garnki", "Spam", "Oszust OLX", "OLX Golf", "OLX pralka", "Sąsiad", "Sąsiadka z dołu", "Administracja", "Gospodarz domu", "Wychowawczyni", "Sekretariat szkoła", "Dziekanat", "Trener", "Bojo rezerwacja", "Siłownia",
  "Kochanie", "Kochanie ❤", "Żona", "Mąż", "Teściowa", "Teściu", "Szwagier", "Szwagierka", "Chrzestny", "Ksiądz", "Dom", "Domofon", "Wulkanizacja", "Laweta 24h", "Pan od węgla", "Drewno kominkowe", "Działka sąsiad",
];
function randomCaller() {
  const roll = Math.random(), { full, first } = randomPerson();
  if (roll < 0.14) return "Mama";
  if (roll < 0.2) return "";
  if (roll < 0.3) return pick(FAMILY)[0];
  if (roll < 0.46) return pick(CONTACTS).replace(" ❤", "");
  if (roll < 0.49) return pick(SRUBA_NAMES);
  if (roll < 0.56) return pick(NICKNAMES);
  if (roll < 0.66) return first;
  if (roll < 0.78) return `${first} ${pick(["praca", "bojo", "CS", "szkoła", "siłka", "wesele", "Tinder", "sąsiad", "blok", "nowy numer", "stary numer", "OLX", "BMW", "Radom", "wakacje", "korki z matmy", "angielski", "z klasy"])}`;
  return full;
}
