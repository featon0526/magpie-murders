// 喜鹊谋杀案 / Magpie Murders — a paper pop-up world.
// BRIEF      1950s English village (Saxby-on-Avon), late September, late afternoon turning to dusk; a cozy murder
//            mystery: a church with a spire, a manor with a tower, cottages, a pub, a green, a lane that forks.
//            Must-haves: seven magpies arriving one by one, a chalk outline on the gravel, the rhyme as captions.
//            Must-nots: gore, sky/horizon, gloss, any countryside-example part reused.
// SUBJECT    the village itself is the page; the reader's eye lands on the chalk outline at the manor's edge.
// STOCK      smooth cardstock, quiet fibre; kraft backs.
// PALETTE    ground pale stone-cream #c9c3ad; lead family slate blue-grey + moss green; accents postbox red #a33b2e
//            and brass #c9a24a; ink #2c241c; shadow tint lilac-grey #6d6a80.
// LIGHT      warm late-afternoon key from the left (az -55, el 38), cool frontal fill 0.3, lilac shadows; lamps at dusk.
// LENS       fov 26, pitch 46, dist 62, sharp band ~40 %, max blur 18 px, hedges and an oak across the bottom edge.
// FORMAT     16:9 first (1920x1080); the same world renders 9:16 / 1:1 from the harness.
// GROUND     mown green with torn moss patches, gravel lane + manor drive (the leading lines), churchyard, cobbles.
// LAYOUT     church + graveyard NW, manor + courtyard NE, green centre, cottages + pub along the lane, hedgerows.
// MOTION     hinges rise in flat-stack order; seven magpies fly in on arcs; a slow camera glide; dusk at the end.
// LIFE       falling leaves, rooks above, chimney smoke, a cat on the wall, lamps at dusk.
// SOUND      the kit's paper flaps (fold / unfold); no score.
// BANNED     gloss, grey shadows, flat vector fills, horizon, stamped clones, pops without a crease or a flight.
import * as P2 from 'papercraft/lib/paperkit-2d.js';
import { makeCard, boxFold, prismFold, layeredCard, fanCard, clusterLayout } from 'papercraft/lib/paperkit-3d.js';
import { createLife } from 'papercraft/lib/paper-life.js';
import { createHarness } from './harness.js';

/* ------------------------------------------------------------------ palette */
const C = {
  ground: '#8f9a6b', grass: '#8b9468', grassB: '#9aa377', grassC: '#79855b', churchyard: '#6b7852', lawn: '#87925f',
  lane: '#d2c5a2', laneEdge: '#77804f', cobble: '#aca795', chalk: '#efe8d4',
  stone: '#b8b2a1', stoneL: '#d6d0bc', stoneD: '#8a8474', flint: '#9a9384',
  slate: '#4b5663', slateB: '#3a4450', slateC: '#5c6774',
  thatch: '#b0925a', thatchD: '#876c40',
  plaster: '#e7dfc9', timber: '#3b322a', brick: '#9c5a44', brickD: '#7a4232',
  oak: '#6d7f52', oakL: '#8fa063', yew: '#5c7552', yewD: '#465f45',
  red: '#a33b2e', brass: '#c9a24a', window: '#f2c46a', windowD: '#c98f3a',
  ink: '#2c241c', magpie: '#242b34', magpieB: '#3f4a57', magpieW: '#eee7d8',
  smoke: '#efe6d4', leafA: '#a8502f', leafB: '#c08a3a', leafC: '#7c8a4a',
};

/* ------------------------------------------------------------------ harness */
// the lane (the leading line): bottom right, bends twice, forks at the green; the drive climbs to the manor
const laneX = (z) => 2 + 0.55 * z + 3.2 * Math.sin(z * 0.22) + 1.4 * Math.sin(z * 0.41 + 1.2);
const driveX = (z) => 6 - z * 1.05 + 1.1 * Math.sin(z * 0.5 + 0.4);

const H = createHarness({
  ground: C.ground,
  view: { pitch: 47, dist: 80, target: [0, 1.6, -8] },
  bounds: { x0: -62, x1: 62, z0: -58, z1: 40 },
  subject: [10, -3],
  autoOpen: true,
  crossTurn: 30,
  light: { key: '#ffdcb8', keyIntensity: 2.9, fill: '#c9cfe2', fillIntensity: 0.95, sky: '#f2ecdf', ground: '#8b9080', skyIntensity: 0.46, leak: '#6a6a82' },
  focus: [8, 1.2, -4],
  lens: { focusBand: 0.56, ramp: 0.46, maxBlur: 6, haze: '#d6cfb9', hazeStart: 66, hazeEnd: 160, hazeAmount: 0.1,
    aoTint: '#4d4b60', shadowTint: '#3a3848', tint: [1.0, 1.0, 1.0], saturation: 1.0, greenDesat: 0.06, contrast: 1.1, exposure: 0.94 },
});
const { walk, flags } = H;
let RES = 1;
const popup = (pts, paint, o = {}) => H.popup(pts, paint, { res: RES, ...o });

/* ------------------------------------------------------------------ drawing helpers */
const D = P2.draw2;
let rnd = P2.rng(1207);
const between = (a, b) => a + rnd() * (b - a);
const pick = (arr) => arr[Math.floor(rnd() * arr.length)];
const rectPts = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const inkText = (P, str, x, y, size, color, { align = 'center', rot = 0 } = {}) => P.draw((g) => {
  g.save(); g.translate(x, y); g.scale(1, -1); g.rotate(rot);
  g.fillStyle = color; g.font = `600 ${size}px Georgia, "Times New Roman", serif`;
  g.textAlign = align; g.textBaseline = 'middle'; g.fillText(str, 0, 0); g.restore();
});

/* ------------------------------------------------------------------ prints (this world's own) */
const paintStone = (base = C.stone, { courses = 1.2, moss = 0 } = {}) => (P) => {
  P.gradient(P2.shade(base, 0.09), P2.shade(base, -0.11), 0.5);
  P.felt(0.55);
  P.marks('brick', { color: P2.shade(base, -0.52), alpha: 0.46, size: 0.07, density: courses });
  P.marks('dot', { color: P2.shade(base, 0.42), alpha: 0.3, size: 0.022, density: 0.5 });
  if (moss) P.layer((g) => { const { box } = P; g.fillStyle = P2.rgba(C.grassC, 0.5); g.beginPath(); g.ellipse(box.x0 + box.w * 0.5, box.y0 + box.h * 0.06, box.w * 0.42, box.h * 0.09, 0, 0, 7); g.fill(); }, C.grassC, { lip: 0.5 });
  P.innerShade(P2.shade(base, -0.55), { alpha: 0.32, blurPx: 9 });
};
const paintSlate = (base = C.slate) => (P) => {
  P.gradient(P2.shade(base, 0.15), P2.shade(base, -0.12), 0.55);
  P.felt(0.5);
  P.marks('scale', { color: P2.shade(base, -0.4), alpha: 0.5, size: 0.085, density: 1.5 });
  P.marks('scale', { color: P2.shade(base, 0.28), alpha: 0.22, size: 0.065, density: 1.5 });
  P.marks('dot', { color: P2.shade(base, 0.3), alpha: 0.18, size: 0.02, density: 0.3 });
  P.innerShade(P2.shade(base, -0.62), { alpha: 0.3, blurPx: 7 });
};
const paintThatch = (base = C.thatch) => (P) => {
  P.gradient(P2.shade(base, 0.12), P2.shade(base, -0.14), 0.5);
  P.felt(0.6);
  P.marks('hatch', { color: P2.shade(base, -0.42), alpha: 0.42, size: 0.05, angle: 0.42, density: 1.2 });
  P.marks('hatch', { color: P2.shade(base, 0.36), alpha: 0.3, size: 0.07, angle: -0.34, density: 1.1 });
  P.marks('dot', { color: P2.shade(base, -0.5), alpha: 0.3, size: 0.02, density: 0.4 });
  P.innerShade(P2.shade(base, -0.6), { alpha: 0.34, blurPx: 7 });
};
const paintPlaster = (base = C.plaster) => (P) => {
  P.gradient(P2.shade(base, 0.06), P2.shade(base, -0.08), 0.5);
  P.felt(0.5);
  P.marks('dot', { color: P2.shade(base, -0.3), alpha: 0.22, size: 0.03, density: 0.5 });
  P.innerShade(P2.shade(base, -0.4), { alpha: 0.24, blurPx: 9 });
};
const paintWood = (base = '#8a6a44', { planks = 3, vertical = false } = {}) => (P) => {
  P.gradient(P2.shade(base, 0.1), P2.shade(base, -0.12), vertical ? 0 : 0.5);
  P.felt(0.45);
  P.marks('panel', { color: P2.shade(base, -0.45), alpha: 0.4, size: 0.1, density: 0.8, angle: vertical ? Math.PI / 2 : 0 });
  P.marks('hatch', { color: P2.shade(base, -0.3), alpha: 0.3, size: 0.05, density: 0.7, angle: 0.1 });
  P.innerShade(P2.shade(base, -0.55), { alpha: 0.3, blurPx: 6 });
};

// a lit window: a dark frame glued on, panes printed and glowing
function windowAt(P, x, y, w, h, { panes = 2, frame = C.ink, lit = C.window, arch = false } = {}) {
  const { g } = P;
  P.layer((gg) => {
    gg.fillStyle = frame;
    if (arch) { gg.beginPath(); gg.moveTo(x - w * 0.62, y); gg.lineTo(x - w * 0.62, y + h * 0.72); gg.quadraticCurveTo(x, y + h * 1.34, x + w * 0.62, y + h * 0.72); gg.lineTo(x + w * 0.62, y); gg.closePath(); gg.fill(); }
    else D.rect(gg, x - w * 0.62, y - h * 0.06, w * 1.24, h * 1.16, w * 0.08);
  }, P2.shade(C.timber, 0.12), { lip: 0.6, depth: 0.8 });
  P.draw((gg) => {
    gg.fillStyle = P2.shade(lit, -0.12);
    if (arch) { gg.beginPath(); gg.moveTo(x - w / 2, y + h * 0.04); gg.lineTo(x - w / 2, y + h * 0.68); gg.quadraticCurveTo(x, y + h * 1.2, x + w / 2, y + h * 0.68); gg.lineTo(x + w / 2, y + h * 0.04); gg.closePath(); gg.fill(); }
    else gg.fillRect(x - w / 2, y + h * 0.04, w, h * 0.9);
    gg.fillStyle = P2.rgba(P2.shade(lit, 0.34), 0.75);
    gg.fillRect(x - w * 0.42, y + h * 0.1, w * 0.84, h * 0.3);
  });
  P.glow((gg) => {
    gg.fillStyle = '#fff';
    if (arch) { gg.beginPath(); gg.moveTo(x - w / 2, y + h * 0.04); gg.lineTo(x - w / 2, y + h * 0.68); gg.quadraticCurveTo(x, y + h * 1.2, x + w / 2, y + h * 0.68); gg.lineTo(x + w / 2, y + h * 0.04); gg.closePath(); gg.fill(); }
    else gg.fillRect(x - w / 2, y + h * 0.04, w, h * 0.9);
  });
  P.draw((gg) => {   // mullions and transom, printed over the glass
    gg.fillStyle = frame; gg.fillRect(x - w * 0.035, y + h * 0.04, w * 0.07, h * 0.9);
    if (panes > 1) gg.fillRect(x - w / 2, y + h * 0.44, w, h * 0.055);
  });
}

