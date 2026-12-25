// A picture's page on m.jbzd.com.pl, June 2021 to April 2022: measures from the site's own style sheet, comments and votes from the templates in its script. See CREDITS.md.
const JBZD_TITLES = ["Wpisz tytuł", "XD", "Takie życie", "No i elegancko", "Bez komentarza", "Smacznej kawusi", "Polska w pigułce", "Kto pamięta?", "Dzień jak co dzień", "I co teraz", "Prawda czy fałsz", "Znalezione w telefonie", "Taka sytuacja", "Nie wiem jak to skomentować", "Zostawię to tutaj"];
const JBZD_TAGS = ["humor", "meme", "polska", "własne", "pytanie", "screen", "komiks", "news", "dowcipy", "heheszki", "obrazek", "mem", "Witam", "auto", "riposta"]; // the site's own suggestions
const JBZD_NICKS = ["januszex", "pan_kanapka", "mietek69", "Dzidowiec", "kebab_ostry", "Grazynka1", "szwagier_z_wasem", "bezbek", "lodowka997", "Ziemniak", "typowy_seba", "wujek_staszek", "kiero_passata", "piwniczak", "Bober", "ktos_tam", "Zdzichu", "kapeć", "nocna_zmiana", "MarianPazdzioch2"];
const JBZD_SAYS = ["było", "Było", "stare ale dobre", "XD", "xDDD", "Mam taki sam w garażu", "kto nie był ten nie zrozumie", "I tak najlepszy komentarz jest niżej", "Moja żona to widziała i już nie mam żony", "jak byłem mały to mieliśmy taki na podwórku",
  "Panie, kto panu to tak zrobił", "Pokazałem szwagrowi, nie śmieszne", "przecież to jest ustawione", "Za moich czasów to było nie do pomyślenia", "Widzę że autor też z Radomia", "Plus za chęci, minus za resztę", "Zapisane, wyślę mamie", "Internet na dziś zamykam, dobranoc",
  "a potem zdziwienie że paliwo drogie", "Nie rozumiem ale plusuję", "6 zł na giełdzie w Słomczynie i jeszcze by reszty wydał", "chyba ty", "właśnie jem", "I to jest prawdziwa Polska a nie jakieś Zakopane", "Szkoda że bez dźwięku", "Kiedyś to było, teraz to nie ma"];
const JBZD_ANSWERS = ["to sprzedaj", "xD", "chyba twoja stara", "nie", "źródło?", "no i co z tego", "ty lepiej idź spać, jutro do szkoły", "potwierdzam, byłem tą lodówką", "a kto pytał", "dokładnie", "sam jesteś ustawiony", "Radom pozdrawia"];

// "2 godziny temu", as the site's date library says it.
function sinceWords(minutes) {
  const some = (n, few, many) => `${n} ${n % 10 > 1 && n % 10 < 5 && Math.floor(n / 10) % 10 !== 1 ? few : many} temu`;
  if (minutes < 1.5) return "minutę temu";
  if (minutes < 45) return some(Math.round(minutes), "minuty", "minut");
  if (minutes < 90) return "godzinę temu";
  if (minutes < 22 * 60) return some(Math.round(minutes / 60), "godziny", "godzin");
  return minutes < 36 * 60 ? "1 dzień temu" : `${Math.round(minutes / 1440)} dni temu`;
}

function randomJbzd() {
  const age = int(40, 1300), says = sample(JBZD_SAYS, 8), nicks = sample(JBZD_NICKS, 12);
  let last = 0;
  const comments = says.map((text, i) => ({
    text, nick: nicks[i], ago: int(1, age), score: i ? last = Math.max(-9, last - int(0, Math.max(3, last * 0.6))) : last = int(3, 160),
    face: chance(0.5) ? randomAvatar(false) : null, premium: chance(0.08), sub: false,
  }));
  for (const at of [3, 1]) if (chance(0.5)) {
    comments.splice(at, 0, { text: pick(JBZD_ANSWERS), nick: nicks[8 + at], ago: int(1, comments[at - 1].ago), score: int(-3, 25), face: chance(0.5) ? randomAvatar(false) : null, premium: false, sub: true });
  }
  if (chance(0.15)) Object.assign(pick(comments), { nick: "sruba", face: SRUBA });
  return { title: pick(JBZD_TITLES), tags: sample(JBZD_TAGS, int(2, 4)), age, votes: int(90, 2600), more: int(0, 40), id: int(2010000, 2380000), comments, scroll: Math.random() };
}
const jbzdUrl = page => `https://m.jbzd.com.pl/obr/${page.id}/${page.title.toLowerCase().replace(/ł/g, "l").normalize("NFD").replace(/[\u0300-\u036f?]/g, "").replace(/ /g, "-")}`;

// Draws the page between the heights from and to (dp). Returns how far down it is scrolled for the given room, so that votes and comments show.
function jbzdScroll(page, photo, W, room) {
  const high = (W - 10) * photo.naturalHeight / photo.naturalWidth, votes = 250 + high + 50, over = votes + 330 - room;
  return over <= 0 ? 0 : Math.min(over, 250 - 54); // no further than the top of the picture
}

