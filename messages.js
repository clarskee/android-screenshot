"use strict";

// What people write. A list of three is a message that only makes sense between two dates.
const MESSAGES = [
  // short ones
  "siema", "siemano", "elo", "eloo", "joł", "ej", "eej", "ejjj", "halo", "haloo", "jesteś?", "żyjesz?", "śpisz?", "wstałeś?", "co robisz?", "co tam", "co tam słychać",
  "no i co", "i jak?", "no?", "aha", "okej", "okk", "spoko", "luz", "git", "dobra", "dobra dobra", "nw", "zw", "jj", "nmzc", "dzięki", "dzięks", "sorki", "xD", "xDDD", "XDDDDD",
  "haha", "hahahaha", "ale jaja", "o kurde", "nie no błagam", "masakra", "serio?", "nie wierzę", "żartujesz", "tak", "nie", "może", "???", "!!!", "?", ".", "dawaj", "czekam", "już",
  // going out
  "idziesz na bojo", "idziesz na bojo?", "bojo o 17?", "na bojo?", "weź piłkę", "kto ma piłkę", "brakuje jednego do składu", "stoisz na bramie", "wychodzisz?", "wyjdź na chwilę", "jestem pod blokiem",
  "zejdź na dół", "czekam pod klatką", "pod żabką za 10 min", "idę do żabki chcesz coś?", "idziesz na piwo?", "piwko?", "jedno i do domu", "wbijaj na grilla", "wpadaj", "grill w sobotę?", "jedziemy nad jezioro?",
  "idziemy na ryby?", "siłka dzisiaj?", "robimy klatę", "idziesz na kebsa?", "na ostrym czy łagodnym?", "weź mi z podwójnym mięsem", "jutro o której?", "będę za 5 min", "będę za 5 min (nie będę)", "już wychodzę", "stoję w korku",
  // favours, money, things
  "oddzwoń", "odbierz", "zadzwoń jak będziesz mógł", "czemu nie odpisujesz", "widzę że wyświetliłeś", "pożycz 50 zł", "pożycz stówę do piątku", "kiedy oddasz kasę", "masz pożyczyć dychę?", "podaj numer konta",
  "masz ładowarkę?", "masz pożyczyć pompkę?", "kup chleb jak będziesz wracał", "kup mleko", "kup papier bo nie ma", "masz papier toaletowy?", "wynieś śmieci", "co na obiad?", "są jeszcze pierogi?", "kto zjadł mojego kotleta",
  "gdzie mój telefon", "gdzie dałeś klucze", "masz klucze?", "otwórz drzwi", "zamknąłeś garaż?", "wyłączyłam żelazko?", "daj hasło do wifi", "jakie masz hasło do wifi?", "wyślij to zdjęcie", "wyślij jeszcze raz bo nie doszło",
  "wyślij lokalizację", "skąd to masz", "kto ci to wysłał", "usuń to", "nie pokazuj nikomu", "patrz na to", "zobacz to", "to ty na tym zdjęciu?", "gdzie to było robione?",
  // cars, sport, games, work
  "sprzedajesz jeszcze tego golfa?", "ile dasz za passata", "ile pali?", "pasek czy łańcuch?", "nie odpala mi auto", "masz kable?", "podholujesz mnie?", "stoją z suszarką na krajowej", "misiaczki przy orlenie", "mecz dzisiaj oglądasz?",
  "kto wygrał?", "spalony był", "sędzia kalosz", "ale gol", "wchodź na serwer", "wbijaj na cs", "gramy?", "jeden mecz i śpię", "lagi mam", "nie idę jutro do roboty", "szef się pytał gdzie jesteś", "powiedz szefowi że jestem chory",
  "ide na l4", "o której kończysz?", "masz fajkę?", "masz ognia?", "rzucam palenie", "od jutra dieta", "zjadłem całą pizzę sam",
  // family and the odd ones
  "babcia pyta czy jadłeś", "mama kazała zapytać", "zadzwoń do babci", "wujek znowu śpiewa", "ciocia dodała cię do znajomych", "kto to jest ten typ", "śniło mi się że byłeś koniem", "pies zjadł mi buta", "kot patrzy na mnie dziwnie",
  "gołąb wleciał mi do kuchni", "utknąłem w windzie", "zgubiłem spodnie", "nie pytaj", "nic nie mów mamie", "to nie tak jak myślisz", "mogę wyjaśnić", "chyba coś spaliłem", "ile gotuje się jajko?", "czy ryba śpi?",
  "zatrzasnąłem się w łazience", "wiesz co zrobiłem", "nie uwierzysz", "dobra nieważne", "zapomnij", "pomyliłem czaty", "sory nie do ciebie", "o kurde nie to okno", "miało być do kogoś innego",
  // only in their time
  ["masz nową wersję gg?", "2011-01-01", "2013-01-01"], ["mam nowy opis na gg", "2011-01-01", "2013-01-01"], ["dodaj mnie na nk", "2011-01-01", "2013-01-01"], ["nakarm mojego pou", "2012-10-01", "2015-06-01"],
  ["ile masz w flappy bird?", "2014-01-20", "2014-06-01"], ["robisz ice bucket?", "2014-08-01", "2014-10-15"], ["chodź na pokemony", "2016-07-06", "2017-06-01"], ["przy kościele jest gym", "2016-07-06", "2017-06-01"], ["snorlax w parku!!", "2016-07-06", "2017-06-01"],
  ["masz fidget spinnera?", "2017-04-01", "2017-12-01"], ["despacito", "2017-03-01", "2018-01-01"], ["wbijasz na fortnite?", "2018-01-01", "2020-06-01"], ["solo squad czy duo", "2018-01-01", "2020-06-01"], ["lecisz na tilted?", "2018-01-01", "2019-10-01"],
  ["nie ma papieru w biedrze", "2020-03-05", "2020-05-01"], ["masz drożdże??", "2020-03-15", "2020-05-15"], ["piwko na zoomie?", "2020-03-15", "2021-06-01"], ["zapomniałem maseczki", "2020-04-16", "2022-03-28"], ["las też zamknęli", "2020-04-03", "2020-04-20"],
  ["impostor to ty", "2020-08-15", "2021-06-01"], ["grasz w amonga?", "2020-08-15", "2021-06-01"], ["oglądałeś squid game?", "2021-09-20", "2022-03-01"], ["wordle w 3", "2022-01-05", "2022-08-01"], ["napisz to w chacie gpt", "2023-01-01", "2030-01-01"],
];

