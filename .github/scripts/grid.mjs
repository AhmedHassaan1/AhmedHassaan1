// Draws the last year of contributions as an animated 3D skyline, wide and phone versions.
// Two accounts hold copies of the same projects, so each day takes the higher of the two counts, never their sum.
import { readFileSync, writeFileSync } from 'node:fs';
const USERS = ['AhmedHassaan1', 'AhmedHassaan2'], OUT = 'assets/readme', DAY = 864e5, MIN_WEEKS = 40;
const GREENS = ['#1b1b1b', '#0e4429', '#006d32', '#26a641', '#39d353'];

async function load() {
  if (process.env.GRID_DATA) return JSON.parse(readFileSync(process.env.GRID_DATA, 'utf8'));
  const query = `{${USERS.map((u, i) => `u${i}: user(login: "${u}") { contributionsCollection { contributionCalendar { weeks { contributionDays { date contributionCount } } } } }`).join('\n')}}`;
  const r = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { Authorization: `Bearer ${process.env.GITHUB_TOKEN}`, 'User-Agent': 'profile-grid' }, body: JSON.stringify({ query }) });
  const j = await r.json();
  if (!r.ok || j.errors) throw new Error(JSON.stringify(j.errors ?? j));
  const best = new Map();
  for (const u of Object.values(j.data)) for (const w of u.contributionsCollection.contributionCalendar.weeks) for (const d of w.contributionDays) best.set(d.date, Math.max(best.get(d.date) ?? 0, d.contributionCount));
  return [...best].map(([date, count]) => ({ date, count })).sort((a, b) => a.date.localeCompare(b.date));
}

const shade = (hex, m) => `rgb(${[1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * m)).join()})`;

function cells(days) {
  const active = days.map((d) => d.count).filter(Boolean).sort((a, b) => a - b);
  if (!active.length) throw new Error('no contributions returned');
  const top = active.at(-1), high = active[Math.floor(.95 * (active.length - 1))], quiet = active.length < 60;
  const first = Date.parse(days[0].date), start = first - new Date(first).getUTCDay() * DAY;
  const list = days.map(({ date, count }) => {
    const n = Math.round((Date.parse(date) - start) / DAY);
    return { week: Math.floor(n / 7), day: n % 7, count, level: count ? Math.max(quiet ? 2 : 1, 1 + Math.min(3, Math.floor(count / high * 4))) : 0, z: count ? (quiet ? 2 + 5.6 * (count / top) ** .7 : .4 + 7.2 * (count / top) ** .85) : .2 };
  });
  // Long quiet stretches are shortened. Every column stays a real week.
  const last = list.at(-1).week, busy = [...new Set(list.filter((c) => c.count).map((c) => c.week))];
  const near = (w) => Math.min(...busy.map((b) => (b < w ? w - b : b - w + .5)));
  const reach = Math.max(1.5, near(Array.from({ length: last + 1 }, (_, w) => w).sort((a, b) => near(a) - near(b))[Math.min(MIN_WEEKS, last + 1) - 1]));
  const kept = Array.from({ length: last + 1 }, (_, w) => w).filter((w) => near(w) <= reach), at = new Map(kept.map((w, i) => [w, i]));
  return { weeks: kept.length, list: list.filter((c) => at.has(c.week)).map((c) => ({ ...c, week: at.get(c.week) })) };
}

