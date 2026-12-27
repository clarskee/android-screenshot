"use strict";

// The profile picture of whoever writes: one of the pictures here, or a photo cropped by hand.
const FACE_GROUPS = [["Śruba", "sruba"], ["People", "person"], ["Blok Ekipa", "blokEkipa"], ["Kapitan Bomba", "kapitanBomba"], ["Anime", "anime"], ["Cartoons", "disney"], ["Clubs", "club"], ["Footballers", "footballer"],
  ["Historical", "historical"], ["Cars", "car"], ["Motorcycles", "motorcycle"], ["Landscapes", "landscape"], ["Phone", "phoneCall"]];
const FACE_FRAMES = ["messenger", "instagram", "story", "twitter", "youtube"]; // apps that show one; Twitter only did in its old photo view
const OWN_SIZE = 336;
const ownFaces = []; // { id, src, crop }, kept until the page closes, and saved people as { id, src, name }
let cropping = null; // { photo, x, y, zoom }: the middle of the circle in the photo, and how far in

const faceSource = id => id.startsWith("own/") ? ownFaces.find(face => face.id === id).src : AVATARS[id.split("/")[0]][id.split("/")[1]];
const shownFace = view => view.chat?.avatar || view.banner?.avatar || (FACE_FRAMES.includes(view.frame?.id) && !(view.frame.id === "twitter" && view.time >= new Date("2014-01-01")) ? view.frame.avatar : null);

// The row in Edit.
function showFace() {
  const id = shownFace(viewing.view);
  allow("editFace", Boolean(id), "Needs a message or pop-up first");
  $("faceNow").hidden = !id;
  if (id && $("faceNow").dataset.id !== id) {
    $("faceNow").src = faceSource(id);
    $("faceNow").dataset.id = id;
  }
}

// One choice for the whole chat: a later one replaces it on the chat's other screenshots too.
const inThisChat = shot => shot === viewing || Boolean((viewing.view.chat || viewing.view.banner) && (shot.view.chat || shot.view.banner) && shot.view.from === viewing.view.from);
function setPerson(values) {
  const { group } = viewing.view.chat || {}, fields = Object.keys(values);
  for (const shot of phoneOf(viewing).shots.filter(inThisChat)) {
    const manual = { ...manualOf(shot) };
    for (const field of fields) if (shot === viewing || field !== "name" || !group) delete manual[field];
    if (shot === viewing) for (const field of fields) if (values[field]) manual[field] = values[field];
    shot.step = { ...shot.step, manual: Object.keys(manual).length ? manual : undefined };
  }
}
function setFace(avatar, name) {
  remember();
  typing = null;
  setPerson(name || !avatar ? { avatar, name } : { avatar });
  $("faces").close();
  update();
}
function setName(name) {
  if (typing !== "name") remember();
  typing = "name";
  setPerson({ name });
  updateSoon();
}
// Where a name can be read: a bubble alone has none.
const NAME_FRAMES = ["messenger", "whatsapp", "twitter"];
const altarBoys = view => (view.chat || view.banner)?.avatar.startsWith("church/");
const frameName = view => NAME_FRAMES.includes(view.frame?.id) && !(view.frame.id === "twitter" && view.time >= new Date("2014-01-01"));
const showsName = view => !altarBoys(view) && Boolean(view.banner || (view.chat ? view.chat.group : frameName(view)));
const shownName = view => view.banner ? view.writer || view.banner.name : view.chat?.group ? view.writer : view.frame.friend;

function showFaces() {
  const now = shownFace(viewing.view), own = ownFaces.filter(face => !face.name).map(({ id }) => id);
  $("facePick").hidden = false;
  $("faceCrop").hidden = $("facesBack").hidden = true;
  $("facesTitle").textContent = "Profile picture";
  $("faceError").textContent = "";
  $("faceAgain").hidden = !ownFaces.find(({ id }) => id === now)?.crop;
  $("saveName").value = showsName(viewing.view) ? shownName(viewing.view) : manualOf(viewing).name || "";
  $("faceRandom").hidden = !phoneOf(viewing).shots.some(shot => (manualOf(shot).avatar || manualOf(shot).name) && inThisChat(shot));
  const saved = ownFaces.filter(face => face.name);
  $("faceList").replaceChildren(...saved.length ? [element("h3", "", "Saved people"), element("ul", "", ...saved.map(savedPerson))] : [], ...[["Your photos", own], ...FACE_GROUPS.map(([name, key]) => [name, AVATAR_IDS[key]])].filter(([, ids]) => ids.length).flatMap(([name, ids]) => [
    element("h3", "", name),
    element("div", "", ...ids.map((id, i) => {
      const button = element("button", ""), img = element("img", "");
      Object.assign(img, { loading: "lazy", decoding: "async", alt: "", src: faceSource(id) });
      button.type = "button";
      button.setAttribute("aria-label", `${name} ${i + 1}`);
      button.setAttribute("aria-pressed", id === now);
      button.onclick = () => setFace(id);
      button.append(img);
      return button;
    })),
  ]));
}