const GROUP_ONLY = [
  "kto dzisiaj wbija?", "ile osób będzie?", "kto ma auto?", "zrzutka po 20 zł", "kto nie oddał za sobotę", "kto dodał Mariusza", "kto wyrzucił Mariusza", "gdzie wy jesteście", "ja odpadam", "ja pas", "kto kieruje?", "niech ktoś odpisze",
  "zmieńcie nazwę grupy", "kto zmienił mi ksywę", "nie wysyłajcie tego tutaj", "tu jest moja mama", "wyciszam to", "80 wiadomości o niczym", "kto ma notatki?", "kto idzie na bojo", "kto idzie po flaszkę", "kto nie pije ten kieruje", "ja nie piję (haha)", "ktoś coś?",
  "kto był ostatni w łazience", "przegłosowane", "jestem za", "ale o co chodzi", "ktoś mi streści?", "chłopaki nie teraz",
];

// Dirty ones, and innocent ones that only sound dirty.
const DIRTY_MESSAGES = [
  "już dochodzę, 5 min", "szybciej nie mogę", "wkładaj powoli", "nie wchodzi", "nie zmieści się", "za duży, nie wejdzie", "wyjmij i włóż jeszcze raz", "nie tą dziurą", "trzymaj mocno za trzonek", "ale mokro", "już twardy?", "miękki trochę", "dmuchaj",
  "possij to puści", "nasmaruj to wejdzie", "od tyłu lepiej wchodzi", "daj na chwilę potrzymać", "robimy to na stole?", "boli mnie dupa po wczoraj", "kolana mam całe zdarte", "kto był na górze?", "połknąłem przez przypadek", "rozłóż i czekaj",
  "co masz na sobie?", "nic na sobie nie mam", "myślę o tobie pod prysznicem", "śniłaś mi się... ostro było", "śniłeś mi się dzisiaj", "wczoraj było ostro", "powtórka z wczoraj?", "plecy mam całe podrapane", "łóżko się zepsuło", "sąsiad znowu walił w ścianę",
  "zostawiłaś u mnie majtki", "to nie moje majtki", "kup gumki po drodze", "masz gumki?", "chata wolna, wpadasz?", "przyjedź, będę niegrzeczna", "będę niegrzeczny", "masaż? bez podtekstów", "ale masz dupę w tych spodniach", "fajna dupa", "fajne cycki", "pokaż cycki",
  "napalony jestem", "napalona jestem", "stoi mi", "ale bym cię brał", "weź mnie", "chcę cię teraz", "wyślij coś ładnego", "skasuj to zdjęcie błagam", "to zdjęcie nie było do ciebie", "zapomnij że to widziałeś", "ile cm?", "liczy się technika",
  "zdejmuj gacie", "ruchasz się czy trzeźwiejesz", "mam ochotę na loda", "lubisz na jeźdźca?", "klaps?", "obiecałeś że od tyłu", "bez gumy nie ma opcji", "kajdanki się zacięły", "gdzie jest kluczyk od kajdanek",
  ["netflix i wiesz co", "2016-02-01", "2030-01-01"], ["wyślij nudesa", "2015-06-01", "2030-01-01"], ["nudeska?", "2015-06-01", "2030-01-01"],
];

