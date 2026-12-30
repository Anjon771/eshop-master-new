// All the movement on the page. Everything still works with animations turned off.
{
  const $ = (id) => document.getElementById(id);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = $("hero"), top = document.querySelector(".top"), make = $("make");
  const clamp = (n) => Math.min(1, Math.max(0, n)), part = (p, a, b) => clamp((p - a) / (b - a));

  // Things that rise into view
  const seen = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); seen.unobserve(e.target); } }), { threshold: 0.15 });
  const watch = () => document.querySelectorAll(".rise,.item,.word").forEach((el) => {
    if (el.classList.contains("item")) el.style.setProperty("--n", [...el.parentNode.children].indexOf(el) % 3);
    seen.observe(el);
  });
  document.addEventListener("listed", watch); watch();

  const steps = [...document.querySelectorAll("#steps li")]; let step = -1;
  // Bags slide on to the arms, the arms get heavier, and then everybody sits down
  const TB = [0, 0.14, 0.22, 0.3, 0.4, 0.46, 0.52, 0.58, 0.64, 0.7], FR = [0.92, 0.92, 0.6, 0.6, 0.3, 0.3, 0.76, 0.76, 0.45, 0.45], PX = [110, 500, 196, 420, 300, 356, 150, 456, 250, 350], PY = [444, 444, 442, 444, 446, 442, 352, 350, 346, 350];
  function scene(p) {
    const n = TB.filter((t) => p >= t).length, w = TB.reduce((a, t) => a + part(p, t, t + 0.06), 0), th = (Math.min(1, w / 10) * 58 + 4 + Math.sin(p * 60) * 1.4) * Math.PI / 180, d = part(p, 0.8, 0.93), e = d * d * (3 - 2 * d), H = (s, f) => [300 + s * (42 + Math.cos(th) * 176 * f), 244 + Math.sin(th) * 176 * f];
    $("pr").setAttribute("transform", `translate(0 ${e * 128 + w * 0.8})`); [["aL", -1], ["aR", 1]].forEach(([k, s]) => { const h = H(s, 1); $(k).setAttribute("d", `M${300 + s * 34} 240L${300 + (h[0] - 300) * (1 - e * 0.5)} ${h[1] + e * 60}`); });
    TB.forEach((t, i) => { const a = part(p, t, t + 0.07), h = H(i % 2 ? 1 : -1, FR[i]), y0 = h[1] - (1 - a) * 330, g = Math.min(1, Math.max(0, d * 1.5 - i * 0.05)), q = g * g * (3 - 2 * g); $("b" + i).style.opacity = i === 0 ? 1 : Math.min(1, a * 4); $("b" + i).setAttribute("transform", `translate(${h[0] + (PX[i] - h[0]) * q} ${(i === 0 ? h[1] : y0) + (PY[i] - h[1]) * q}) rotate(${(1 - q) * Math.sin(p * 50 + i) * 5 + q * ((i * 7) % 9 - 4)})`); });
    $("nb").textContent = n === 1 ? "1 bag" : n + " bags"; $("mo").setAttribute("d", p > 0.5 && p < 0.8 ? "M288 192Q300 186 312 192" : "M286 188Q300 198 314 188");
  }
  const AT = [0, 0.24, 0.5, 0.78]; // where each step starts, from 0 to 1
  function play(p) {
    scene(p);
    const n = AT.filter((a) => p >= a).length - 1;
    if (n !== step) { step = n; steps.forEach((s, i) => s.classList.toggle("on", i === n)); make.dataset.step = n; }
  }
  function scrolled() {
    if (!still) hero.style.setProperty("--p", clamp(scrollY / (hero.offsetHeight - innerHeight > 9 ? hero.offsetHeight - innerHeight : innerHeight)).toFixed(3));
    top.classList.toggle("solid", scrollY > hero.offsetHeight - 80);
    const r = make.getBoundingClientRect(); play(clamp(-r.top / (r.height - innerHeight)));
  }
  addEventListener("scroll", scrolled, { passive: true }); addEventListener("resize", scrolled); scrolled();

  // Small things follow the pointer a little
  if (!still) hero.addEventListener("pointermove", (e) => {
    hero.style.setProperty("--mx", (e.clientX / innerWidth - 0.5).toFixed(3));
    hero.style.setProperty("--my", (e.clientY / innerHeight - 0.5).toFixed(3));
  });

  // The product flies to the order
  document.addEventListener("added", ({ detail: img }) => {
    const open = $("open");
    open.classList.remove("bump"); void open.offsetWidth; open.classList.add("bump");
    if (still || !img) return;
    const a = img.getBoundingClientRect(), b = open.getBoundingClientRect(), f = img.cloneNode();
    f.className = "fly"; f.removeAttribute("loading");
    f.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.width}px;height:${a.height}px`;
    document.body.append(f);
    const dx = b.left + b.width / 2 - a.left - a.width / 2, dy = b.top + b.height / 2 - a.top - a.height / 2;
    f.animate([{ transform: "none" }, { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) rotate(180deg) scale(.7)`, offset: 0.5 }, { transform: `translate(${dx}px,${dy}px) rotate(360deg) scale(.1)`, opacity: 0.4 }], { duration: 750, easing: "ease-in-out" }).onfinish = () => f.remove();
  });
}