// ---------- people to keep ----------

function savedPerson({ id, src, name }) {
  const use = element("button", "", Object.assign(element("img", ""), { alt: "", src }), element("span", "", name)), drop = element("button", "icon");
  use.type = drop.type = "button";
  use.onclick = () => setFace(id, name);
  drop.textContent = "×";
  drop.title = `Forget ${name}`;
  drop.setAttribute("aria-label", drop.title);
  drop.onclick = () => {
    delete ownFaces.find(face => face.id === id).name; // stays under "Your photos" for now
    keepPeople();
    showFaces();
  };
  return element("li", "", use, drop);
}
function keepPeople() {
  try {
    localStorage.setItem("people", JSON.stringify(ownFaces.filter(face => face.name).map(({ name, src }) => ({ name, src }))));
    return true;
  } catch { // full, or off
    return false;
  }
}
try {
  for (const { name, src } of JSON.parse(localStorage.getItem("people")) || []) {
    if (typeof name === "string" && name && /^data:image\//.test(src)) ownFaces.push({ id: `own/${ownFaces.length}`, name, src });
  }
} catch { /* nothing saved */ }
$("saveFace").onsubmit = e => {
  e.preventDefault();
  const name = $("saveName").value.trim(), src = faceSource(shownFace(viewing.view));
  if (!name) return $("saveName").focus();
  const same = ownFaces.find(face => face.name === name), id = `own/${ownFaces.length}`;
  if (same) delete same.name; // a new picture for them
  ownFaces.push({ id, name, src });
  if (keepPeople()) return setFace(id, name);
  delete ownFaces[ownFaces.length - 1].name;
  $("faceError").textContent = "This browser has no room to save people.";
};

// ---------- cropping ----------

const shortSide = ({ photo }) => Math.min(photo.naturalWidth, photo.naturalHeight);
const mostZoom = crop => Math.max(4, shortSide(crop) / 100);
const cropSide = crop => shortSide(crop) / crop.zoom; // in the photo's pixels

function showCrop(crop) {
  cropping = { ...crop };
  $("facePick").hidden = true;
  $("faceCrop").hidden = $("facesBack").hidden = false;
  $("facesTitle").textContent = "Move and zoom";
  $("faceError").textContent = "";
  $("faces").scrollTop = 0;
  moveCrop(0, 0);
}

let opening = 0;
async function cropFace(file) {
  if (!file) return;
  const mine = ++opening;
  try {
    const photo = await openPhoto(file);
    if (mine !== opening || !$("faces").open) return;
    // Faces are mostly above the middle of a tall photo.
    showCrop({ photo, x: photo.naturalWidth / 2, y: photo.naturalHeight * (photo.naturalHeight > photo.naturalWidth ? 0.4 : 0.5), zoom: 1 });
  } catch {
    if (mine !== opening || !$("faces").open) return;
    showFaces();
    $("faceError").textContent = "This file couldn't be opened as a photo.";
  }
}

// Moves the photo by so many of its pixels; the circle never leaves it.
function moveCrop(dx, dy) {
  const { photo } = cropping, half = cropSide(cropping) / 2;
  cropping.x = clamp(cropping.x + dx, half, photo.naturalWidth - half);
  cropping.y = clamp(cropping.y + dy, half, photo.naturalHeight - half);
  $("cropZoom").value = Math.log(cropping.zoom) / Math.log(mostZoom(cropping));
  drawCrop();
}
// Zooms and keeps the point at (px, py) where it is; both go from -0.5 to 0.5 across the frame.
function zoomCrop(zoom, px = 0, py = 0) {
  const before = cropSide(cropping);
  cropping.zoom = clamp(zoom, 1, mostZoom(cropping));
  const change = before - cropSide(cropping);
  moveCrop(px * change, py * change);
}

function drawCrop() {
  const stage = $("cropStage"), size = Math.round(stage.clientWidth * Math.min(3, devicePixelRatio || 1)), side = cropSide(cropping);
  if (!size) return;
  if (stage.width !== size) stage.width = stage.height = size;
  const ctx = stage.getContext("2d");
  ctx.imageSmoothingQuality = "high";
  ctx.fillStyle = "#fff"; // behind see-through pictures
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(cropping.photo, cropping.x - side / 2, cropping.y - side / 2, side, side, 0, 0, size, size);
  ctx.beginPath();
  ctx.rect(0, 0, size, size);
  ctx.arc(size / 2, size / 2, size / 2 - 1, 0, 2 * Math.PI, true);
  ctx.fillStyle = "rgb(0 0 0 / .55)";
  ctx.fill("evenodd");
}

async function useCrop() {
  const crop = { ...cropping }, side = cropSide(crop), [canvas, ctx] = newCanvas(OWN_SIZE, OWN_SIZE);
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, OWN_SIZE, OWN_SIZE);
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(crop.photo, crop.x - side / 2, crop.y - side / 2, side, side, 0, 0, OWN_SIZE, OWN_SIZE);
  const id = `own/${ownFaces.length}`, src = canvas.toDataURL("image/jpeg", 0.92);
  $("cropUse").disabled = true;
  try {
    images.set(id, await loadImage(src));
    ownFaces.push({ id, src, crop });
    if (viewing && $("faces").open) setFace(id);
  } finally {
    $("cropUse").disabled = false;
  }
}