// a stone plinth band + quoins at the corners of a facade
function masonry(P, { base = C.stone, plinth = true, quoins = true } = {}) {
  const { box } = P;
  if (quoins) {
    P.layer((g) => {
      g.fillStyle = P2.shade(base, 0.06);
      for (let y = box.y0 + 0.1; y < box.y1 - 0.3; y += 0.62) { g.fillRect(box.x0, y, box.w * 0.075, 0.46); g.fillRect(box.x1 - box.w * 0.075, y + 0.3, box.w * 0.075, 0.46); }
    }, P2.shade(base, 0.1), { lip: 0.7 });
  }
  if (plinth) P.layer((g) => { g.fillStyle = P2.shade(base, -0.14); g.fillRect(box.x0, box.y0, box.w, box.h * 0.09); }, P2.shade(base, -0.1), { lip: 0.8 });
}

/* ------------------------------------------------------------------ ground */
H.printGround(({ g, ppu, X, Z, rnd: r, washes, torn, band, ribbon, drifts }) => {
  // a flat mown green: three gentle washes only — big wet blots read as mould, not paper
  washes([C.grassB, C.grass, C.grassC], { scales: [[26, 110, 280, 0.15], [90, 36, 96, 0.11], [520, 7, 24, 0.09]] });
  // soft organic patches (never a rectangle, never a white fringe): the churchyard moss and the mown manor lawn
  const patch = (cx, cz, rx, rz, col, alpha) => {
    const n = Math.max(12, Math.round(rx * rz * 1.5));
    for (let i = 0; i < n; i++) {
      const a = r() * 6.283, d = Math.sqrt(r());
      const px = cx + Math.cos(a) * rx * d, pz = cz + Math.sin(a) * rz * d;
      const rr = Math.min(rx, rz) * (0.45 + r() * 0.55);
      const gr = g.createRadialGradient(X(px), Z(pz), 0, X(px), Z(pz), rr * ppu);
      gr.addColorStop(0, P2.rgba(col, alpha)); gr.addColorStop(0.55, P2.rgba(col, alpha * 0.72)); gr.addColorStop(1, P2.rgba(col, 0));
      g.fillStyle = gr; g.fillRect(X(px) - rr * ppu, Z(pz) - rr * ppu, rr * 2.1 * ppu, rr * 2.1 * ppu);
    }
  };
  patch(-19, -20.5, 13, 12, C.churchyard, 0.5);
  patch(20, -13, 15, 12.5, C.lawn, 0.4);
  // the manor forecourt: an irregular gravel apron with a cut edge, not a fringed rectangle
  const yx = 18.6, yz = -5.4, yw = 7.0, yd = 4.2, yardPts = [];
  for (let i = 0; i < 72; i++) {
    const t = i / 72 * 6.283;
    const rr = 1 + Math.sin(t * 3.3 + 0.7) * 0.07 + Math.sin(t * 5.9) * 0.05 + (r() - 0.5) * 0.05;
    yardPts.push([yx + Math.cos(t) * yw * rr, yz + Math.sin(t) * yd * rr]);
  }
  const yardPoly = () => { g.beginPath(); yardPts.forEach(([x, z], i) => (i ? g.lineTo(X(x), Z(z)) : g.moveTo(X(x), Z(z)))); g.closePath(); };
  yardPoly(); g.fillStyle = P2.shade(C.cobble, -0.08); g.fill();
  g.save(); yardPoly(); g.clip();
  for (let z = yz - yd; z < yz + yd; z += 0.56) for (let x = yx - yw + (Math.round(z * 10) % 2) * 0.29; x < yx + yw; x += 0.6) {
    g.strokeStyle = P2.rgba(P2.shade(C.cobble, -0.34), 0.46); g.lineWidth = 0.055 * ppu;
    g.beginPath(); g.ellipse(X(x), Z(z), 0.25 * ppu, 0.2 * ppu, 0.2, 0, 7); g.stroke();
  }
  g.restore();
  yardPoly(); g.strokeStyle = P2.rgba(P2.shade(C.cobble, -0.52), 0.45); g.lineWidth = 0.08 * ppu; g.stroke();
  // the lane and its fork to the manor: a gravel ribbon with a trodden verge — no white outline
  for (const [fn, halfW, z0, z1] of [[laneX, 2.0, -34, 22], [driveX, 1.5, -12.5, 2.5]]) {
    torn(band(fn, () => halfW + 0.14, z0, z1), P2.rgba(C.laneEdge, 0.5), 'rgba(255,248,230,0)');
    torn(band(fn, () => halfW - 0.06, z0, z1), C.lane, 'rgba(255,248,230,0.26)');
    ribbon(fn, halfW * 0.42, P2.rgba('#c0ac81', 0.3), z0, z1, 0.3);
  }
  for (const sd of [-1, 1]) {
    ribbon((z) => laneX(z) + sd * 2.22, 0.3, P2.rgba(P2.shade(C.grassC, -0.12), 0.26), -34, 22, 0.15);
    ribbon((z) => driveX(z) + sd * 1.72, 0.26, P2.rgba(P2.shade(C.grassC, -0.12), 0.22), -12.5, 2.5, 0.14);
  }
  // grit in the gravel
  for (let k = 0; k < 2400; k++) {
    const onLane = r() < 0.7, z = onLane ? -34 + r() * 56 : -12 + r() * 14, fn = onLane ? laneX : driveX, hw = onLane ? 1.9 : 1.4;
    const x = fn(z) + (r() - 0.5) * 2 * hw, rad = (0.04 + r() * 0.05) * ppu;
    g.fillStyle = r() < 0.62 ? P2.rgba(P2.shade(C.lane, -0.36), 0.46) : P2.rgba('#f6efd8', 0.34);
    g.beginPath(); g.ellipse(X(x), Z(z), rad * 1.3, rad, r() * 3, 0, 7); g.fill();
  }
  // the chalk outline on the forecourt gravel: the murder the village is talking about
  const bx = 17.9, bz = -4.4;
  g.save();
  g.strokeStyle = P2.rgba(C.chalk, 0.9); g.lineWidth = 0.11 * ppu; g.lineCap = 'round'; g.lineJoin = 'round';
  const chalkLine = (pts) => { g.beginPath(); pts.forEach(([dx, dz], i) => { const jx = Math.sin(dx * 7.3 + dz * 3.1) * 0.03, jz = Math.cos(dx * 5.7 + dz * 4.3) * 0.03; const px = X(bx + dx + jx), pz = Z(bz + dz + jz); i ? g.lineTo(px, pz) : g.moveTo(px, pz); }); g.stroke(); };
  g.beginPath(); g.ellipse(X(bx + 0.15), Z(bz - 1.15), 0.36 * ppu, 0.28 * ppu, 0.2, 0, 7); g.stroke();     // head
  chalkLine([[-0.42, -0.72], [-0.5, 0.1], [-0.46, 0.85], [-0.3, 1.15]]);                                  // left arm out
  chalkLine([[0.42, -0.72], [0.62, 0.02], [0.72, 0.78], [0.6, 1.12]]);                                    // right arm out
  chalkLine([[-0.3, -0.78], [0.3, -0.78], [0.34, -0.1], [0.1, -0.06], [-0.34, -0.12], [-0.3, -0.78]]);     // torso
  chalkLine([[-0.26, -0.12], [-0.5, -1.35], [-0.34, -1.9]]);                                              // left leg
  chalkLine([[0.24, -0.14], [0.52, -1.32], [0.4, -1.92]]);                                                // right leg
  g.restore();
  // grass ticks, fallen leaves and a few daisies, gathered in drifts
  drifts((x, y) => {
    if (r() < 0.66) { g.strokeStyle = P2.rgba(r() < 0.5 ? '#71804e' : '#8b9761', 0.6); g.lineWidth = 1.3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 3, y - 3.5 - r() * 4.5); g.stroke(); }
    else if (r() < 0.68) { g.fillStyle = P2.rgba(pick([C.leafA, C.leafB, C.leafC]), 0.44); g.beginPath(); g.ellipse(x, y, 1.5, 0.85, r() * 3, 0, 7); g.fill(); }
    else { g.fillStyle = P2.rgba('#e2d9ba', 0.34); for (let q = 0; q < 3; q++) { const t = q / 3 * 6.283; g.beginPath(); g.arc(x + Math.cos(t) * 1.1, y + Math.sin(t) * 1.1, 0.7, 0, 7); g.fill(); } }
  });
});

/* ------------------------------------------------------------------ pieces */
const LIFE = { chimneys: [], lamps: [], cat: null };
const keepOut = [];
const mark = (x, z, r) => keepOut.push([x, z, r]);

