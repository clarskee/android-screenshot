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
  // football, games and the rest of life
  "idziesz na bojo po obiedzie?", "bojo o 16 pod szkołą", "bojo dzisiaj czy pada?", "jest sucho na orliku?", "orlik zajęty", "ile nas jest na bojo", "brakuje nam bramkarza", "kto na bramie?", "ja nie stoję na bramie", "stałem na bramie ostatnio", "gramy na małe bramki", "do 10 goli i zmiana", "kto ma piłkę bo moja u sąsiada", "piłka wpadła na dach",
  "piłka mi uciekła pod auto", "napompuj piłkę", "weź znaczniki", "masz korki?", "zapomniałem korków", "gram w halówkach", "przegrani stawiają colę", "5 na 5 jutro?", "mamy 7 osób szukaj kogoś", "wbij na sparing", "znowu tylko samoluby grały", "podaj czasem", "strzeliłem od słupka widziałeś?", "kiwasz się jak neymar i nic",
  "skręciłem kostkę na bojo", "boli mnie noga po wczorajszym", "kto gra na lewej", "oglądasz mecz?", "o której mecz", "gdzie oglądamy mecz?", "kto dzisiaj gra", "polska znowu to samo", "lewy strzelił", "lewy znowu sam", "ale karny z kapelusza", "jaki var", "to był czysty karny", "spalony na 3 metry",
  "co on zrobił", "sędzia do okulisty", "ekstraklasa to nie jest sport", "kupon mi nie wszedł przez jednego gola", "poszedł kupon", "masz pewniaka na dziś?", "widziałeś ten skrót?", "barca czy real", "legia czy lech", "z czego on to strzelił", "bramkarz jak worek ziemniaków", "wbijasz na cs?", "gramy cs?", "jeden cs i spać",
  "dawaj faceita", "wbij na discorda", "wbij na ts", "odpal csa", "brakuje jednego do premki", "mamy 4 potrzebny piąty", "mirage czy inferno?", "tylko nie nuke", "rush b", "rush b nie zatrzymuj się", "eco", "kup mi awp", "dropnij ak", "nie kupuj",
  "kto gra awp", "nie baituj mnie", "flashnąłeś mnie", "on ma 1 hp", "był na jedynce", "smoke na ct", "defuse!!", "zdążyłbyś", "ace zrobiłem", "clutch 1v4 i nikt nie widział", "ten typ ma walla", "zgłoś go", "ma 200 godzin i taki aim", "spadłem na golda",
  "silver na zawsze", "jaka ranga teraz?", "dostałem cooldowna", "toxic team znowu", "rusek na mikrofonie drze się", "mam 300 ping", "router resetuję", "mama kazała zejść z kompa", "jeszcze jedna runda", "nie mogę zapauzować to online", "otworzyłem skrzynkę i znowu nic", "dropnęła mi skrzynka", "wymienisz skina?", "ile za tego noża",
  "sprzedałem skiny i mam na kebsa", "nie graj na trackpadzie", "mysz mi padła", "0 na 14 miałem", "carry cię cały mecz", "wracasz już?", "kiedy będziesz", "gdzie mieszkasz bo zapomniałem", "jaki numer klatki", "kod do domofonu?", "zjadłbym kebsa", "zamawiamy pizzę?", "pół na pół z serem", "ananas na pizzy to zbrodnia",
  "nie mam drobnych", "blik poszedł?", "wyślij blika", "daj kod blik", "zrobię przelew jutro", "ile ci wiszę", "to nie ja jadłem", "mam 3% baterii", "telefon mi pada", "zaraz mi padnie", "nie mam neta", "pożycz neta", "jestem na łonie natury", "śniło mi się że zdałem prawko",
  "oblałem prawko na łuku", "zdałem prawko!!!", "kto mi zarysował auto", "mandat 100 zł", "kanar w tramwaju", "jadę na gapę", "autobus znowu nie przyjechał", "ale leje", "zimno jak nie wiem", "ciepła woda się skończyła", "sąsiad wierci od 7", "sąsiad wierci w niedzielę", "kot zrobił mi na poduszkę", "pies uciekł ale wrócił",
  "mam gila po pas", "chyba jestem chory", "umieram", "boli mnie głowa", "ile piłeś wczoraj?", "nic nie pamiętam z wczoraj", "kto mnie odwiózł do domu", "ale wstyd", "kto to nagrał", "usuń tę relację", "widziałeś jego relację?", "zerwali ze sobą", "oni są razem??", "kto z kim",
  "powiem ci jutro", "nie na czacie", "zadzwoń to ci powiem", "nie mów nikomu", "obiecaj że nikomu nie powiesz", "napisał do mnie znowu", "co mam mu odpisać", "odpisz jej coś", "wyświetliła i nie odpisała", "zostawił mnie na wyświetlonym", "3 kropki od 10 minut", "usunęłaś wiadomość?", "co usunąłeś",
  // only in their time
  ["masz nową wersję gg?", "2011-01-01", "2013-01-01"], ["mam nowy opis na gg", "2011-01-01", "2013-01-01"], ["dodaj mnie na nk", "2011-01-01", "2013-01-01"], ["nakarm mojego pou", "2012-10-01", "2015-06-01"],
  ["ile masz w flappy bird?", "2014-01-20", "2014-06-01"], ["robisz ice bucket?", "2014-08-01", "2014-10-15"], ["chodź na pokemony", "2016-07-06", "2017-06-01"], ["przy kościele jest gym", "2016-07-06", "2017-06-01"], ["snorlax w parku!!", "2016-07-06", "2017-06-01"],
  ["masz fidget spinnera?", "2017-04-01", "2017-12-01"], ["despacito", "2017-03-01", "2018-01-01"], ["wbijasz na fortnite?", "2018-01-01", "2020-06-01"], ["solo squad czy duo", "2018-01-01", "2020-06-01"], ["lecisz na tilted?", "2018-01-01", "2019-10-01"],
  ["nie ma papieru w biedrze", "2020-03-05", "2020-05-01"], ["masz drożdże??", "2020-03-15", "2020-05-15"], ["piwko na zoomie?", "2020-03-15", "2021-06-01"], ["zapomniałem maseczki", "2020-04-16", "2022-03-28"], ["las też zamknęli", "2020-04-03", "2020-04-20"],
  ["impostor to ty", "2020-08-15", "2021-06-01"], ["grasz w amonga?", "2020-08-15", "2021-06-01"], ["oglądałeś squid game?", "2021-09-20", "2022-03-01"], ["wordle w 3", "2022-01-05", "2022-08-01"], ["napisz to w chacie gpt", "2023-01-01", "2030-01-01"],
];

