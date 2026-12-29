// Real 3D models (Leclerc tank, F-22) plus the built-in propeller planes.
// Every function returns null until the files are loaded, so the game can fall back to simple shapes.
const GLB = { tank: null, jet: null };
const PLAYER_TANK = 1.25, FOE_TANK = 1.4, SEAT = [0, 1.15, -9.2];
let ownTank = null, ownJet = null;

const partOf = (root, name) => { let hit = null; root.traverse(o => { if (o.userData.name === name) hit = o; }); return hit; };
const paints = {};
function modelPaint(kind, tint, k) {
  const key = kind + tint + k;
  if (!paints[key]) {
    const m = GLB[kind].paint.clone(), c = new T.Color(tint), top = Math.max(c.r, c.g, c.b) || 1;
    // Mostly the model's own paint, with a hint of the chosen colour.
    m.color.setRGB(...[c.r, c.g, c.b].map(v => (.6 + .4 * v / top) * k));
    paints[key] = m;
  }
  return paints[key];
}

function loadModels(progress) {
  const got = {}, one = (kind, size) => new Promise(done => {
    new T.GLTFLoader().load('models/' + kind + '.glb', g => {
      g.scene.traverse(o => { if (o.isMesh) g.scene.paint = o.material; });
      // The game renders without colour conversion, so the photo textures must match.
      g.scene.paint.map.encoding = T.LinearEncoding;
      g.scene.paint.map.anisotropy = 4;
      GLB[kind] = g.scene; got[kind] = size; progress((got.tank || 0) + (got.jet || 0)); done(true);
    }, e => { got[kind] = Math.min(size, e.loaded / 1e6); progress((got.tank || 0) + (got.jet || 0)); }, () => done(false));
  });
  return Promise.all([one('tank', 5.7), one('jet', 2)]).then(r => r.every(Boolean));
}

// Removes a vertical column from a model so the cockpit fits inside without parts poking through.
function cutColumn(geo, x0, x1, z0, z1) {
  const { position: p, normal: n, uv: u } = geo.attributes, ix = geo.index, out = [];
  const vert = i => [p.getX(i), p.getY(i), p.getZ(i), n.getX(i), n.getY(i), n.getZ(i), u.getX(i), u.getY(i)];
  const split = (poly, axis, at, dir) => {
    const keep = [], rest = [];
    poly.forEach((a, i) => {
      const b = poly[(i + 1) % poly.length], da = (a[axis] - at) * dir, db = (b[axis] - at) * dir;
      (da >= 0 ? keep : rest).push(a);
      if ((da >= 0) !== (db >= 0)) { const t = da / (da - db), m = a.map((v, k) => v + (b[k] - v) * t); keep.push(m); rest.push(m); }
    });
    return [keep, rest];
  };
  for (let t = 0; t < ix.count; t += 3) {
    let poly = [0, 1, 2].map(k => vert(ix.getX(t + k)));
    for (const [axis, at, dir] of [[0, x1, 1], [0, x0, -1], [2, z1, 1], [2, z0, -1]]) {
      const [keep, rest] = split(poly, axis, at, dir);
      for (let i = 1; i + 1 < keep.length; i++) out.push(keep[0], keep[i], keep[i + 1]);
      poly = rest;
      if (poly.length < 3) break;
    }
  }
  const g = new T.BufferGeometry(), put = (name, from, size) => g.setAttribute(name, new T.Float32BufferAttribute(out.flatMap(v => v.slice(from, from + size)), size));
  put('position', 0, 3); put('normal', 3, 3); put('uv', 6, 2);
  return g;
}

// The gun points along +Z. Returns the whole tank with its turret and gun as moving parts.
function tankModel(far, tint, k = 1.6) {
  if (!GLB.tank) return null;
  const s = far ? '_lo' : '', root = partOf(GLB.tank, 'tank' + s).clone(true), m = modelPaint('tank', tint, k);
  root.traverse(o => { if (o.isMesh) o.material = m; });
  return { root, hull: partOf(root, 'hull' + s), turret: partOf(root, 'turret' + s), gun: partOf(root, 'gun' + s) };
}

function hideOwnTank() {
  if (ownTank) { rig.remove(ownTank.top); scene.remove(ownTank.base); }
  ownTank = null;
}
// The turret belongs to the player's seat. The hull stays in the world and follows the driving direction.
function showOwnTank(tint) {
  hideOwnTank();
  const m = tankModel(false, tint);
  if (!m) return;
  const top = new T.Group(), base = new T.Group();
  m.turret.geometry = GLB.cutTurret || (GLB.cutTurret = cutColumn(m.turret.geometry, -.74, .74, -.74, .74));
  m.turret.position.set(0, 0, 0); m.hull.position.z = -.19;
  top.add(m.turret); base.add(m.hull);
  for (const g of [top, base]) g.scale.setScalar(PLAYER_TANK);
  top.position.y = -3.5 + 1.62 * PLAYER_TANK; top.rotation.y = Math.PI;
  rig.add(top); scene.add(base);
  ownTank = { top, base, gun: m.gun, rest: m.gun.position.z };
}