// ---- church: a nave (box fold) + a square tower carrying a spire (prism), the tallest thing in the village
function churchNode() {
  const g = new H.THREE.Group();
  const naveW = 10, naveD = 15, wallH = 5.2, roofH = 3.4;
  const nave = boxFold({
    w: naveW, d: naveD, wallH, roofH, paper: H.paper, seed: 311, print: H.cardOpts(-17, -22),
    paints: {
      front: (P) => {
        paintStone(C.stone, { moss: 1 })(P);
        masonry(P, { base: C.stone });
        P.layer((gg) => {   // the great west door
          gg.fillStyle = C.timber; gg.beginPath(); gg.moveTo(P.box.x0 + P.box.w * 0.36, P.box.y0); gg.lineTo(P.box.x0 + P.box.w * 0.36, P.box.y0 + wallH * 0.5); gg.quadraticCurveTo(P.box.x0 + P.box.w * 0.5, P.box.y0 + wallH * 0.72, P.box.x0 + P.box.w * 0.64, P.box.y0 + wallH * 0.5); gg.lineTo(P.box.x0 + P.box.w * 0.64, P.box.y0); gg.closePath(); gg.fill();
        }, C.timber, { lip: 0.8 });
        P.marks('panel', { color: '#6a5334', alpha: 0.4, size: 0.09, density: 0.8, region: { x0: P.box.x0 + P.box.w * 0.36, x1: P.box.x0 + P.box.w * 0.64, y0: P.box.y0, y1: P.box.y0 + wallH * 0.55 } });
        windowAt(P, P.box.x0 + P.box.w * 0.22, wallH * 0.44, 0.85, 2.2, { arch: true, panes: 2 });
        windowAt(P, P.box.x0 + P.box.w * 0.78, wallH * 0.44, 0.85, 2.2, { arch: true, panes: 2 });
      },
      gable: (P) => {
        paintStone(C.stone)(P);
        const tri = [[P.box.x0, wallH], [P.box.x1, wallH], [P.box.x0 + P.box.w * 0.5, wallH + roofH]];
        P.layer((gg) => { gg.beginPath(); tri.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); gg.fillStyle = C.slate; gg.fill(); }, C.slate, { lip: 0.7 });
        P.marks('scale', { color: P2.shade(C.slate, -0.4), alpha: 0.45, size: 0.075, density: 1.3, region: { x0: P.box.x0, x1: P.box.x1, y0: wallH, y1: wallH + roofH } });
        windowAt(P, P.box.x0 + P.box.w * 0.5, wallH + 0.35, 0.7, 1.15, { arch: true, panes: 1 });
      },
      roof: paintSlate(C.slate),
    },
  });
  g.add(nave);
  const tw = 4.6, towerH = 10.4, spireH = 9.2;
  const tower = prismFold([[0, 0], [tw, 0], [tw, tw], [0, tw]], {
    h: towerH, roof: 'pyramid', roofH: spireH, paper: H.paper, seed: 313, center: true, print: H.cardOpts(-22, -22),
    paints: {
      wall: (P) => {
        paintStone(P2.shade(C.stone, -0.03))(P);
        P.marks('brick', { color: P2.shade(C.stone, -0.5), alpha: 0.4, size: 0.055, density: 1.6 });
        windowAt(P, P.box.x0 + P.box.w * 0.5, towerH * 0.58, 0.62, 1.5, { arch: true, panes: 1 });
        windowAt(P, P.box.x0 + P.box.w * 0.5, towerH * 0.3, 0.62, 1.5, { arch: true, panes: 1 });
        P.layer((gg) => { gg.fillStyle = P2.shade(C.stone, -0.2); gg.fillRect(P.box.x0, towerH * 0.86, P.box.w, 0.26); }, P2.shade(C.stone, -0.16), { lip: 0.8 });
      },
      roof: (P) => { paintSlate(C.slateB)(P); P.marks('hatch', { color: P2.shade(C.slateB, 0.3), alpha: 0.24, size: 0.06, density: 1.2 }); },
    },
  });
  tower.position.set(-naveW / 2 - tw / 2 + 1.4, 0, -naveD * 0.22);
  g.add(tower);
  g.userData.follow = (p) => { nave.userData.follow?.(p); tower.userData.follow?.(p); };
  g.userData.towerTop = tower.position.clone().setY(towerH);
  return g;
}

// ---- manor: a big stone house with a tower at one end, a portico, chimneys
function manorNode() {
  const g = new H.THREE.Group();
  const w = 12.5, d = 8, wallH = 6.4, roofH = 3.6;
  const house = boxFold({
    w, d, wallH, roofH, paper: H.paper, seed: 401, print: H.cardOpts(21, -16),
    paints: {
      front: (P) => {
        paintStone(P2.shade(C.stone, 0.04))(P);
        masonry(P, { base: C.stone });
        P.layer((gg) => { gg.fillStyle = P2.shade(C.stone, -0.1); gg.fillRect(P.box.x0, wallH * 0.47, P.box.w, 0.22); }, P2.shade(C.stone, -0.06), { lip: 0.8 });  // string course
        for (const cx of [0.16, 0.38, 0.62, 0.84]) {
          windowAt(P, P.box.x0 + P.box.w * cx, wallH * 0.56, 0.86, 1.5, { panes: 4 });
          if (cx < 0.3 || cx > 0.68) windowAt(P, P.box.x0 + P.box.w * cx, wallH * 0.16, 0.86, 1.5, { panes: 4 });
        }
        P.layer((gg) => {   // portico: two piers and a flat hood
          gg.fillStyle = P2.shade(C.stoneL, 0.02);
          gg.fillRect(P.box.x0 + P.box.w * 0.42, P.box.y0, 0.3, wallH * 0.42);
          gg.fillRect(P.box.x0 + P.box.w * 0.55, P.box.y0, 0.3, wallH * 0.42);
          gg.fillRect(P.box.x0 + P.box.w * 0.39, wallH * 0.42, P.box.w * 0.2, 0.42);
        }, C.stoneL, { lip: 0.8, depth: 1.3 });
        P.layer((gg) => {   // door in the shade of the portico
          gg.fillStyle = C.timber; gg.fillRect(P.box.x0 + P.box.w * 0.455, P.box.y0, P.box.w * 0.09, wallH * 0.34);
        }, C.timber, { lip: 0.7 });
        P.marks('window', { color: P2.rgba(C.window, 0.5), alpha: 0.4, size: 0.05, density: 0.6 });
      },
      gable: (P) => {
        paintStone(P2.shade(C.stone, 0.02))(P);
        const tri = [[P.box.x0, wallH], [P.box.x1, wallH], [P.box.x0 + P.box.w * 0.5, wallH + roofH]];
        P.layer((gg) => { gg.beginPath(); tri.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); gg.fillStyle = C.slateB; gg.fill(); }, C.slateB, { lip: 0.7 });
        P.marks('scale', { color: P2.shade(C.slateB, -0.35), alpha: 0.4, size: 0.07, density: 1.2, region: { x0: P.box.x0, x1: P.box.x1, y0: wallH, y1: wallH + roofH } });
        windowAt(P, P.box.x0 + P.box.w * 0.5, wallH + 0.5, 0.62, 1.05, { panes: 2 });
      },
      roof: paintSlate(C.slateB),
    },
  });
  g.add(house);
  // chimneys on the ridge (they ride the roof, as boxFold's own do)
  const ridge = house.userData.ridge;
  for (const [dx, s] of [[-3.4, 1], [2.6, 1.2], [5, 0.9]]) {
    const chH = 2.1 * s;
    const ch = makeCard(rectPts(-0.42 * s, 0, 0.42 * s, chH).map(([x, y]) => [x, y]), {
      paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 44, seed: 410 + dx,
      paint: (P) => { P.gradient(P2.shade(C.brick, 0.08), P2.shade(C.brick, -0.14), 0.5); P.marks('brick', { color: C.brickD, alpha: 0.5, size: 0.16, density: 1 }); P.innerShade('#3a1c12', { alpha: 0.35, blurPx: 5 }); },
    });
    ch.position.set(dx, 0, 0);
    ridge.add(ch);
    const cap = makeCard(rectPts(-0.52 * s, 0, 0.52 * s, 0.2).map(([x, y]) => [x, y]), {
      paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 40, seed: 411 + dx, paint: paintStone(C.stoneL),
    });
    cap.position.set(dx, chH, 0);
    ridge.add(cap);
  }
  // the tower: a square prism with battlements, at the east end
  const tw = 4.2, towerH = 9.2;
  const tower = prismFold([[0, 0], [tw, 0], [tw, tw], [0, tw]], {
    h: towerH, roof: 'flat', paper: H.paper, seed: 405, center: true, print: H.cardOpts(26, -18),
    paints: {
      wall: (P) => {
        paintStone(P2.shade(C.stone, 0.02))(P);
        windowAt(P, P.box.x0 + P.box.w * 0.5, towerH * 0.62, 0.6, 1.35, { arch: true, panes: 1 });
        windowAt(P, P.box.x0 + P.box.w * 0.5, towerH * 0.34, 0.6, 1.35, { arch: true, panes: 1 });
      },
      roof: paintStone(C.stoneD),
    },
  });
  tower.position.set(w / 2 + tw / 2 - 1.2, 0, -1.2);
  g.add(tower);
  g.userData.ridge = house.userData.ridge;          // the smoke emitters ride the ridge
  g.userData.follow = (p) => { house.userData.follow?.(p); tower.userData.follow?.(p); };
  return g;
}