const GROUP_ONLY = [
  "kto dzisiaj wbija?", "ile osób będzie?", "kto ma auto?", "zrzutka po 20 zł", "kto nie oddał za sobotę", "kto dodał Mariusza", "kto wyrzucił Mariusza", "gdzie wy jesteście", "ja odpadam", "ja pas", "kto kieruje?", "niech ktoś odpisze",
  "zmieńcie nazwę grupy", "kto zmienił mi ksywę", "nie wysyłajcie tego tutaj", "tu jest moja mama", "wyciszam to", "80 wiadomości o niczym", "kto idzie na bojo", "kto idzie po flaszkę", "kto nie pije ten kieruje", "ja nie piję (haha)", "ktoś coś?",
  "kto był ostatni w łazience", "przegłosowane", "jestem za", "ale o co chodzi", "ktoś mi streści?", "chłopaki nie teraz",
];

// School. A chat with one of these never turns dirty, and a dirty one never gets these.
const SCHOOL_MESSAGES = [
  "na którą mamy jutro", "na którą mamy jutro?", "na którą jutro", "mamy na 8 czy na 9?", "mamy jutro pierwszą lekcję?", "odwołali pierwszą?", "jest zastępstwo?", "okienko mamy", "kartkówka z matmy jutro", "kartkówka z matmy jutro?", "jutro kartkówka z matmy a ja nic nie umiem", "jest coś zadane?", "co było zadane", "co zadane z polaka",
  "nie mów mi co mamy zadane z historii", "nie mów mi że coś było z historii", "co mamy z historii", "zrobiłeś matmę?", "zrobiłaś matmę?", "daj spisać matmę", "daj odpisać", "wyślij zadanie z matmy", "wyślij notatki z bioli", "masz notatki z gegry?", "sprawdzian z chemii przełożony?", "przełóżmy ten sprawdzian", "kto idzie na poprawkę", "znowu pała z fizy",
  "dostałem 1 z kartkówki", "dostałam 2+ i jestem szczęśliwa", "3 na szynach", "mam zagrożenie z matmy", "ile masz średnią", "nauczyłeś się czegoś?", "nic nie umiem", "ja też nic nie umiem", "zrobimy ściągi?", "masz ściągę?", "pisze z ławki na pewno", "idziemy na wagary?", "nie idę jutro do szkoły", "idziesz jutro do szkoły?",
  "powiedz że jestem chory", "usprawiedliwisz mnie?", "mama podpisała ci uwagę?", "dostałem uwagę za śmianie się", "dzwonili do starych", "wywiadówka w czwartek masakra", "baba od matmy znowu się uwzięła", "ta od polaka to jest jakaś nienormalna", "facet od wuefu znowu dał nam piłkę i poszedł", "baba od chemii znowu krzyczała 45 minut", "historyk nudzi tak że zasnąłem", "pani od anglika nie umie anglika", "wychowawczyni robi aferę o nic", "ona nas nienawidzi",
  "on nawet nie sprawdził tych sprawdzianów", "oddała po 2 miesiącach i same pały", "za co ona mi dała 2", "wstawiła 1 za brak zeszytu", "znowu pytała tylko mnie", "facetka od bioli widziała mnie z telefonem", "zabrała mi telefon na lekcji", "dyrektor stał przy szatni", "kto ma strój na wf", "zapomniałem stroju na wf", "ćwiczysz dziś?", "gdzie mamy lekcje", "która sala", "jestem pod salą",
  "gdzie wy wszyscy jesteście, lekcja jest", "spóźnię się powiedz że w autobusie", "autobus mi uciekł", "idziemy do sklepiku?", "wyjdź do toalety na polaku", "kto ma dyżur", "wycieczka jest w piątek?", "zapłaciłeś za wycieczkę?", "lektura ma 400 stron", "obejrzę film zamiast lektury", "przeczytałeś lalkę?", "o czym był ten potop", "streść mi lekturę w 2 zdaniach", "co było na polskim",
  "kiedy ferie", "ile do wakacji", "jeszcze tylko 143 dni do wakacji", "librus mi nie działa", "zobacz librusa", "wstawiła oceny",
];
const SCHOOL_GROUP = [
  "kto ma zadanie z matmy", "kto był dzisiaj na lekcjach", "kto zrobił matmę wysłać natychmiast", "czy ktoś coś umie na jutro", "robimy zrzutkę na kwiatka dla wychowawczyni", "nikt nie przychodzi na 8 umowa?", "kto wygadał że uciekliśmy", "niech nikt nie przypomina o kartkówce", "kto przypomniał o zadaniu jest skończony", "wszyscy piszemy że nie było zadane", "kto ma notatki?",
];