// One finger or the mouse moves, two fingers zoom.
const fingers = new Map();
const middle = () => {
  const [a, b = a] = fingers.values(), box = $("cropStage").getBoundingClientRect();
  return { x: ((a.x + b.x) / 2 - box.left) / box.width - 0.5, y: ((a.y + b.y) / 2 - box.top) / box.height - 0.5, apart: Math.hypot(a.x - b.x, a.y - b.y) };
};
$("cropStage").onpointerdown = e => {
  if (fingers.size > 1 || e.button) return;
  $("cropStage").setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
};
$("cropStage").onpointermove = e => {
  if (!fingers.has(e.pointerId)) return;
  const old = middle();
  fingers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  const now = middle(), side = cropSide(cropping);
  moveCrop((old.x - now.x) * side, (old.y - now.y) * side);
  if (fingers.size === 2 && old.apart > 0) zoomCrop(cropping.zoom * now.apart / old.apart, now.x, now.y);
};
$("cropStage").onpointerup = $("cropStage").onpointercancel = $("cropStage").onlostpointercapture = e => { fingers.delete(e.pointerId); };
$("cropStage").addEventListener("wheel", e => {
  e.preventDefault();
  const box = $("cropStage").getBoundingClientRect();
  zoomCrop(cropping.zoom * Math.exp(-e.deltaY * (e.deltaMode ? 0.05 : 0.002)), (e.clientX - box.left) / box.width - 0.5, (e.clientY - box.top) / box.height - 0.5);
}, { passive: false });
$("cropStage").onkeydown = e => {
  const step = cropSide(cropping) * 0.03, way = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[e.key];
  if (way) moveCrop(...way);
  else if ("+=".includes(e.key)) zoomCrop(cropping.zoom * 1.1);
  else if (e.key === "-") zoomCrop(cropping.zoom / 1.1);
  else return;
  e.preventDefault();
};
$("cropZoom").oninput = e => zoomCrop(mostZoom(cropping) ** Number(e.target.value));
$("cropTurn").onclick = () => {
  const { photo, x, y, zoom } = cropping, [canvas, ctx] = newCanvas(photo.naturalHeight, photo.naturalWidth);
  ctx.translate(photo.naturalHeight, 0);
  ctx.rotate(Math.PI / 2);
  ctx.drawImage(photo, 0, 0);
  cropping = { photo: Object.assign(canvas, { naturalWidth: canvas.width, naturalHeight: canvas.height }), x: photo.naturalHeight - y, y: x, zoom };
  moveCrop(0, 0);
};
$("cropUse").onclick = useCrop;
$("cropOther").onclick = $("faceOwn").onclick = () => $("faceFile").click();
$("faceFile").onchange = e => { cropFace(e.target.files[0]); e.target.value = ""; };
$("faceAgain").onclick = () => showCrop(ownFaces.find(({ id }) => id === shownFace(viewing.view)).crop);
$("faceRandom").onclick = () => setFace(null);
$("facesBack").onclick = showFaces;
$("facesClose").onclick = () => $("faces").close();
$("faces").onclick = e => { if (e.target === $("faces")) $("faces").close(); };
$("faces").onclose = () => { opening++; fingers.clear(); cropping = null; };
$("editFace").onclick = () => { showFaces(); $("faces").showModal(); $("faces").scrollTop = 0; };
addEventListener("resize", () => { if (cropping) drawCrop(); });

// Opens without internet too, once it has been opened here. The first visit isn't seen by offline.js, so it gets the list.
// The places a phone lies on take about 1 MB each: they are kept once they were used, only the tablecloth from the start.
if ("serviceWorker" in navigator && isSecureContext && location.protocol.startsWith("http")) {
  const cameBefore = navigator.serviceWorker.controller; // asked now: offline.js takes this page over as soon as it runs
  navigator.serviceWorker.register("offline.js").then(() => navigator.serviceWorker.ready).then(({ active }) => {
    if (cameBefore) return;
    const files = [...document.querySelectorAll("script[src], link[href], img[src]")].map(node => node.src || node.href).filter(url => url.startsWith(location.origin));
    active.postMessage(["./", ...["cloth", ...Object.keys(HELD_IN).filter(id => !ONLY_PIECES.includes(id))].map(id => `surfaces/${id}.js`), ...Object.keys(HELD_IN).filter(id => !ONLY_PIECES.includes(id)).map(id => `surfaces/${id}-sharp.js`), ...[...SCANS, "hand", ...new Set(Object.values(FRONTS).flatMap(front => front.art ? `front-${front.art.name}` : []))].map(id => `glass/${id}.js`), ...new Set(files)]);
  }).catch(() => {}); // works online only
}