// ---- cottage / pub: one painter, three builds
function houseNode({ w = 5.4, d = 4.4, wallH = 3.3, roofH = 2.4, wall = C.stone, roof = C.slate, thatch = false, timber = false, windows = 2, door = true, sign = null, seed = 1, at = [0, 0] }) {
  const g = new H.THREE.Group();
  const roofPaint = thatch ? paintThatch(C.thatch) : paintSlate(roof);
  const body = (P) => {
    if (timber) {
      paintPlaster(C.plaster)(P);
      const { box } = P;
      P.layer((gg) => {
        gg.fillStyle = C.timber;
        gg.fillRect(box.x0, box.y0, box.w, 0.22);
        gg.fillRect(box.x0, wallH - 0.2, box.w, 0.22);
        for (let x = box.x0 + 0.2; x < box.x1; x += 0.95) gg.fillRect(x, box.y0, 0.17, wallH);
        gg.beginPath(); gg.moveTo(box.x0 + 0.2, box.y0 + 0.3); gg.lineTo(box.x0 + 0.95, wallH - 0.3); gg.lineTo(box.x0 + 1.05, wallH - 0.3); gg.lineTo(box.x0 + 0.3, box.y0 + 0.3); gg.closePath(); gg.fill();
      }, C.timber, { lip: 0.6 });
    } else {
      paintStone(wall, { moss: 1 })(P);
      masonry(P, { base: wall, quoins: false });
    }
  };
  const house = boxFold({
    w, d, wallH, roofH, paper: H.paper, seed, print: H.cardOpts(at[0], at[1]),
    paints: {
      front: (P) => {
        body(P);
        const { box } = P;
        if (door) {
          const dx = box.x0 + box.w * (sign ? 0.3 : 0.5);
          P.layer((gg) => {
            gg.fillStyle = C.timber;
            gg.beginPath(); gg.moveTo(dx - box.w * 0.09, box.y0); gg.lineTo(dx - box.w * 0.09, box.y0 + wallH * 0.44); gg.quadraticCurveTo(dx, box.y0 + wallH * 0.56, dx + box.w * 0.09, box.y0 + wallH * 0.44); gg.lineTo(dx + box.w * 0.09, box.y0); gg.closePath(); gg.fill();
          }, C.timber, { lip: 0.8 });
          P.marks('panel', { color: '#6d5533', alpha: 0.35, size: 0.08, density: 0.9, region: { x0: dx - box.w * 0.09, x1: dx + box.w * 0.09, y0: box.y0, y1: box.y0 + wallH * 0.45 } });
          P.draw((gg) => { gg.fillStyle = C.brass; gg.beginPath(); gg.arc(dx + box.w * 0.05, box.y0 + wallH * 0.22, 0.055, 0, 7); gg.fill(); });
        }
        for (let i = 0; i < windows; i++) {
          const cx = box.x0 + box.w * (sign ? 0.62 + i * 0.24 : (windows === 1 ? 0.5 : 0.28 + i * 0.44));
          windowAt(P, cx, wallH * 0.46, 0.62, 1.0, { panes: 2 });
        }
        if (sign) {   // the pub's board: a painted magpie and the house name
          P.layer((gg) => { gg.fillStyle = '#efe2c2'; gg.fillRect(P.box.x0 + P.box.w * 0.06, wallH * 0.56, P.box.w * 0.36, wallH * 0.3); }, '#efe2c2', { lip: 0.8, depth: 1.2 });
          P.draw((gg) => {
            gg.fillStyle = C.ink; gg.beginPath(); gg.ellipse(P.box.x0 + P.box.w * 0.16, wallH * 0.72, 0.26, 0.16, -0.2, 0, 7); gg.fill();
            gg.beginPath(); gg.moveTo(P.box.x0 + P.box.w * 0.3, wallH * 0.72); gg.lineTo(P.box.x0 + P.box.w * 0.42, wallH * 0.62); gg.lineTo(P.box.x0 + P.box.w * 0.34, wallH * 0.74); gg.closePath(); gg.fill();
            gg.fillStyle = C.magpieW; gg.beginPath(); gg.ellipse(P.box.x0 + P.box.w * 0.16, wallH * 0.68, 0.14, 0.07, -0.2, 0, 7); gg.fill();
          });
          inkText(P, 'THE MAGPIE', P.box.x0 + P.box.w * 0.24, wallH * 0.6, 0.2, C.ink);
        }
        P.marks('window', { color: P2.rgba(C.window, 0.45), alpha: 0.3, size: 0.05, density: 0.5 });
      },
      gable: (P) => {
        body(P);
        const tri = [[P.box.x0, wallH], [P.box.x1, wallH], [P.box.x0 + P.box.w * 0.5, wallH + roofH]];
        P.layer((gg) => { gg.beginPath(); tri.forEach(([x, y], i) => (i ? gg.lineTo(x, y) : gg.moveTo(x, y))); gg.closePath(); gg.fillStyle = thatch ? C.thatchD : roof; gg.fill(); }, thatch ? C.thatchD : roof, { lip: 0.7 });
        windowAt(P, P.box.x0 + P.box.w * 0.5, wallH + 0.4, 0.5, 0.8, { panes: 2 });
      },
      roof: roofPaint,
    },
  });
  g.add(house);
  if (thatch) {   // a ridge cap of straw rolls
    const cap = makeCard(rectPts(-w * 0.52, 0, w * 0.52, 0.34).map(([x, y]) => [x, y]), {
      paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 40, seed: seed + 5,
      paint: (P) => { P.gradient(P2.shade(C.thatch, 0.2), P2.shade(C.thatch, -0.05), 0.4); P.marks('hatch', { color: P2.shade(C.thatch, -0.4), alpha: 0.45, size: 0.09, angle: 0.2 }); },
    });
    house.userData.ridge.add(cap);
  } else {
    const chH = 1.8;
    const ch = makeCard(rectPts(-0.36, 0, 0.36, chH).map(([x, y]) => [x, y]), {
      paper: H.paper, thickness: 0.08, edgeWidth: 0.05, pxPerUnit: 44, seed: seed + 7,
      paint: (P) => { P.gradient(P2.shade(C.brick, 0.08), P2.shade(C.brick, -0.14), 0.5); P.marks('brick', { color: C.brickD, alpha: 0.5, size: 0.18, density: 1 }); P.innerShade('#3a1c12', { alpha: 0.35, blurPx: 5 }); },
    });
    ch.position.set(w * 0.22, 0, 0);
    house.userData.ridge.add(ch);
    const top = new H.THREE.Object3D(); top.position.set(w * 0.22, chH, 0); house.userData.ridge.add(top);
    LIFE.chimneys.push({ object: top, offset: [0, 0.1, 0] });
  }
  return g;
}

// ---- gravestone: a half cross (a face with hidden depth behind it)
const gravestone = () => {
  const w = between(1.1, 1.5), h = between(1.7, 2.4);
  const pts = (() => {
    const p = [], n = 16;
    for (let i = 0; i <= n; i++) { const a = Math.PI * (1 - i / n); p.push([Math.cos(a) * w / 2, Math.sin(a) * h * 0.34 + h * 0.6]); }
    p.push([w / 2, 0], [-w / 2, 0]);
    return p;
  })();
  return [pts, (P) => {
    P.gradient(P2.shade(C.stone, 0.14), P2.shade(C.stone, -0.16), 0.5);
    P.felt(0.6);
    P.marks('dot', { color: P2.shade(C.stone, -0.4), alpha: 0.4, size: 0.03, density: 0.7 });
    P.layer((g) => { g.fillStyle = P2.shade(C.stone, -0.3); for (let i = 0; i < 3; i++) g.fillRect(P.box.x0 + P.box.w * 0.3, P.box.y0 + P.box.h * (0.42 + i * 0.13), P.box.w * 0.4, 0.07); }, P2.shade(C.stone, -0.26), { lip: 0.4 });
    P.marks('leaf', { color: P2.rgba(C.grassC, 0.6), alpha: 0.4, size: 0.12, density: 0.5, region: { x0: P.box.x0, x1: P.box.x1, y0: P.box.y0, y1: P.box.y0 + P.box.h * 0.3 } });
    P.innerShade(P2.shade(C.stone, -0.55), { alpha: 0.35, blurPx: 8 });
  }];
};

// ---- trees: a yew (dark, dense), an oak (broad, a few gold leaves), a poplar (tall and narrow)
const crownPts = (w, h, lobes, depth) => P2.roughen(P2.shape.mound(rnd, { w, h, lobes, depth }), rnd, { amp: 0.06 });
const treePieces = {
  yew: () => {
    const h = between(5.2, 6.6), w = h * between(0.52, 0.62);
    return [crownPts(w, h, 6, 0.24), (P) => {
      P.gradient(P2.shade(C.yew, 0.14), P2.shade(C.yewD, -0.05), 0.5); P.felt(0.6);
      P.layer((g) => { for (let i = 0; i < 26; i++) { const x = P.box.x0 + P.r() * P.box.w, y = P.box.y0 + P.r() * P.box.h * 0.92, L = 0.5 + P.r() * 0.5; g.fillStyle = P.r() < 0.5 ? P2.shade(C.yew, 0.2) : P2.shade(C.yewD, 0.1); g.beginPath(); g.ellipse(x, y, L * 0.35, L * 0.9, P.r() * 3, 0, 7); g.fill(); } }, P2.shade(C.yew, 0.12), { lip: 0.5 });
      P.marks('dot', { color: C.red, alpha: 0.7, size: 0.035, density: 0.5 });
      P.innerShade(P2.shade(C.yewD, -0.3), { alpha: 0.24, blurPx: 9 });
    }];
  },
  oak: () => {
    const h = between(5.6, 7.0), w = h * between(0.82, 0.94);
    return [crownPts(w, h * 0.78, 5, 0.28), (P) => {
      P.gradient(P2.shade(C.oakL, 0.1), P2.shade(C.oak, -0.1), 0.5); P.felt(0.55);
      P.layer((g) => {   // the branch tree, then fat leaves at the tips
        g.fillStyle = P2.shade('#6b5636', -0.05);
        const cx = P.box.x0 + P.box.w * 0.5;
        g.fillRect(cx - P.box.w * 0.055, P.box.y0, P.box.w * 0.11, P.box.h * 0.55);
        for (let i = 0; i < 5; i++) { const a = -1.1 + i * 0.55; g.beginPath(); g.moveTo(cx, P.box.y0 + P.box.h * (0.3 + i * 0.03)); g.lineTo(cx + Math.sin(a) * P.box.w * 0.36, P.box.y0 + P.box.h * (0.72 + Math.cos(a) * 0.1)); g.lineTo(cx + Math.sin(a) * P.box.w * 0.36 + 0.1, P.box.y0 + P.box.h * (0.78 + Math.cos(a) * 0.1)); g.closePath(); g.fill(); }
      }, '#6b5636', { lip: 0.5 });
      P.layer((g) => {
        for (let i = 0; i < 24; i++) {
          const x = P.box.x0 + P.box.w * (0.06 + P.r() * 0.88), y = P.box.y0 + P.box.h * (0.42 + P.r() * 0.55), L = P.box.w * (0.1 + P.r() * 0.05);
          g.fillStyle = P.r() < 0.16 ? C.leafB : (P.r() < 0.5 ? P2.shade(C.oakL, 0.12) : P2.shade(C.oak, -0.06));
          P2.fillLeaf(g, x, y, L, P.r() * 6.28, 0.34);
        }
      }, P2.shade(C.oakL, 0.1), { lip: 0.5 });
      P.innerShade(P2.shade(C.oak, -0.4), { alpha: 0.22, blurPx: 9 });
    }];
  },
  poplar: () => {
    const h = between(6.4, 8.2), w = h * between(0.26, 0.32);
    return [crownPts(w, h, 5, 0.18), (P) => {
      P.gradient(P2.shade(C.oakL, 0.16), P2.shade(C.oak, -0.12), 0.5); P.felt(0.55);
      P.layer((g) => { for (let i = 0; i < 18; i++) { const x = P.box.x0 + P.box.w * (0.2 + P.r() * 0.6), y = P.box.y0 + P.box.h * (0.2 + P.r() * 0.76), L = P.box.w * (0.3 + P.r() * 0.2); g.fillStyle = P.r() < 0.5 ? P2.shade(C.oakL, 0.1) : P2.shade(C.oak, 0.02); P2.fillLeaf(g, x, y, L, P.r() * 6.28, 0.3); } }, P2.shade(C.oakL, 0.1), { lip: 0.5 });
      P.innerShade(P2.shade(C.oak, -0.4), { alpha: 0.22, blurPx: 8 });
    }];
  },
  // a clipped hedge segment: long, low, scalloped, with a paler mown top
  hedge: () => {
    const w = between(5.0, 6.6), h = between(2.0, 2.6);
    return [crownPts(w, h, 7, 0.16), (P) => {
      P.gradient(P2.shade(C.oakL, 0.12), P2.shade(C.oak, -0.08), 0.5); P.felt(0.6);
      P.layer((g) => {   // the top face: a paler band following the scallops
        g.fillStyle = P2.shade(C.oakL, 0.26);
        g.beginPath(); g.moveTo(P.box.x0 + P.box.w * 0.02, P.box.y0 + P.box.h * 0.62);
        for (let i = 0; i <= 12; i++) { const t = i / 12; g.lineTo(P.box.x0 + P.box.w * t, P.box.y0 + P.box.h * (0.72 + 0.22 * Math.abs(Math.sin(t * 7 + 1)))); }
        g.lineTo(P.box.x1, P.box.y1); g.lineTo(P.box.x0, P.box.y1); g.closePath(); g.fill();
      }, P2.shade(C.oakL, 0.2), { lip: 0.9 });
      P.layer((g) => {
        for (let i = 0; i < 14; i++) {
          const x = P.box.x0 + P.box.w * (0.06 + P.r() * 0.88), y = P.box.y0 + P.box.h * (0.14 + P.r() * 0.62), L = P.box.w * (0.1 + P.r() * 0.045);
          g.fillStyle = P.r() < 0.34 ? P2.shade(C.oakL, 0.3) : (P.r() < 0.6 ? P2.shade(C.oak, 0.02) : P2.shade(C.oakL, -0.04));
          P2.fillLeaf(g, x, y, L, P.r() * 6.28, 0.3);
        }
      }, P2.shade(C.oakL, 0.12), { lip: 0.5 });
      P.innerShade(P2.shade(C.oak, -0.55), { alpha: 0.4, blurPx: 8 });
    }];
  },
};

