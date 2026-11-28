// UberEx. A parody. Nothing here sends, stores or charges anything.
(() => {
  const $ = (id) => document.getElementById(id);
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Toast
  let toastTimer;
  function toast(msg) {
    const t = $("toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 4200);
  }

  // Tracker: plays once, then stops. Nothing loops while you read.
  const steps = [...document.querySelectorAll("#steps li")];
  const route = $("route");
  const van = $("van");
  const eta = $("eta");
  const replay = $("replay");
  const total = route.getTotalLength();
  const STEP_MS = 1300;

  function place(p) {
    route.style.setProperty("--p", String(1 - p));
    const pt = route.getPointAtLength(total * p);
    van.setAttribute("transform", `translate(${pt.x.toFixed(1)} ${pt.y.toFixed(1)})`);
  }
  function mark(k) {
    steps.forEach((s, i) => { s.className = i < k ? "done" : i === k ? "now" : ""; });
    const left = Math.max(0, steps.length - 1 - k);
    eta.textContent = k >= steps.length - 1 ? "Delivered" : `ETA ${left + 1} min`;
  }
  function finish() {
    place(1);
    steps.forEach((s) => (s.className = "done"));
    eta.textContent = "Delivered";
    replay.hidden = false;
  }
  function play() {
    replay.hidden = true;
    if (reduce) { finish(); return; }
    const dur = STEP_MS * steps.length;
    let start;
    function frame(ts) {
      start ??= ts;
      const p = Math.min(1, (ts - start) / dur);
      const eased = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
      place(eased);
      mark(Math.min(steps.length - 1, Math.floor(p * steps.length)));
      if (p < 1) requestAnimationFrame(frame); else finish();
    }
    place(0); mark(0);
    requestAnimationFrame(frame);
  }
  replay.addEventListener("click", play);
  // Start when the tracker is on screen (below the fold on phones), once.
  place(0); mark(0);
  const trk = document.querySelector(".tracker");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { io.disconnect(); play(); }
    }, { threshold: 0.45 });
    io.observe(trk);
  } else play();

  // Quote builder
  const items = $("items");
  const lines = $("lines");
  const totalEl = $("total");
  $("order").textContent = "EX " + String(Math.floor(1000 + Math.random() * 9000));
  function money(n) { return "$" + n; }
  function calc() {
    const picked = [...items.querySelectorAll("input:checked")];
    lines.replaceChildren();
    if (!picked.length) {
      const li = document.createElement("li");
      li.className = "r-empty";
      li.textContent = "Nothing on the manifest yet. Bold of you.";
      lines.append(li);
    }
    let sub = 0;
    for (const c of picked) {
      const v = Number(c.value); sub += v;
      const li = document.createElement("li");
      const a = document.createElement("span"); a.textContent = c.dataset.name;
      const b = document.createElement("span"); b.textContent = money(v);
      li.append(a, b); lines.append(li);
    }
    const t = 19 + sub + ($("rush").checked ? 15 : 0) + ($("note").checked ? 5 : 0);
    $("count-sr").textContent = `for ${picked.length} item${picked.length === 1 ? "" : "s"}`;
    if (totalEl.textContent !== money(t)) {
      totalEl.textContent = money(t);
      totalEl.classList.remove("bump"); void totalEl.offsetWidth; totalEl.classList.add("bump");
    }
    return picked.length;
  }
  items.addEventListener("change", calc);
  $("rush").addEventListener("change", calc);
  $("note").addEventListener("change", calc);

  const BOOKED = [
    "Handoff booked. Not really. UberEx is a parody, nothing was booked or charged. They still have the pan.",
    "Order received by nobody. This is a parody, so no charge and no driver. Text a friend with a truck.",
    "Confirmed, in the sense that nothing happened. Parody site. Zero trips booked, zero dollars charged."
  ];
  let b = 0;
  $("book").addEventListener("click", () => {
    if (!calc()) { toast("Pick at least one item. Even just the phone charger."); return; }
    toast(BOOKED[b++ % BOOKED.length]);
  });
  document.querySelectorAll("[data-plan]").forEach((btn) =>
    btn.addEventListener("click", () => toast(`${btn.dataset.plan}. Great choice. Nothing was charged, this is a parody.`))
  );
})();