function draw({ weeks, list }, W, H) {
  const yaw = 24 * Math.PI / 180, tilt = 40 * Math.PI / 180, pad = W * .05, g = .88;
  const raw = (x, y, z) => [x * Math.cos(yaw) - y * Math.sin(yaw) * 1.35, (x * Math.sin(yaw) + y * Math.cos(yaw) * 1.35) * Math.sin(tilt) - z * Math.cos(tilt)];
  const all = list.flatMap((c) => [raw(c.week, c.day, c.z), raw(c.week + 1, c.day + 1, 0), raw(c.week, c.day + 1, 0), raw(c.week + 1, c.day, 0)]);
  const [x0, x1, y0, y1] = [0, 1].flatMap((i) => [Math.min(...all.map((p) => p[i])), Math.max(...all.map((p) => p[i]))]);
  const k = Math.min((W - pad * 2) / (x1 - x0), (H - pad * 1.6) / (y1 - y0)), ox = (W - (x1 + x0) * k) / 2, oy = (H - (y1 + y0) * k) / 2;
  const P = (x, y, z) => { const p = raw(x, y, z); return `${(ox + p[0] * k).toFixed(1)} ${(oy + p[1] * k).toFixed(1)}`; };
  const face = (pts, fill) => `<path d="M${pts.join('L')}Z" fill="${fill}"/>`;
  const order = [...list].sort((a, b) => a.week + a.day - b.week - b.day || a.week - b.week);
  const zk = Math.cos(tilt) * k;
  const body = order.map(({ week: x, day: y, z, level }) => {
    const c = GREENS[level], X = x + g, Y = y + g, side = level ? [.62, .8] : [.7, .85];
    const base = face([P(x, y, 0), P(X, y, 0), P(X, Y, 0), P(x, Y, 0)], GREENS[0]);
    if (!level) return `<g>${face([P(x, Y, 0), P(X, Y, 0), P(X, Y, z), P(x, Y, z)], shade(c, side[1]))}${face([P(X, y, 0), P(X, Y, 0), P(X, Y, z), P(X, y, z)], shade(c, side[0]))}${face([P(x, y, z), P(X, y, z), P(X, Y, z), P(x, Y, z)], c)}</g>`;
    // The walls stretch from the floor while the roof rides on top of them.
    const wall = (a, b, m) => { const [ax, ay] = P(...a, 0).split(' ').map(Number), [bx, by] = P(...b, 0).split(' ').map(Number), h = z * zk; return `<path class="w" style="--h:${h.toFixed(1)}px" d="M${ax} ${ay}L${bx} ${by}V${(by - h).toFixed(1)}L${ax} ${(ay - h).toFixed(1)}Z" fill="${shade(c, m)}"/>`; };
    return `${base}<g class="t" style="--d:${(x * .055 + y * .03).toFixed(2)}s;--h:${(z * zk).toFixed(1)}px"><clipPath id="c${x}_${y}"><path d="M${P(x, Y, 0)}L${P(X, Y, 0)}L${P(X, y, 0)}V-99H${P(x, Y, 0).split(' ')[0]}Z"/></clipPath><g clip-path="url(#c${x}_${y})"><g class="u">${wall([x, Y], [X, Y], side[1])}${wall([X, Y], [X, y], side[0])}${face([P(x, y, z), P(X, y, z), P(X, Y, z), P(x, Y, z)], c)}${face([P(x, y, z), P(X, y, z), P(X, Y, z), P(x, Y, z)], '#fff').replace('<path', '<path class="s"')}</g></g></g>`;
  }).join('');
  const beam = (d, dur, delay) => ['6" opacity=".16', '1.6'].map((w) => `<path class="bm" d="${d}" pathLength="1" stroke="#39d353" stroke-width="${w}" style="animation-duration:${dur}s;animation-delay:${delay}s"/>`).join('');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="GitHub contributions"><title>GitHub contributions</title><style>
.u{animation:u 12s cubic-bezier(.2,.9,.25,1) var(--d) infinite both}@keyframes u{0%{transform:translateY(var(--h))}9%,90%{transform:none}97%,100%{transform:translateY(var(--h))}}
.s{opacity:0;animation:s 12s ease-out calc(var(--d) + 3s) infinite}@keyframes s{0%,12%,100%{opacity:0}3%{opacity:.55}}
.bm{fill:none;stroke-linecap:round;stroke-dasharray:.2 2;stroke-dashoffset:.2;animation:bm 7s linear infinite}@keyframes bm{70%,100%{stroke-dashoffset:-1}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs><pattern id="dots" width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="9" cy="9" r="1.1" fill="#fff" fill-opacity=".13"/></pattern><radialGradient id="g"><stop stop-color="#39d353" stop-opacity=".2"/><stop offset="1" stop-color="#39d353" stop-opacity="0"/></radialGradient><clipPath id="card"><rect width="${W}" height="${H}" rx="20"/></clipPath></defs><g clip-path="url(#card)"><rect width="${W}" height="${H}" fill="#0a0a0a"/><rect width="${W}" height="${H}" fill="url(#dots)"/><ellipse cx="${W / 2}" cy="${H / 2}" rx="${W * .5}" ry="${H * .6}" fill="url(#g)"/>${body}${beam(`M0 1.5H${W}`, 7, 0)}${beam(`M${W} ${H - 1.5}H0`, 7, 3)}</g><rect x=".75" y=".75" width="${W - 1.5}" height="${H - 1.5}" rx="19.25" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="1.5"/></svg>`;
}

const data = cells(await load());
writeFileSync(`${OUT}/grid.svg`, draw(data, 1200, 520));
writeFileSync(`${OUT}/grid-m.svg`, draw(data, 600, 330));
console.log(`${data.weeks} weeks, ${data.list.filter((c) => c.count).length} active days`);