// ---- dry-stone wall: a low layered card with a coping band
const stoneWall = () => {
  const w = between(3.4, 4.4), h = between(1.15, 1.4);
  return [P2.roughen([[-w / 2, 0], [w / 2, 0], [w / 2, h * 0.8], [w / 2 - 0.12, h], [-w / 2 + 0.12, h], [-w / 2, h * 0.8]], rnd, { amp: 0.025, keepBase: true }), (P) => {
    P.gradient(P2.shade(C.flint, 0.14), P2.shade(C.flint, -0.16), 0.5);
    P.felt(0.55);
    P.marks('brick', { color: P2.shade(C.flint, -0.55), alpha: 0.55, size: 0.15, density: 2.2 });
    P.marks('brick', { color: P2.shade(C.flint, 0.34), alpha: 0.3, size: 0.11, density: 2.2 });
    P.marks('dot', { color: P2.shade(C.flint, 0.5), alpha: 0.28, size: 0.03, density: 0.6 });
    P.layer((g) => {                       // coping: five or six stones laid along the top
      const n = 5, bw = P.box.w / n;
      for (let i = 0; i < n; i++) {
        const x = P.box.x0 + i * bw + bw * 0.06, y = P.box.y1 - 0.28;
        g.fillStyle = P2.shade(C.stoneL, -0.02 + (i % 2) * 0.05);
        g.beginPath(); if (g.roundRect) g.roundRect(x, y, bw * 0.88, 0.26, 0.05); else g.rect(x, y, bw * 0.88, 0.26); g.fill();
      }
    }, C.stoneL, { lip: 1.0, depth: 1.1 });
    P.marks('leaf', { color: P2.rgba(C.grassC, 0.72), alpha: 0.5, size: 0.16, density: 0.8, region: { x0: P.box.x0, x1: P.box.x1, y0: P.box.y0, y1: P.box.y0 + P.box.h * 0.4 } });
    P.innerShade(P2.shade(C.flint, -0.62), { alpha: 0.36, blurPx: 5 });
  }];
};

// ---- a lamp post (a cross: the post reads from every side) + a pool of light at dusk
const lampPost = () => {
  const h = between(3.4, 3.9);
  return [P2.fromDrawing((g) => {
    D.rect(g, -0.09, 0, 0.18, h * 0.86);
    D.rect(g, -0.22, 0, 0.44, 0.16);
    D.poly(g, [[-0.3, h * 0.86], [0.3, h * 0.86], [0.24, h * 0.99], [-0.24, h * 0.99]]);
    D.poly(g, [[-0.34, h * 0.99], [0, h * 1.07], [0.34, h * 0.99]]);
  }, { w: 0.9, h: h * 1.1, name: 'lamp' }), (P) => {
    P.fill('#3c4a42'); P.felt(0.4);
    P.draw((g) => { g.fillStyle = P2.shade(C.window, 0.1); g.fillRect(P.box.x0 + P.box.w * 0.24, P.box.y0 + P.box.h * 0.87, P.box.w * 0.52, P.box.h * 0.1); });
    P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(P.box.x0 + P.box.w * 0.26, P.box.y0 + P.box.h * 0.875, P.box.w * 0.48, P.box.h * 0.09); });
    P.innerShade('#1d2620', { alpha: 0.4, blurPx: 4 });
  }];
};

// ---- telephone box (a red prism) and a pillar box (a small octagon)
const phoneBox = () => prismFold([[0, 0], [1.5, 0], [1.5, 1.5], [0, 1.5]], {
  h: 3.1, roof: 'pyramid', roofH: 0.42, paper: H.paper, seed: 601, center: true,
  paints: {
    wall: (P) => {
      P.gradient(P2.shade(C.red, 0.12), P2.shade(C.red, -0.16), 0.5); P.felt(0.4);
      for (let r = 0; r < 4; r++) for (let c = 0; c < 2; c++) {
        const x = P.box.x0 + P.box.w * (0.26 + c * 0.34), y = P.box.y0 + P.box.h * (0.3 + r * 0.16);
        P.draw((g) => { g.fillStyle = P2.shade('#cfe0dc', -0.1); g.fillRect(x, y, P.box.w * 0.22, P.box.h * 0.12); });
        P.glow((g) => { g.fillStyle = '#fff'; g.fillRect(x, y, P.box.w * 0.22, P.box.h * 0.12); });
      }
      P.layer((g) => { g.fillStyle = P2.shade(C.red, -0.28); g.fillRect(P.box.x0, P.box.y0, P.box.w, P.box.h * 0.12); }, P2.shade(C.red, -0.24), { lip: 0.8 });
    },
    roof: (P) => { P.gradient(P2.shade(C.red, 0.16), P2.shade(C.red, -0.1), 0.5); P.felt(0.4); },
  },
});

// ---- the detective: a paper figure in a pale coat, hat and cane (a half cross, so he has depth behind his face)
const detective = () => {
  const pts = P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#4a4a52'); D.rect(g, -0.3, 0, 0.26, 1.1, 0.04); D.rect(g, 0.06, 0, 0.26, 1.1, 0.04);   // trousers
    g.fillStyle = ink('#2f2a26'); D.rect(g, -0.34, 0, 0.3, 0.14, 0.05); D.rect(g, 0.06, 0, 0.3, 0.14, 0.05);  // shoes
    g.fillStyle = ink('#b9b2a0'); D.poly(g, [[-0.46, 1.0], [0.46, 1.0], [0.4, 2.16], [-0.4, 2.16]]);          // overcoat
    g.fillStyle = ink('#a9a291'); D.poly(g, [[-0.46, 1.0], [-0.16, 1.0], [-0.14, 2.16], [-0.4, 2.16]]);        // the coat's shaded side
    g.fillStyle = ink('#efe6d2', 'print'); D.rect(g, -0.06, 1.2, 0.12, 0.9);                                   // shirt front
    g.fillStyle = ink('#5c5346', 'print'); D.rect(g, -0.44, 1.02, 0.88, 0.1);                                  // belt
    g.fillStyle = ink('#b9b2a0'); D.rect(g, -0.62, 1.16, 0.18, 0.86, 0.08); D.rect(g, 0.44, 1.16, 0.18, 0.86, 0.08);  // arms
    g.fillStyle = ink('#e2cfae'); D.ell(g, -0.53, 1.12, 0.1, 0.1); D.ell(g, 0.53, 1.12, 0.1, 0.1);             // hands
    g.fillStyle = ink('#e6cba6'); D.ell(g, 0, 2.42, 0.3, 0.32);                                                // head
    g.fillStyle = ink('#2a2118', 'print'); D.rect(g, -0.16, 2.42, 0.08, 0.05); D.rect(g, 0.08, 2.42, 0.08, 0.05); // glasses
    g.fillStyle = ink('#8a7f70', 'print'); D.rect(g, -0.08, 2.24, 0.16, 0.04);                                 // moustache
    g.fillStyle = ink('#4b4438'); D.rect(g, -0.36, 2.62, 0.72, 0.16, 0.05);                                    // hat brim
    g.fillStyle = ink('#57503f'); D.rect(g, -0.24, 2.74, 0.48, 0.24, 0.06);                                    // crown
    g.fillStyle = ink('#8a6a44'); D.rect(g, 0.62, 0, 0.07, 2.0);                                               // cane
    g.fillStyle = ink('#c9a24a', 'print'); D.ell(g, 0.655, 2.02, 0.08, 0.06);                                  // cane knob
  }, { w: 1.5, h: 3.1, name: 'detective' });
  return pts;
};

// ---- the seven magpies: one printed card each (they fly in on an arc, then perch)
const magpie = () => P2.drawnPiece((g, ink) => {
  g.fillStyle = ink('#2a3038'); D.poly(g, [[-0.1, 0.3], [-0.5, 0.05], [-0.34, 0.42]]);                        // tail (long, stepped)
  g.fillStyle = ink('#2f3740'); D.ell(g, 0, 0.62, 0.36, 0.3, -0.18);                                          // body
  g.fillStyle = ink('#1d2229'); D.ell(g, 0.24, 0.82, 0.19, 0.17, -0.2);                                      // head
  g.fillStyle = ink('#11151a'); D.poly(g, [[0.38, 0.86], [0.62, 0.79], [0.38, 0.75]]);                       // beak
  g.fillStyle = ink(C.magpieW, 'print'); D.ell(g, 0.0, 0.5, 0.27, 0.2, -0.1);                                // white flank
  g.fillStyle = ink(C.magpieW, 'print'); D.poly(g, [[-0.02, 0.72], [0.26, 0.86], [0.02, 0.88]]);             // white shoulder bar
  g.fillStyle = ink('#5a6672', 'print'); D.ell(g, -0.06, 0.68, 0.28, 0.13, -0.2);                            // the blue sheen
  g.fillStyle = ink('#0e1216', 'print'); D.ell(g, 0.28, 0.86, 0.035, 0.035);                                 // eye
  g.fillStyle = ink('#20262e'); D.rect(g, -0.06, 0.28, 0.05, 0.16); D.rect(g, 0.06, 0.28, 0.05, 0.16);       // legs
}, { w: 1.25, h: 1.05, name: 'magpie' });