// Dirty ones, and innocent ones that only sound dirty.
const DIRTY_MESSAGES = [
  "już dochodzę, 5 min", "szybciej nie mogę", "wkładaj powoli", "nie wchodzi", "nie zmieści się", "za duży, nie wejdzie", "wyjmij i włóż jeszcze raz", "nie tą dziurą", "trzymaj mocno za trzonek", "ale mokro", "już twardy?", "miękki trochę", "dmuchaj",
  "possij to puści", "nasmaruj to wejdzie", "od tyłu lepiej wchodzi", "daj na chwilę potrzymać", "robimy to na stole?", "boli mnie dupa po wczoraj", "kolana mam całe zdarte", "kto był na górze?", "połknąłem przez przypadek", "rozłóż i czekaj",
  "co masz na sobie?", "nic na sobie nie mam", "myślę o tobie pod prysznicem", "śniłaś mi się... ostro było", "śniłeś mi się dzisiaj", "wczoraj było ostro", "powtórka z wczoraj?", "plecy mam całe podrapane", "łóżko się zepsuło", "sąsiad znowu walił w ścianę",
  "zostawiłaś u mnie majtki", "to nie moje majtki", "kup gumki po drodze", "masz gumki?", "chata wolna, wpadasz?", "przyjedź, będę niegrzeczna", "będę niegrzeczny", "masaż? bez podtekstów", "ale masz dupę w tych spodniach", "fajna dupa", "fajne cycki", "pokaż cycki",
  "napalony jestem", "napalona jestem", "stoi mi", "ale bym cię brał", "weź mnie", "chcę cię teraz", "wyślij coś ładnego", "skasuj to zdjęcie błagam", "to zdjęcie nie było do ciebie", "zapomnij że to widziałeś", "ile cm?", "liczy się technika",
  "zdejmuj gacie", "ruchasz się czy trzeźwiejesz", "mam ochotę na loda", "lubisz na jeźdźca?", "klaps?", "obiecałeś że od tyłu", "bez gumy nie ma opcji", "kajdanki się zacięły", "gdzie jest kluczyk od kajdanek",
  "zostań na noc", "sama jestem w domu", "sam jestem w domu", "przyjedź, nie mam nic na sobie", "zgadnij w czym leżę", "leżę i myślę o wczoraj", "nie mogę przestać myśleć o wczoraj", "jeszcze czuję cię na sobie", "mam na sobie tylko twoją koszulkę", "kupiłam coś czarnego z koronką", "założyłam te pończochy", "nie zakładaj bielizny", "jaki masz kolor majtek", "zdejmę ci to zębami",
  "chcę twoje usta wszędzie", "całowałbym cię po szyi", "lubię jak mnie trzymasz za włosy", "mów do mnie brzydko", "dzisiaj ty na górze", "dzisiaj ja rządzę", "tym razem wolniej", "tym razem nie kończ tak szybko", "zrób to co ostatnio językiem", "ugryzłaś mnie i mam ślad", "jak wytłumaczę tę malinkę w pracy", "kolana mi się trzęsą do teraz", "nogi mam jak z waty po tobie", "ledwo chodzę",
  "sąsiedzi się skarżyli na hałas", "zatkaj mi usta następnym razem", "na pralce czy pod prysznicem?", "prysznic razem? oszczędzamy wodę", "umyjesz mi plecy? i nie tylko", "wskakuj do łóżka", "łóżko zimne bez ciebie", "rozgrzej mnie", "jestem cała mokra i to nie od deszczu", "twardo mi się myśli o tobie", "ręce mi się same pchają", "szef patrzy a ja czytam twoje świństwa", "nie pisz takich rzeczy jak jestem w pracy", "jestem w pracy i mi stoi przez ciebie",
  "dokończymy to dzisiaj?", "bierz mnie na blacie", "ten stół długo nie wytrzyma", "weź zapasowe gumki", "kupiłem xl i są za duże", "mam nowy olejek do masażu", "zawiąż mi oczy", "mam krawat i pomysł", "byłam niegrzeczna", "zasłużyłem na karę", "dasz mi klapsa?", "ale masz tyłek", "te legginsy powinny być zakazane", "wrzuć na luz i na mnie",
  "chodź sprawdzimy resory w passacie", "tylne siedzenie jest wygodniejsze", "zaparowaliśmy wszystkie szyby", "pomyliłem dziurki w koszuli", "wsadź głębiej tę wtyczkę", "kręć mocniej aż puści", "ściśnij i pociągnij", "już sztywny ten cement?", "lepi się wszystko", "włóż do końca aż kliknie", "za sucho, dolej oleju", "ale wielki, skąd go masz", "nie mieści mi się w ręce", "szerzej bo nie wejdę tym autem",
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

// Who can say it: "poszłam" is a woman, "poszedłem" a man. null: anybody.
const sexOf = text => /(łam|łabym)(?!\p{L})|(?<!\p{L})(napalona|niegrzeczna|sama|szczęśliwa)(?!\p{L})|jestem cała/u.test(text) ? "f"
  : /(łem|łbym)(?!\p{L})|(?<!\p{L})(napalony|niegrzeczny|chory|sam jestem)(?!\p{L})|mi stoi|stoi mi/u.test(text) ? "m" : null;

// Several to choose from, because some only fit certain dates, chats or people.
function randomTalk() {
  const school = [...SCHOOL_MESSAGES.map(text => ({ text, school: true })), ...SCHOOL_GROUP.map(text => ({ text, school: true, group: true }))];
  const clean = sample([...MESSAGES, ...MESSAGES, ...GROUP_ONLY.map(text => ({ text, group: true })), ...school, ...school], 24), dirty = sample(DIRTY_MESSAGES, 8);
  const way = Math.random(), word = list => list.map(item => {
    const [text, from, to] = Array.isArray(item) ? item : [item.text || item];
    return { text: chance(0.4) ? withoutTails(text) : text, typo: fatFinger(text), group: Boolean(item.group), school: Boolean(item.school), sex: sexOf(text), from, to };
  });
  return {
    clean: word(clean), dirty: word(dirty),
    dirtyRoll: Math.random() * 100,
    typoRoll: Math.random() * 100,
    typo: way < 0.35 ? pick(MISSPELT) : way < 0.45 ? pick(PRESSED) : null, // otherwise the message itself, with slips
  };
}

// Dirty messages never come with a face, a cartoon character or the altar boys, and never from the family.
const DIRTY_WITH = ["car", "motorcycle", "landscape", "club", "blokEkipa", "kapitanBomba"], NEVER_DIRTY = [...FAMILY.map(([name]) => name), ...SRUBA_NAMES, "Daniel", "Młody", "Mały"];
// Gives back the words and the mood: "dirty", "school" or null. A chat keeps its mood.
function talkText(talk, time, { group, avatar, mood }, who) {
  const fits = list => list.find(({ from, to, group: only, school, sex }) => (group || !only) && (!school || mood !== "dirty") && (!sex || !who.sex || sex === who.sex)
    && (!from || (time >= new Date(from) && time < new Date(to))));
  const wanted = talk.dirtyRoll < settings.dirtyChance && mood !== "school" && DIRTY_WITH.includes(avatar.split("/")[0]) && !NEVER_DIRTY.includes(who.name);
  const racy = wanted && fits(talk.dirty), found = racy || fits(talk.clean) || { text: "siema", typo: "siena" };
  return {
    text: talk.typoRoll < settings.typoChance ? (!racy && talk.typo) || found.typo : found.text,
    mood: racy ? "dirty" : mood || (found.school ? "school" : null),
  };
}