function jetModel(far, tint, k = 1.25) {
  if (!GLB.jet) return null;
  const g = new T.Group(), body = partOf(GLB.jet, far ? 'body_lo' : 'body').clone();
  body.material = modelPaint('jet', tint, k); g.add(body); g.body = body;
  return g;
}
function showOwnJet(parent, tint) {
  ownJet = jetModel(false, tint);
  if (!ownJet) return null;
  const [x, y, z] = SEAT, add = (name, mat) => { const o = partOf(GLB.jet, name).clone(); o.material = mat || ownJet.body.material; ownJet.add(o); return o; };
  ownJet.body.geometry = GLB.cutJet || (GLB.cutJet = cutColumn(ownJet.body.geometry, -.45, .45, z - 1.05, z + 1.1));
  add('canopy', new T.MeshStandardMaterial({ color: 0xffd9a0, transparent: true, opacity: .07, metalness: .9, roughness: .05, side: T.DoubleSide, depthWrite: false }));
  ownJet.gear = add('gear'); ownJet.doors = add('doors');
  ownJet.position.set(-x, -y, -z); parent.add(ownJet);
  return ownJet;
}

// Propeller planes: a turned fuselage, tapered wings, canopy, tail and spinning blades. Nose points along -Z.
function taperedWing(span, root, tip, thick, m) {
  const s = new T.Shape(); s.moveTo(0, -root / 2); s.lineTo(span, -tip / 2); s.quadraticCurveTo(span + tip * .35, 0, span, tip / 2); s.lineTo(0, root / 2);
  const g = new T.ExtrudeGeometry(s, { depth: thick, bevelEnabled: true, bevelSize: thick * .4, bevelThickness: thick * .4, bevelSegments: 2, curveSegments: 6 });
  g.rotateX(Math.PI / 2);
  const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * .2, uv.getY(i) * .2);
  return new T.Mesh(g, m);
}
function propeller(r, m) {
  const g = new T.Group();
  for (let i = 0; i < 3; i++) { const arm = new T.Group(); box(arm, m, r * .13, r, r * .03, 0, r / 2, 0).rotation.y = .5; arm.rotation.z = i * 2.094; g.add(arm); }
  mesh(g, new T.CircleGeometry(r, 28), new T.MeshBasicMaterial({ color: 0x9aa4ac, transparent: true, opacity: .13, side: T.DoubleSide, depthWrite: false }));
  return g;
}
function propPlane(kind, m) {
  const g = new T.Group(), big = kind === 'bomber', bi = kind === 'biplane', dark = std({ color: 0x1b1d1f }), glass = std({ color: 0x22343f, metalness: .9, roughness: .08 });
  const L = big ? 14 : 9, r = big ? 1.05 : .72, span = big ? 10.5 : bi ? 4.6 : 5.6;
  const rings = [[0, .22], [.05, .7], [.14, .95], [.34, 1], [.6, .72], [.85, .34], [1, .1]].map(([t, w]) => new T.Vector2(w * r, t * L - L * .42));
  mesh(g, new T.LatheGeometry(rings, 18), m).rotation.x = Math.PI / 2;
  const wing = (y, z, sp, root, tip) => { for (const k of [-1, 1]) { const w = taperedWing(sp, root, tip, .16, m); if (k < 0) w.rotation.z = Math.PI; w.position.set(0, y, z); if (!bi) w.rotation.z += k * .07; g.add(w); } };
  wing(big ? .3 : -.25, -.7, span, big ? 3.2 : 2.3, big ? 1.5 : bi ? 1.9 : 1);
  if (bi) { wing(1.35, -1, span, 2.1, 1.8); for (const x of [-3, -.6, .6, 3]) for (const z of [-1.5, -.2]) box(g, dark, .07, 1.6, .07, x, .55, z); }
  wing(.15, L * .5, big ? 3.6 : 2, 1.2, .7);
  const fin = taperedWing(big ? 2.4 : 1.5, 1.5, .8, .12, m); fin.rotation.z = Math.PI / 2; fin.position.set(0, .1, L * .5); g.add(fin);
  const top = mesh(g, new T.SphereGeometry(.5, 16, 10), glass, 0, r * .85, big ? -4.2 : -.1); top.scale.set(.85, .8, big ? 1.8 : 1.9);
  g.props = [];
  const engine = (x, y, z, pr) => { const p = propeller(pr, dark); p.position.set(x, y, z); g.add(p); g.props.push(p); mesh(g, new T.ConeGeometry(.22, .5, 14), dark, x, y, z - .2).rotation.x = -Math.PI / 2; };
  if (big) for (const x of [-4.2, 4.2]) { tube(g, m, .42, .6, 3.4, x, .25, -1.8); engine(x, .25, -3.6, 1.7); }
  else engine(0, 0, -L * .42 - .08, 1.5);
  return g;
}
function foePlane(type, era, m) {
  if (type === 'b') return propPlane('bomber', m);
  const jet = era === 2 && jetModel(true, 0xb08a80, 1.1);
  if (jet) { jet.body.position.z = 4; jet.props = []; return jet; }
  return propPlane(era === 0 ? 'biplane' : 'fighter', m);
}