// ---- small dressing: bench, milk churn, bicycle, handcart, tea tray, manuscript, fingerpost, memorial
const props = {
  bench: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#7c5a38'); D.rect(g, -0.72, 0.42, 1.44, 0.12, 0.04); D.rect(g, -0.72, 0.62, 1.44, 0.1, 0.04); D.rect(g, -0.72, 0.8, 1.44, 0.14, 0.04);
    g.fillStyle = ink('#3e4a3a'); D.rect(g, -0.62, 0, 0.1, 0.44); D.rect(g, 0.52, 0, 0.1, 0.44);
    g.fillStyle = ink('#5c4326', 'print'); for (let i = 0; i < 3; i++) D.rect(g, -0.7, 0.44 + i * 0.02, 1.4, 0.02);
  }, { w: 1.6, h: 1.0, name: 'bench' }),
  churn: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#9aa0a2'); D.rect(g, -0.2, 0, 0.4, 0.5, 0.06); D.rect(g, -0.13, 0.5, 0.26, 0.22, 0.05); D.ell(g, 0, 0.74, 0.14, 0.06);
    g.fillStyle = ink('#6f7678', 'print'); D.rect(g, -0.2, 0.14, 0.4, 0.05); D.rect(g, -0.2, 0.3, 0.4, 0.04);
  }, { w: 0.6, h: 0.85, name: 'churn' }),
  bike: () => P2.drawnPiece((g, ink) => {
    g.strokeStyle = ink('#2f2a26'); g.lineWidth = 0.055;
    g.beginPath(); g.arc(-0.42, 0.34, 0.32, 0, 7); g.stroke(); g.beginPath(); g.arc(0.44, 0.34, 0.32, 0, 7); g.stroke();
    g.beginPath(); g.moveTo(-0.42, 0.34); g.lineTo(-0.05, 0.34); g.lineTo(0.16, 0.72); g.lineTo(-0.18, 0.72); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(0.44, 0.34); g.lineTo(0.16, 0.72); g.stroke();
    g.fillStyle = ink('#3b322a'); D.rect(g, -0.3, 0.74, 0.34, 0.05, 0.02); D.rect(g, 0.06, 0.82, 0.22, 0.04, 0.02);
    g.fillStyle = ink('#7c5a38', 'print'); D.rect(g, -0.32, 0.72, 0.3, 0.03);
  }, { w: 1.5, h: 1.1, name: 'bicycle' }),
  cart: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#8a6236'); D.rect(g, -0.6, 0.3, 1.2, 0.34, 0.04);
    g.fillStyle = ink('#6f4d28'); D.rect(g, -0.6, 0.62, 1.2, 0.06);
    g.fillStyle = ink('#3b322a'); g.beginPath(); g.arc(-0.34, 0.3, 0.28, 0, 7); g.fill(); g.beginPath(); g.arc(0.34, 0.3, 0.28, 0, 7); g.fill();
    g.fillStyle = ink('#9aa0a2', 'print'); g.beginPath(); g.arc(-0.34, 0.3, 0.16, 0, 7); g.fill(); g.beginPath(); g.arc(0.34, 0.3, 0.16, 0, 7); g.fill();
  }, { w: 1.3, h: 0.75, name: 'cart' }),
  tray: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#b7b1a0'); D.rect(g, -0.5, 0, 1.0, 0.12, 0.04);
    g.fillStyle = ink('#efe8d4'); D.ell(g, -0.16, 0.2, 0.16, 0.12); D.ell(g, 0.18, 0.14, 0.12, 0.09);
    g.fillStyle = ink('#c9a24a', 'print'); D.ell(g, -0.16, 0.2, 0.1, 0.07); D.ell(g, 0.18, 0.14, 0.08, 0.05);
    g.fillStyle = ink('#8a3a2a', 'print'); D.ell(g, 0.42, 0.16, 0.1, 0.08);
  }, { w: 1.2, h: 0.5, name: 'tray' }),
  manuscript: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#efe6d0'); D.rect(g, -0.44, 0, 0.88, 0.14, 0.02); D.rect(g, -0.4, 0.13, 0.8, 0.1, 0.02); D.rect(g, -0.36, 0.22, 0.72, 0.08, 0.02);
    g.fillStyle = ink('#2c241c', 'print'); for (let i = 0; i < 3; i++) D.rect(g, -0.34, 0.03 + i * 0.05, 0.68 - i * 0.1, 0.014);
    g.fillStyle = ink(C.red, 'print'); D.rect(g, -0.06, 0.0, 0.09, 0.34);
  }, { w: 1.0, h: 0.4, name: 'manuscript' }),
  post: () => P2.drawnPiece((g, ink) => {   // a fingerpost: SAXBY-ON-AVON
    g.fillStyle = ink('#5c4326'); D.rect(g, -0.07, 0, 0.14, 1.9);
    g.fillStyle = ink('#efe2c2'); D.poly(g, [[0.05, 1.3], [1.15, 1.3], [1.3, 1.45], [1.15, 1.6], [0.05, 1.6]]);
    g.fillStyle = ink('#efe2c2'); D.poly(g, [[-0.05, 0.9], [-1.0, 0.9], [-1.15, 1.05], [-1.0, 1.2], [-0.05, 1.2]]);
    g.fillStyle = ink('#2c241c', 'print'); D.rect(g, 0.16, 1.38, 0.82, 0.03); D.rect(g, -0.88, 1.0, 0.72, 0.03);
  }, { w: 2.5, h: 2.0, name: 'post' }),
  memorial: () => P2.drawnPiece((g, ink) => {
    g.fillStyle = ink('#c3bda9'); D.rect(g, -0.44, 0, 0.88, 0.36, 0.05); D.rect(g, -0.28, 0.34, 0.56, 1.5, 0.04);
    g.fillStyle = ink('#d3cdb9'); D.rect(g, -0.1, 1.84, 0.2, 0.72, 0.03); D.rect(g, -0.34, 2.16, 0.68, 0.2, 0.03);
    g.fillStyle = ink('#8a8474', 'print'); for (let i = 0; i < 4; i++) D.rect(g, -0.18, 0.6 + i * 0.22, 0.36, 0.04);
  }, { w: 1.2, h: 2.8, name: 'memorial' }),
};

/* ------------------------------------------------------------------ the world */
const birds = [];
const MAGPIE_PERCH = [];   // filled as pieces go down: [x, y, z, yaw]