// The way they really get spelled.
const MISSPELT = [
  "poszłem już", "wziąść ci coś?", "na prawde", "wogóle nie działa", "bende za 5 min", "bende puzniej", "jestes w domó?", "co robisz dziś wieczorę", "moge pszyjsc?", "pszepraszam", "ktura godzina", "o kturej jutro", "idziesz na bojo czy niie", "wlonczyłem i nie działa", "wyłancz to",
  "poszlismy bez ciebie", "nie wiem o co cho", "rzeby nie było", "muj telefon nie działa", "nie umię", "rozumię", "gupi jesteś", "chce mi sie spac", "pojechałeś jusz?", "dziendobry", "dobranoc pchły na noc", "do widzenja", "spowrotem jade", "narazie", "napewno", "niewiem", "niechce mi sie",
  "wpadnij kiedyś na chwile", "ej słuhaj", "chamulce mi piszczą", "kupiłem pomarańcze i cytrynę", "jest żur w lodówcę", "karzdy to wie", "dopiero wruciłem", "gdzie jezdeś", "skąt jesteś", "przyjć po mnie", "weś odpisz", "kurcze zimno dziś hyba snieg spadnie",
];
// Pocket, sleeve, cat.
const PRESSED = ["jjjjjjjj", "kkkkkkkkkkkk", "asdfghj", "ggggggfffff", "hhhhhjhjj", "mmmmmmmm", "ppppppp0", "wwwwwwwwwwwww", "a", "k", "ok k", "siems,,,,", "tj", "ttttt", "vbnm", "lllllllllllllllll", "poiuytr", "0", "xdddddddddddddddddd", "????????????/", "qqqqq"];

const KEYS = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const PLAIN = { ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" };
const withoutTails = text => text.replace(/[ąćęłńóśźż]/g, char => PLAIN[char]);

// Hits a key next to the right one.
function neighbour(char) {
  const row = KEYS.findIndex(keys => keys.includes(char)), at = KEYS[row]?.indexOf(char);
  if (row < 0) return char;
  const near = [KEYS[row][at - 1], KEYS[row][at + 1], KEYS[row - 1]?.[at], KEYS[row + 1]?.[at], KEYS[row + 1]?.[at - 1]].filter(Boolean);
  return pick(near);
}

// Thumbs too big for the keyboard: one to three slips in a message.
function fatFinger(text) {
  let chars = [...withoutTails(text)];
  const slips = 1 + (chars.length > 8 && chance(0.6)) + (chars.length > 16 && chance(0.5));
  for (let n = 0; n < slips; n++) {
    const spots = chars.map((char, i) => /[a-z]/.test(char) ? i : -1).filter(i => i >= 0);
    if (!spots.length) break;
    const i = pick(spots), way = Math.random();
    if (way < 0.55) chars[i] = neighbour(chars[i]);
    else if (way < 0.7 && /[a-z]/.test(chars[i + 1] || "")) [chars[i], chars[i + 1]] = [chars[i + 1], chars[i]];
    else if (way < 0.82) chars.splice(i, 0, chars[i]);
    else if (way < 0.92 && chars.length > 4) chars.splice(i, 1);
    else {
      const gap = chars.indexOf(" ");
      if (gap > 0) chars[gap] = pick(["", "b", "n", "v", ","]); // missed the space bar
      else chars[i] = neighbour(chars[i]);
    }
  }
  return chars.join("");
}

// Several to choose from, because some only fit certain dates.
function randomTalk() {
  const clean = sample([...MESSAGES, ...MESSAGES, ...GROUP_ONLY.map(text => ({ group: text }))], 14), dirty = sample(DIRTY_MESSAGES, 4);
  const way = Math.random(), word = list => list.map(item => {
    const [text, from, to] = Array.isArray(item) ? item : [item.group || item];
    return { text: chance(0.4) ? withoutTails(text) : text, typo: fatFinger(text), group: Boolean(item.group), from, to };
  });
  return {
    clean: word(clean), dirty: word(dirty),
    dirtyRoll: Math.random() * 100,
    typoRoll: Math.random() * 100,
    typo: way < 0.35 ? pick(MISSPELT) : way < 0.45 ? pick(PRESSED) : null, // otherwise the message itself, with slips
  };
}

// Dirty messages never come with a face, a cartoon character or the altar boys.
const DIRTY_WITH = ["car", "motorcycle", "landscape", "club", "blokEkipa", "kapitanBomba"];
function talkText(talk, time, group, avatar, writer) {
  const fits = list => list.find(({ from, to, group: only }) => (group || !only) && (!from || (time >= new Date(from) && time < new Date(to))));
  const dirty = talk.dirtyRoll < settings.dirtyChance && DIRTY_WITH.includes(avatar.split("/")[0])
    && !(group && ["Mama", "Młody"].includes(writer));
  const found = (dirty && fits(talk.dirty)) || fits(talk.clean) || { text: "siema", typo: "siena" };
  if (talk.typoRoll >= settings.typoChance) return found.text;
  return (!dirty && talk.typo) || found.typo;
}
