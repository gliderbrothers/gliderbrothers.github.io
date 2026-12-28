// Where the game file is. Leave empty on GitHub Pages: the link is worked out from the address.
// To use another host, put the full link here, for example "https://example.com/GliderBrothers.zip".
const DOWNLOAD = "";
const FILE = "GliderBrothers.zip";

const $ = (id) => document.getElementById(id);
const calm = matchMedia("(prefers-reduced-motion: reduce)");

// ---- download link
function downloadLink() {
  if (DOWNLOAD) return DOWNLOAD;
  const host = location.hostname;
  if (!host.endsWith(".github.io")) return "";
  const user = host.split(".")[0];
  const repo = location.pathname.split("/").filter((p) => p && !p.includes("."))[0] || host;
  return `https://github.com/${user}/${repo}/releases/latest/download/${FILE}`;
}
{
  const link = downloadLink();
  if (link) $("get").href = link;
  else $("get").addEventListener("click", (e) => {
    e.preventDefault();
    $("note").textContent = "This is a preview of the site. The download starts working once the site and the game are online.";
    $("note").hidden = false;
  });
}

// ---- film behind the title
{
  const film = $("sky"), btn = $("still");
  const show = () => {
    btn.textContent = film.paused ? "Play video" : "Pause video";
    btn.setAttribute("aria-pressed", String(film.paused));
  };
  film.addEventListener("play", show);
  film.addEventListener("pause", show);
  btn.addEventListener("click", () => (film.paused ? film.play().catch(show) : film.pause()));
  if (calm.matches) show();
  else film.play().catch(show);
}

// ---- the crash plays while you look at it
{
  const film = $("wreck");
  let mine = false;
  const seen = new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !calm.matches) film.play().then(() => (mine = true)).catch(() => {});
    else if (mine) film.pause();
  }, { threshold: 0.5 });
  seen.observe(film);
}

// ---- season and hour
{
  const HOURS = [5, 6, 7, 8, 10, 13, 15, 16, 17, 18, 19, 20, 21, 23];
  const NAMES = ["spring", "summer", "autumn", "winter"];
  const two = (n) => String(n).padStart(2, "0");
  const file = (s, i) => `img/day/s${s}-${two(HOURS[i])}.jpg`;
  const pics = [$("pic-a"), $("pic-b")];
  const slider = $("hour");
  let top = 0, want = "";
  const season = () => +document.querySelector("input[name=season]:checked").value;

  function warm(s) {
    HOURS.forEach((_, i) => { new Image().src = file(s, i); });
  }
  function draw() {
    const s = season(), i = +slider.value;
    const time = HOURS[i] === 23 ? "23:00" : `${two(HOURS[i])}:18`;
    $("time").textContent = time;
    slider.setAttribute("aria-valuetext", time);
    const src = file(s, i);
    if (src === want) return;
    want = src;
    const next = new Image();
    next.onload = () => {
      if (src !== want) return;
      const under = pics[top], over = pics[1 - top];
      over.src = src;
      over.alt = `The two-seat Heron flying over Lake Orrin in ${NAMES[s]} at ${time}`;
      over.removeAttribute("aria-hidden");
      under.alt = "";
      under.setAttribute("aria-hidden", "true");
      // fade the new picture in over the old one, which stays put underneath
      over.className = "";
      under.className = "under";
      over.offsetWidth;
      over.className = "on";
      top = 1 - top;
    };
    next.src = src;
  }
  slider.addEventListener("input", draw);
  document.querySelectorAll("input[name=season]").forEach((r) => r.addEventListener("change", () => { draw(); warm(season()); }));
  // fetch the other hours only when someone gets near the picture
  const near = new IntersectionObserver(([e]) => {
    if (e.isIntersecting) { near.disconnect(); warm(season()); }
  }, { rootMargin: "200px" });
  near.observe($("view"));
  draw();
}

// ---- pictures
{
  const strip = $("strip");
  const step = (d) => {
    const w = strip.querySelector("figure").getBoundingClientRect().width + 16;
    strip.scrollBy({ left: d * w, behavior: calm.matches ? "auto" : "smooth" });
  };
  $("prev").addEventListener("click", () => step(-1));
  $("next").addEventListener("click", () => step(1));
  strip.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); step(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); step(-1); }
  });
}