function drawJbzd(ctx, view, photo, from, to, scroll, { k, top, box, pill, write }) {
  const page = view.frame.page, W = OUT_W / k, soft = { font: "Site" }, bold = { font: "Site", weight: 700 };
  const art = (name, x, y, w, h, alpha = 1) => {
    ctx.globalAlpha = alpha;
    ctx.drawImage(images.get(JBZD[name]), x * k, top + y * k, w * k, h * k);
    ctx.globalAlpha = 1;
  };
  const sign = (name, x, base, size, color) => write(JBZD_ICONS[name], x, base, size, color, { font: "SiteIcons" });
  const wide = (text, size, weight = 400) => { ctx.font = `${weight} ${size * k}px Site`; return ctx.measureText(text).width / k; };
  const lines = (text, size, weight, room) => {
    const out = [""];
    for (const word of text.split(" ")) {
      const more = out[out.length - 1] ? `${out[out.length - 1]} ${word}` : word;
      if (wide(more, size, weight) <= room || !out[out.length - 1]) out[out.length - 1] = more;
      else out.push(word);
    }
    return out;
  };
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, top + from * k, OUT_W, (to - from) * k);
  ctx.clip();
  box("#252525", 0, from, W, to - from);
  let y = from - scroll + 81;

  // where on the site
  let x = 5;
  for (const [i, part] of ["Strona główna", "Humor", page.title].entries()) {
    x += write(part, x, y + 15, 14, i < 2 ? "#fff" : "#777", soft);
    if (i < 2) x += 9 + write(">", x + 9, y + 15, 14, "#777", soft) + 9;
  }
  y += 49;
  const total = page.comments.length + page.more, count = String(total), title = lines(page.title, 17, 700, W - 10 - 30 - 60);
  box("#1f1f1f", 5, y, W - 10, 14 + 23 * title.length);
  title.forEach((line, i) => write(line, 20, y + 25 + 23 * i, 17, "#fff", bold));
  const middle = y + 7 + 11.5 * title.length;
  const digits = write(count, W - 20, middle + 4.5, 12, "#fff", { ...soft, align: "right" });
  art("count", W - 20 - digits - 3.1 - 17, middle - 5.5, 17, 14, 0.5);
  y += 18 + 23 * title.length;
  box("#1f1f1f", 5, y, W - 10, 33);
  const since = write(sinceWords(page.age), 26, y + 21, 12, "#777", soft);
  write("Humor", 26 + since + 12, y + 21, 12, "#bd3c3c", soft);
  y += 43;
  x = 7;
  for (const tag of page.tags) {
    const w = wide(`#${tag}`, 11) + 8;
    if (x + w > W - 30) { x = 7; y += 26; }
    pill("#4f4f4f", x, y, w, 23, 2);
    write(`#${tag}`, x + 4, y + 16, 11, "#fff", soft);
    x += w + 2;
  }
  y += 36;
  const high = (W - 10) * photo.naturalHeight / photo.naturalWidth;
  ctx.drawImage(photo, 5 * k, top + y * k, (W - 10) * k, high * k);
  y += high + 5;

  // share, send, vote
  pill("#1877f2", 7, y, 51, 45, 2);
  sign("facebook", 27, y + 33, 30, "rgba(255,255,255,.64)");
  pill("#1877f2", 62, y, 51, 45, 2);
  sign("chatbubble", 75.5, y + 33, 30, "rgba(255,255,255,.64)");
  const red = ctx.createLinearGradient(0, top + y * k, 0, top + (y + 45) * k);
  for (const [at, color] of [[0, "#c03e3e"], [0.5, "#b23333"], [1, "#ac2f2f"]]) red.addColorStop(at, color);
  pill(red, 121, y, W - 128, 45, 2);
  write(`+${page.votes}`, 121 + (W - 128) / 2, y + 30, 22, "#fff", { weight: 700, align: "center" });
  y += 83;

  // the comments
  box("#1f1f1f", 5, y, W - 10, 60);
  art("talk", 17, y + 25, 17, 14);
  write(`${total} komentarzy`, 44, y + 35.5, 14, "#fff", soft);
  const newest = write("najnowsze", W - 17, y + 35.5, 14, "#fff", { ...soft, align: "right" });
  write("najlepsze", W - 17 - newest - 24, y + 35.5, 14, "#c03e3e", { ...soft, align: "right" });
  y += 65;
  box("#1f1f1f", 5, y, W - 10, to - y);
  y += 10;
  page.comments.forEach((said, i) => {
    if (y > to) return;
    const left = said.sub ? 63 : 12, start = left + 55, pad = said.sub ? 10 : 5, right = said.sub ? W - 17 : W - 12;
    const words = lines(said.text, 13, 400, (said.sub ? W - 7 : W - 12) - start), t = y + pad;
    if (said.sub) box("#777", 47, y, 1, 46 + 2 * pad + 18 * words.length);
    const face = said.face && images.get(said.face);
    if (face) ctx.drawImage(face, left * k, top + t * k, 40 * k, 40 * k);
    else art("person", left, t, 40, 40);
    const star = said.premium ? sign("star", start, t + 14.5, 14, "#f0cc00") + 4 : 0;
    write(said.nick, start + star, t + 15, 14, "#fff", bold);
    write(sinceWords(said.ago), start, t + 32, 12, "#bd3c3c", soft);
    const score = String(said.score), room = wide(score, 14);
    pill("#313131", right - 34, t, 34, 22, 3);
    write("-", right - 34 + 11, t + 20.5, 36, "#fff", bold);
    write(score, right - 39, t + 15, 14, "#fff", { ...soft, align: "right" });
    pill("#313131", right - 44 - room - 35, t, 35, 22, 3);
    write("+", right - 44 - room - 35 + 11, t + 19, 23, "#fff", bold);
    words.forEach((line, n) => write(line, start, t + 55 + 18 * n, 13, "#fff", soft));
    y += 46 + 2 * pad + 18 * words.length + (said.sub ? page.comments[i + 1]?.sub ? 0 : 30 : 10);
  });

  // the site's bar stays at the top
  box("#181818", 0, from, W, 45);
  box("#252525", 0, from + 45, W, 1);
  art("logo", 19, from + 5.5, 44, 35);
  for (const line of [16, 22, 28]) box("#fff", W - 56, from + line, 30, 2);
  ctx.restore();
}