function buildWorld() {
  // ---- landmarks
  {
    const node = churchNode();
    const h = popup(null, null, { node, height: 14, x: -17.5, z: -18.5, yaw: -0.16, solid: 7 });
    H.glowing(h.group); mark(-17.5, -18.5, 11);
    MAGPIE_PERCH.push([-22.4, 10.8, -21.4, 0.35]);          // the tower's parapet
  }
  {
    const node = manorNode();
    const h = popup(null, null, { node, height: 11, x: 20.5, z: -17, yaw: 0.12, solid: 8 });
    H.glowing(h.group); mark(20.5, -17, 12);
    MAGPIE_PERCH.push([24.8, 9.4, -18.6, -0.3]);            // the tower's parapet
    LIFE.chimneys.push({ object: node.userData.ridge, offset: [0, 0, 0] });
  }
  // ---- cottages and the pub along the lane
  const homes = [
    { at: [-11.5, 8.5], w: 5.6, d: 4.6, wallH: 3.3, roofH: 2.5, thatch: true, seed: 511, yaw: 0.18, sign: null },
    { at: [-1.5, 12.5], w: 5.0, d: 4.2, wallH: 3.1, roofH: 2.3, timber: true, seed: 521, yaw: -0.12 },
    { at: [12.5, 10.5], w: 5.2, d: 4.4, wallH: 3.2, roofH: 2.4, seed: 531, yaw: 0.3 },
    { at: [-22, 2.0], w: 6.4, d: 5.0, wallH: 3.8, roofH: 2.6, seed: 541, yaw: -0.28, sign: true },
  ];
  for (const h of homes) {
    const node = houseNode({ ...h, at: h.at });
    const p = popup(null, null, { node, height: h.wallH + h.roofH, x: h.at[0], z: h.at[1], yaw: h.yaw, solid: h.w * 0.42 });
    H.glowing(p.group); mark(h.at[0], h.at[1], h.w * 0.72);
    MAGPIE_PERCH.push([h.at[0] + Math.sin(h.yaw) * 1.4, h.wallH + h.roofH * 0.82, h.at[1] + Math.cos(h.yaw) * 1.4, h.yaw + Math.PI * 0.1]);
  }
  // the pub's hanging bracket sign
  { const x = -22 + 3.5, z = 2.0 + 1.2; popup(...props.post(), { x, z, yaw: -0.2, scale: 1.1 }); mark(x, z, 1.2); }
  // ---- the churchyard: yews, stones, a lychgate
  for (const [x, z, s] of [[-30, -26, 1.15], [-12, -27, 0.95], [-27, -14, 0.8]]) { popup(...treePieces.yew(), { x, z, cross: true, scale: s, sway: 0.35 }); mark(x, z, 3.4); }
  for (let i = 0; i < 9; i++) {
    const x = -30 + rnd() * 18, z = -28 + rnd() * 15;
    if (Math.hypot(x + 17.5, z + 18.5) < 7) continue;
    popup(...gravestone(), { x, z, cross: 'half', yaw: (rnd() - 0.5) * 0.5, scale: 0.85 + rnd() * 0.3 });
  }
  mark(-20, -20, 9);
  { // the lychgate at the churchyard's edge: a card with the passage cut through it
    const gate = P2.drawnPiece((g, ink) => {
      g.fillStyle = ink('#5c4326'); D.rect(g, -1.5, 0, 0.3, 2.1); D.rect(g, 1.2, 0, 0.3, 2.1);
      g.fillStyle = ink('#4a3a28'); D.poly(g, [[-1.7, 2.05], [1.7, 2.05], [1.35, 2.55], [-1.35, 2.55]]);
      g.fillStyle = ink('#3b322a', 'print'); D.rect(g, -1.2, 2.18, 2.4, 0.06);
    }, { w: 3.6, h: 2.6, name: 'lychgate' });
    const x = -6.4, z = -10.2;
    popup(gate[0], gate[1], { x, z, yaw: 0.5, scale: 1.15, holes: [P2.shape.rect(1.7, 1.75).map(([px, py]) => [px, py + 0.1])] });
    mark(x, z, 2);
  }
  // ---- the green: a memorial, a bench, the fingerpost, a lamp
  { popup(...props.memorial(), { x: -1.6, z: -3.4, cross: 'half', scale: 1.15 }); mark(-1.6, -3.4, 2.2); }
  { popup(...props.bench(), { x: 3.4, z: 1.2, yaw: -0.35, scale: 1.1 }); mark(3.4, 1.2, 1.6); }
  { popup(...props.post(), { x: 6.4, z: -0.6, yaw: 0.35, scale: 1.05 }); mark(6.4, -0.6, 1.4); }
  for (const [x, z, s] of [[-6.2, 4.6, 1], [8.6, -8.4, 0.95], [-9.5, -6.6, 0.9]]) {
    const p = popup(...lampPost(), { x, z, cross: true, scale: s });
    H.lamp(x, 3.4 * s, z, 1, 12); LIFE.lamps.push([x, z]);
  }
  // ---- the manor courtyard: the chalk outline, a dropped tray, the manuscript on the steps
  { popup(...props.tray(), { x: 16.2, z: -5.2, yaw: 0.5, scale: 1.15 }); mark(16.2, -5.2, 1); }
  { popup(...props.manuscript(), { x: 12.8, z: -8.6, yaw: -0.4, scale: 1.25 }); mark(12.8, -8.6, 1.1); }
  MAGPIE_PERCH.push([15.2, 0.55, -3.6, 0.15]);              // beside the chalk outline
  // ---- telephone box, pillar box, churns, cart, bicycle
  { const x = 8.8, z = 4.4; const p = popup(null, null, { node: phoneBox(), height: 3.4, x, z, yaw: 0.22, solid: 1.1 }); H.glowing(p.group); mark(x, z, 1.6); }
  { const x = 1.6, z = 6.2; popup(null, null, { node: prismFold([[0, 0], [1.1, 0], [1.1, 1.1], [0, 1.1]], { h: 1.5, roof: 'pyramid', roofH: 0.34, paper: H.paper, seed: 611, center: true, paints: { wall: (P) => { P.gradient(P2.shade(C.red, 0.1), P2.shade(C.red, -0.18), 0.5); P.felt(0.4); P.layer((g) => { g.fillStyle = P2.shade(C.red, -0.3); g.fillRect(P.box.x0 + P.box.w * 0.2, P.box.y0 + P.box.h * 0.6, P.box.w * 0.6, P.box.h * 0.08); }, P2.shade(C.red, -0.26), { lip: 0.7 }); }, roof: (P) => { P.gradient(P2.shade(C.red, 0.16), P2.shade(C.red, -0.1), 0.5); } } }), height: 1.9, x, z, yaw: 0.3, solid: 0.6 }); mark(x, z, 1); }
  for (const [x, z, s] of [[-8.4, 10.2, 1], [-7.4, 10.9, 0.9]]) popup(...props.churn(), { x, z, yaw: rnd() * 0.6, scale: s });
  { popup(...props.cart(), { x: -18.4, z: 7.2, yaw: 0.5, scale: 1.2 }); mark(-18.4, 7.2, 1.8); }
  { popup(...props.bike(), { x: 14.4, z: 7.6, yaw: 0.9, scale: 1.15 }); mark(14.4, 7.6, 1.2); }
  // ---- the detective, standing where the lane forks, looking at the manor
  { popup(...detective(), { x: 4.4, z: -1.2, cross: 'half', yaw: -0.55, scale: 1.05 }); mark(4.4, -1.2, 1.6); }

  // ---- hedgerows along the lane and the drive: segments following the curve
  for (let z = -14; z <= 16; z += 3.4) {
    for (const sd of [-1, 1]) {
      const x = laneX(z) + sd * (2.7 + rnd() * 0.4);
      if (keepOut.some(([kx, kz, r]) => Math.hypot(x - kx, z - kz) < r * 0.8)) continue;
      const yaw = Math.atan2(laneX(z + 0.6) - laneX(z - 0.6), 1.2) + Math.PI / 2;
      popup(...treePieces.hedge(), { x, z, yaw: yaw + (rnd() - 0.5) * 0.2, scale: 0.85 + rnd() * 0.2, sway: 0.25 });
    }
  }
  for (let z = -9; z <= 0; z += 3.2) {
    const x = driveX(z) + 2.6;
    popup(...treePieces.hedge(), { x, z, yaw: 1.35, scale: 0.8, sway: 0.2 });
  }
  // ---- dry-stone walls: the green's edge and the churchyard's
  for (let i = 0; i < 3; i++) { const x = -13.6 + i * 4.6, z = -8.6 + Math.sin(i) * 0.3; popup(...stoneWall(), { x, z, yaw: 0.06, scale: 0.95 }); }
  for (let i = 0; i < 2; i++) { const x = 9.4 + i * 4.4, z = -1.4; popup(...stoneWall(), { x, z, yaw: -0.05, scale: 0.9 }); }

  // ---- the fill: woods (high), groups (middle), clearings (low), only where the camera can see
  rnd = P2.rng(2207);
  const cellSeed = (gx, gz, salt) => (Math.imul(Math.round(gx * 10), 73856093) ^ Math.imul(Math.round(gz * 10), 19349663) ^ Math.imul(salt, 83492791)) >>> 0;
  const ph = [rnd() * 6.28, rnd() * 6.28, rnd() * 6.28, rnd() * 6.28];
  const lush = (x, z) => 0.5 + 0.24 * Math.sin(x * 0.13 + ph[0]) * Math.sin(z * 0.15 + ph[1]) + 0.16 * Math.sin(x * 0.23 + z * 0.17 + ph[2]) + 0.1 * Math.sin(x * 0.06 - z * 0.33 + ph[3]);
  const laneDist = (x, z) => { let d = 1e9; for (let s = -4; s <= 4; s += 0.3) d = Math.min(d, Math.hypot(x - laneX(z + s), s)); return d; };
  const driveDist = (x, z) => { let d = 1e9; for (let s = -4; s <= 4; s += 0.3) d = Math.min(d, Math.hypot(x - driveX(z + s), s)); return d; };
  const free = (x, z, m = 0) => laneDist(x, z) > 2.5 + m && driveDist(x, z) > 1.9 + m && keepOut.every(([kx, kz, r]) => Math.hypot(x - kx, z - kz) > r + m);
  const placed = [];
  const DRESS = ['hedge', 'wall', 'tuft', 'gravestone', 'bench', 'churn', 'cart', 'bike'];
  const fillGroups = (see) => {
    for (let gz = -40; gz <= 22; gz += 3.4) for (let gx = -40; gx <= 40; gx += 3.4) {
      rnd = P2.rng(cellSeed(gx, gz, 19));
      const x = gx + (rnd() - 0.5) * 2.4, z = gz + (rnd() - 0.5) * 2.4, l = lush(x, z);
      if (!see(x, z, 0.1, 4) || l < 0.3 || placed.some(([px, pz]) => Math.hypot(x - px, z - pz) < 3.2)) continue;
      if (!free(x, z, 0.6)) continue;
      placed.push([x, z]);
      if (l > 0.62) { popup(...(rnd() < 0.45 ? treePieces.oak() : treePieces.poplar()), { x, z, cross: true, sway: 0.5, scale: 0.9 + rnd() * 0.25 }); }
      else {
        const kinds = ['tuft', 'flowers', 'stone', 'bush'];
        const k = kinds[Math.floor(rnd() * kinds.length)];
        if (k === 'tuft' || k === 'flowers') popup(...(k === 'tuft' ? treePieces.hedge() : treePieces.hedge()), { x, z, scale: 0.34 + rnd() * 0.12, yaw: rnd() * 3, sway: 0.4 });
        else if (k === 'stone') popup(...stoneWall(), { x, z, yaw: rnd() * 3, scale: 0.5 });
        else popup(...gravestone(), { x, z, cross: 'half', yaw: rnd() * 3, scale: 0.6 });
      }
    }
  };
  fillGroups(H.inFrame);
  // big pieces across the near edge: they close the frame and sell the miniature scale
  rnd = P2.rng(3307);
  for (const [x, z, s, kind] of [[-26, 11, 1.35, 'oak'], [-13, 10, 1.15, 'hedge'], [3, 12, 1.2, 'hedge'],
                                 [21, 11, 1.35, 'oak'], [31, 12, 1.2, 'hedge'], [-35, 13, 1.3, 'hedge']]) {
    if (!free(x, z, 0.4)) continue;
    if (kind === 'hedge') popup(...treePieces.hedge(), { x, z, scale: s, yaw: (rnd() - 0.5) * 0.3, sway: 0.2 });
    else popup(...treePieces.oak(), { x, z, cross: true, scale: s, sway: 0.4 });
    mark(x, z, 4);
  }
  // a far treeline: closes the top edge so the village sits in a wood, not on an empty sheet
  rnd = P2.rng(9107);
  for (let x = -44; x <= 44; x += 7.5) {
    const z = -30 - rnd() * 6, s2 = 1.5 + rnd() * 0.55;
    if (!free(x, z, 1.2)) continue;
    popup(...(rnd() < 0.5 ? treePieces.oak() : treePieces.poplar()), { x, z, cross: true, sway: 0.45, scale: s2 });
    mark(x, z, 5);
  }
  const ring = (x, z, m, y) => H.inReach(x, z, 0.02, y) && !H.inFrame(x, z, m, y);
  RES = 0.72; fillGroups(ring); RES = 1;
}

/* ------------------------------------------------------------------ the seven magpies */
function makeBird(perch, t0, dur, from) {
  const [pts, paint] = magpie();
  const card = makeCard(pts, { ...H.cardOpts(0, 0, 1, null, 1), paint, folds: [] });
  card.position.set(0, 0, 0);
  card.scale.setScalar(2.6);          // a pop-up book oversizes its animals so they read from the back of the room
  const g = new H.THREE.Group();
  g.add(card); g.visible = false;
  H.scene.add(g);
  const b = { g, card, t0, dur, from: new H.THREE.Vector3(...from), to: new H.THREE.Vector3(perch[0], perch[1], perch[2]), yaw: perch[3], phase: rnd() * 6.28, landed: false };
  birds.push(b);
  return b;
}
function updateBirds(time) {
  for (const b of birds) {
    const p = (time - b.t0) / b.dur;
    if (p < 0) { b.g.visible = false; continue; }
    b.g.visible = true;
    const k = Math.min(1, p);
    if (k < 1) {
      const e = k * k * (3 - 2 * k);
      const mx = (b.from.x + b.to.x) / 2, mz = (b.from.z + b.to.z) / 2;
      const lift = 4.2 + b.from.distanceTo(b.to) * 0.22;
      b.g.position.set(
        b.from.x + (b.to.x - b.from.x) * e + Math.sin(e * Math.PI) * (mx - b.to.x) * 0.35,
        b.from.y + (b.to.y - b.from.y) * e + Math.sin(e * Math.PI) * lift,
        b.from.z + (b.to.z - b.from.z) * e + Math.sin(e * Math.PI) * (mz - b.to.z) * 0.35);
      b.g.rotation.y = b.yaw + (1 - e) * 0.9;
      b.card.rotation.z = Math.sin(e * Math.PI) * 0.42;          // the bank of a paper bird
      b.card.rotation.x = -Math.sin(e * Math.PI) * 0.18;
    } else {
      if (!b.landed) { b.landed = true; b.card.rotation.z = 0; b.card.rotation.x = 0; }
      b.g.position.copy(b.to);
      const settle = Math.exp(-(time - b.t0 - b.dur) * 4);
      b.g.rotation.y = b.yaw + Math.sin(time * 0.8 + b.phase) * 0.05 + Math.sin((time - b.t0 - b.dur) * 9) * 0.12 * settle;
      b.g.position.y = b.to.y + Math.sin(time * 1.6 + b.phase) * 0.012;
    }
  }
}

/* ------------------------------------------------------------------ the film: captions, camera, dusk */
const CAPTIONS = [
  [4.2, '一只喜鹊，是<b>无端的忧愁</b>'],
  [8.2, '两只喜鹊，是<b>短暂的欢喜</b>'],
  [12.2, '三只喜鹊，是<b>一个女孩</b>'],
  [16.2, '四只喜鹊，是<b>一个男孩</b>'],
  [20.2, '五只喜鹊，是<b>白银</b>'],
  [24.2, '六只喜鹊，是<b>黄金</b>'],
  [28.2, '七只喜鹊，<b>藏着一个秘密</b>'],
  [32.6, '而这个秘密，<b>永远不说</b>'],
];
const subEl = document.getElementById('sub');
const titleEl = document.getElementById('title');
const setCaption = (html) => { if (!subEl) return; if (!html) { subEl.classList.remove('on'); return; } subEl.innerHTML = html; subEl.classList.add('on'); };

// camera keys: a slow glide that follows the captions, then pulls back for the dusk
const CAM = [
  { t: 0, yaw: -1.6, pitch: 43, dist: 92, tx: 0, ty: 1.2, tz: -5 },
  { t: 9, yaw: 1.2, pitch: 42, dist: 87, tx: 1.5, ty: 1.4, tz: -6 },
  { t: 18, yaw: -1.0, pitch: 42, dist: 85, tx: 3.5, ty: 1.2, tz: -5 },
  { t: 27, yaw: 0.6, pitch: 43, dist: 87, tx: 2.0, ty: 1.1, tz: -4 },
  { t: 36, yaw: 0, pitch: 44, dist: 92, tx: 0, ty: 1.1, tz: -3 },
];
const cam = { yaw: CAM[0].yaw, pitch: CAM[0].pitch, dist: CAM[0].dist, tx: CAM[0].tx, ty: CAM[0].ty, tz: CAM[0].tz };
let manual = false;           // the reader has taken the camera
const camState = { yaw: cam.yaw, pitch: cam.pitch, dist: cam.dist, tx: cam.tx, ty: cam.ty, tz: cam.tz };

function sampleCam(time) {
  const k = CAM;
  if (time <= k[0].t) return { ...k[0] };
  if (time >= k[k.length - 1].t) return { ...k[k.length - 1] };
  let i = 0; while (i < k.length - 2 && time > k[i + 1].t) i++;
  const a = k[i], b = k[i + 1], u = (time - a.t) / (b.t - a.t), e = u * u * (3 - 2 * u);
  const L = (p, q) => p + (q - p) * e;
  return { yaw: L(a.yaw, b.yaw), pitch: L(a.pitch, b.pitch), dist: L(a.dist, b.dist), tx: L(a.tx, b.tx), ty: L(a.ty, b.ty), tz: L(a.tz, b.tz) };
}

let nightOn = false;
function buildFilm() {
  // the world opens with the page: a beat, then the title, then one bird per caption
  H.cue(0.15, () => { setCaption(''); });
  H.cue(1.2, () => titleEl?.classList.add('on'));
  H.cue(4.0, () => titleEl?.classList.remove('on'));
  // the seven magpies land on the green, one per line of the rhyme, in a loose arc across the near middle:
  // the counting is the film, so the birds have to read at this distance
  const PERCH = [[13, 0.05, 8.0], [18, 0.05, 10.2], [23, 0.05, 7.0], [27.5, 0.05, 10.0],
                 [16, 0.05, 3.0], [21, 0.05, 0.5], [26, 0.05, 4.5]];
  const starts = [[-40, 22, 26], [34, 21, 12], [-34, 19, -6], [32, 20, 8], [-30, 18, 20], [26, 19, 22], [-18, 17, 24]];
  CAPTIONS.forEach(([t, html], i) => {
    H.cue(t, () => setCaption(html));
    if (i < 7) makeBird([...PERCH[i], 0], t - 1.4, 1.9, starts[i]);
  });
  H.cue(30.0, () => H.mixMood('day', 'dusk', 0.82));
  H.cue(35.0, () => H.mixMood('dusk'));
  H.cue(38.0, () => setCaption(''));
  H.onStep((time) => {
    updateBirds(time);
    if (!manual) {
      const k = sampleCam(time);
      camState.yaw = k.yaw; camState.pitch = k.pitch; camState.dist = k.dist;
      camState.tx = k.tx; camState.ty = k.ty; camState.tz = k.tz;
    }
  });
  H.onRestart(() => {
    birds.forEach((b) => { b.landed = false; b.g.visible = false; });
    nightOn = false;
    H.mixMood('day');
    const k = CAM[0];
    camState.yaw = k.yaw; camState.pitch = k.pitch; camState.dist = k.dist;
    camState.tx = k.tx; camState.ty = k.ty; camState.tz = k.tz;
    manual = false;
    setCaption('');
    titleEl?.classList.remove('on');   // the 1.2 s cue brings it back: the first second belongs to the book opening
  });
}

/* ------------------------------------------------------------------ camera + input */
H.setCameraController((time, dt, ctx) => {
  const s = camState;
  const yaw = s.yaw * Math.PI / 180, pit = s.pitch * Math.PI / 180;
  ctx.target.set(s.tx, s.ty, s.tz);
  ctx.camera.position.set(
    s.tx + Math.sin(yaw) * Math.cos(pit) * s.dist,
    s.ty + Math.sin(pit) * s.dist,
    s.tz + Math.cos(yaw) * Math.cos(pit) * s.dist);
  ctx.camera.lookAt(ctx.target);
  if (ctx.shadowAt.distanceTo(ctx.target) > 2.5) { ctx.shadowAt.copy(ctx.target); ctx.fitShadow(ctx.lights, ctx.shadowAt); }
});

if (!flags.TEST) {
  buildWorld();
  buildFilm();
  // ---- life: leaves, rooks, smoke, a cat
  const life = createLife({ scene: H.scene, camera: H.camera, heroHeight: H.heroHeight, seed: 77, wind: [0.86, 0.5] });
  life.fallers({ count: 46, cut: 'leaf', colors: [C.leafA, C.leafB, C.leafC, '#8d6a34'], size: [0.18, 0.28], land: 9 });
  life.flock({ size: 4, height: 3.6, colors: ['#2b323a', '#39424c'] });
  // smoke from the chimney tops, as world-space points taken once the world is placed: a nested Object3D emitter
  // reports a rotated local up while the book is still flat, and its puffs then land on the grass
  // smoke from the chimney tops: the emitters are re-read every frame, because a world position taken while the
  // book is still folded flat sits on the ground and its puffs then land on the grass
  const emitters = LIFE.chimneys.filter((e) => e && e.object);
  const chim = emitters.map(() => [0, 0, 0]);
  const smoke = life.puffs({ at: chim.length ? chim : [[0, 6, -18]], perEmitter: 2, life: 4.2, rise: 0.42, size: [0.15, 0.33], colors: [C.smoke, '#e6dbc6'] });
  const chimBox = new H.THREE.Box3();
  H.onStep(() => {
    for (let i = 0; i < chim.length && i < emitters.length; i++) {
      const e = emitters[i];
      // the emitter may be a ridge group at the house origin: take the top of what it holds, not its own origin
      chimBox.setFromObject(e.object);
      chim[i][0] = (chimBox.min.x + chimBox.max.x) * 0.5;
      chim[i][1] = chimBox.max.y + 0.3;
      chim[i][2] = (chimBox.min.z + chimBox.max.z) * 0.5;
    }
  });
  smoke.mesh.visible = false;
  H.cue(2.3, () => { smoke.mesh.visible = true; });
  H.onRestart(() => { smoke.mesh.visible = false; });
  life.setNight(0);
  life.reset(H.target);
  H.onStep((t, dt) => life.update(dt, H.target));
  H.onRestart(() => life.reset(H.target));
  H.cue(31.0, () => life.setNight(0.45));
  H.cue(36.0, () => life.setNight(0.85));
} else {
  // ?test: the material on three cards under the final light and lens
  popup(...gravestone(), { x: 1, z: -1, cross: 'half', yaw: -0.1, scale: 1.4 });
  popup(...treePieces.hedge(), { x: -4.2, z: -2, yaw: 0.1, scale: 0.9, sway: 0.3 });
  { const [pts, paint] = magpie(); const m = makeCard(pts, { ...H.cardOpts(0, 0, 1, null, 1), paint, folds: [] }); m.scale.setScalar(1.6); m.position.set(3.6, 0, 0.4); H.scene.add(m); }
  popup(...stoneWall(), { x: 0, z: 2.2, yaw: 0, scale: 1 });
}

/* ------------------------------------------------------------------ ui */
const btnFold = document.getElementById('btn-fold');
const btnReplay = document.getElementById('btn-replay');
const btnNight = document.getElementById('btn-sound');
let folded = false;
const toggleFold = () => { folded = !folded; H.setOpen(!folded); if (btnFold) btnFold.textContent = folded ? '展 开' : '合 上'; };
btnFold?.addEventListener('click', (e) => { e.stopPropagation(); toggleFold(); });
btnReplay?.addEventListener('click', (e) => { e.stopPropagation(); folded = false; if (btnFold) btnFold.textContent = '合 上'; window.__papercraft?.restart(); });
btnNight?.addEventListener('click', (e) => {
  e.stopPropagation(); nightOn = !nightOn;
  H.mixMood(nightOn ? 'dusk' : 'day');
  if (btnNight) btnNight.textContent = nightOn ? '天 亮' : '入 夜';
});

// drag to look around, a click (no drag) folds the world: the controller owns the camera, so the harness's own
// drag is off and these are the only handlers
let ptr = null, lastX = 0, lastY = 0;
const canvas = H.renderer.domElement;
canvas.addEventListener('pointerdown', (e) => { ptr = { moved: 0 }; lastX = e.clientX; lastY = e.clientY; });
addEventListener('pointermove', (e) => {
  if (!ptr) return;
  const dx = e.clientX - lastX, dy = e.clientY - lastY;
  lastX = e.clientX; lastY = e.clientY;
  ptr.moved += Math.abs(dx) + Math.abs(dy);
  if (ptr.moved > 5) {
    manual = true;
    camState.yaw = Math.max(-26, Math.min(26, camState.yaw - dx * 0.14));
    camState.pitch = Math.max(38, Math.min(56, camState.pitch + dy * 0.1));
  }
});
addEventListener('pointerup', () => {
  if (ptr && ptr.moved < 6) toggleFold();
  ptr = null;
});
canvas.addEventListener('wheel', (e) => {
  e.preventDefault(); manual = true;
  camState.dist = Math.max(34, Math.min(86, camState.dist + e.deltaY * 0.03));
}, { passive: false });

H.start();
document.getElementById('load')?.classList.add('off');
