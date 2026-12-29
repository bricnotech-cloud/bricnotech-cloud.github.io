// Detailed ships, islands, airfield and battlefield scenery, built from simple shapes.
// Loaded before game.js; game.js calls WORLD.init with its helpers.
const WORLD = (() => {
  const T = THREE;
  let U, C = {};
  const init = (u) => { U = u; };

  function mats() {
    if (C.hull) return C;
    const { std, noise, canvas } = U;
    const wakeTex = canvas(128, 256, (g) => {
      const gr = g.createLinearGradient(0, 0, 0, 256);
      gr.addColorStop(0, '#ffffff00'); gr.addColorStop(.4, '#ffffff99'); gr.addColorStop(1, '#ffffff00');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      for (let i = 0; i < 70; i++) { g.fillStyle = '#ffffff' + (10 + (Math.random() * 45 | 0)).toString(16); g.fillRect(Math.random() * 128, Math.random() * 256, 2, 8 + Math.random() * 46); }
    });
    C = {
      hull: std({ map: noise('#6d757d', ['#565d64', '#828a92', '#474d53'], 1, true, true), color: 0xb9c0c6, metalness: .65, roughness: .45 }),
      deck: std({ map: noise('#5a5347', ['#48423a', '#6b6355'], 2, true), metalness: .2, roughness: .85 }),
      steel: std({ map: noise('#7b838a', ['#626a71', '#949ca3'], 1, true, true), metalness: .7, roughness: .4 }),
      dark: std({ color: 0x2a2e33, metalness: .6, roughness: .5 }),
      white: std({ color: 0xd8dde0, metalness: .3, roughness: .6 }),
      glass: new T.MeshBasicMaterial({ color: 0x0d2430 }),
      glow: new T.MeshBasicMaterial({ color: 0xffd9a0 }),
      red: new T.MeshBasicMaterial({ color: 0xff3020 }),
      green: new T.MeshBasicMaterial({ color: 0x38ff78 }),
      wake: new T.MeshBasicMaterial({ map: wakeTex, transparent: true, depthWrite: false, opacity: .7 }),
      sand: std({ color: 0xc9b489, roughness: .95, metalness: 0 }),
      rock: std({ color: 0x6f6a60, roughness: .92 }),
      pine: std({ color: 0x2f5230, roughness: .9 }),
      snow: std({ color: 0xe8eef2, roughness: .85 }),
      wall: std({ map: noise('#8b8074', ['#6a6158', '#a39584'], 1, true) }),
      wood: std({ color: 0x6b4a2c, roughness: .9 }),
      roof: std({ color: 0x7a3524, roughness: .8 }),
      steelWall: std({ map: noise('#8d9297', ['#767b80', '#a3a8ad'], 1, true, true), metalness: .5, roughness: .6 }),
    };
    return C;
  }

  // ---- warship -------------------------------------------------------------
  function ship(g) {
    const c = mats(), { mesh, box, tube } = U;
    box(g, c.hull, 24, 12, 108, 0, 6, -4);
    const bow = mesh(g, new T.ConeGeometry(17, 34, 4), c.hull, 0, 6, -76);
    bow.rotation.set(-Math.PI / 2, Math.PI / 4, 0); bow.scale.set(1, 1, .92);
    box(g, c.hull, 22, 10, 20, 0, 5, 53);
    box(g, c.dark, 24.8, 2.4, 110, 0, 1.2, -4);
    box(g, c.deck, 21, .7, 110, 0, 12.2, -4);
    for (const s of [-1, 1]) {
      box(g, c.hull, .7, 1.5, 108, s * 11.5, 13.1, -4);
      box(g, c.steel, .16, .16, 108, s * 11.5, 14.6, -4);
      for (let z = -50; z < 50; z += 25) box(g, c.steel, .16, 1.4, .16, s * 11.5, 13.8, z);
    }
    // superstructure
    box(g, c.hull, 18, 7, 26, 0, 15.5, -2);
    box(g, c.steel, 19, .6, 27, 0, 19.2, -2);
    box(g, c.hull, 15, 6, 16, 0, 22.2, -2);
    box(g, c.hull, 11, 4.4, 10, 0, 27.2, -2);
    box(g, c.glass, 11.2, 1.4, .35, 0, 27.6, -7.05);
    for (const s of [-1, 1]) box(g, c.glass, .35, 1.2, 7, s * 5.55, 27.6, -2);
    box(g, c.steel, 12, .5, 11, 0, 29.6, -2);
    // mast and spinning radar
    tube(g, c.steel, .3, .3, 18, 0, 39, -1);
    box(g, c.steel, 11, .28, .28, 0, 44, -1);
    box(g, c.steel, 7, .24, .24, 0, 47.5, -1);
    tube(g, c.steel, .22, .22, 4, 0, 49.5, -1);
    const dish = mesh(g, new T.TorusGeometry(2.1, .22, 6, 16, Math.PI), c.white, 0, 51.5, -1);
    dish.rotation.y = Math.PI / 2; g.radar = dish;
    box(g, c.steel, .3, 2.2, .3, 0, 51.5, -1);
    // funnels
    for (const z of [10, 26]) {
      mesh(g, new T.CylinderGeometry(4.1, 4.6, 13, 14), c.hull, 0, 19, z);
      mesh(g, new T.CylinderGeometry(4.7, 4.7, 1.4, 14), c.dark, 0, 25.4, z);
      box(g, c.dark, 7.6, .5, .5, 0, 22.6, z);
    }
    // main turrets
    const turret = (p, z, flip) => {
      const t = new T.Group(); t.position.z = z; if (flip) t.rotation.y = Math.PI; p.add(t);
      mesh(t, new T.CylinderGeometry(5.2, 5.6, 1.8, 12), c.steel, 0, 13.2, 0);
      box(t, c.hull, 9.4, 4.2, 10, 0, 15.8, 0);
      box(t, c.steel, 9.6, .5, 10.2, 0, 17.9, 0);
      for (const x of [-2.2, 2.2]) tube(t, c.steel, .72, .72, 13, x, 16.2, -8.5);
      return t;
    };
    turret(g, -46); turret(g, -26); turret(g, 34, true);
    // AA mounts and close-in guns
    for (const [x, z] of [[-8, 6], [8, 6], [-8, 30], [8, 30]]) {
      mesh(g, new T.CylinderGeometry(2.6, 2.8, 1.4, 10), c.steel, x, 13.4, z);
      box(g, c.hull, 3.4, 1.8, 3.6, x, 15, z);
      for (const s of [-.5, .5]) tube(g, c.dark, .16, .16, 5, x + s, 15.4, z - 4);
    }
    for (const z of [-14, 44]) {
      mesh(g, new T.SphereGeometry(2.4, 10, 6, 0, 6.3, 0, 1.4), c.white, 0, 14.4, z);
      tube(g, c.dark, .2, .2, 4.5, 0, 15.2, z - 3.4);
    }
    // boats, rafts, davits
    for (const s of [-1, 1]) {
      for (const z of [16, 40]) {
        const raft = mesh(g, new T.TorusGeometry(1.5, .45, 6, 10), c.white, s * 8.4, 14.4, z);
        raft.rotation.x = Math.PI / 2;
        tube(g, c.steel, .18, .18, 4, s * 9.6, 16.5, z).rotation.set(0, 0, s * .5);
      }
      const boat = mesh(g, new T.CylinderGeometry(1.2, 1.2, 6, 10), c.white, s * 8.6, 14.6, -30);
      boat.rotation.x = Math.PI / 2; boat.scale.set(1, 1, .7);
    }
    // deck fittings
    for (const z of [-58, -18, 20, 48]) box(g, c.steel, 3.2, .8, 3.2, 0, 12.9, z);
    box(g, c.dark, 4, 2.4, 4, 0, 13.8, 48);
    // bow anchor, chain and jackstaff
    box(g, c.dark, 1.6, 2.6, 1, 0, 9.5, -88);
    tube(g, c.steel, .12, .12, 4, 0, 15.5, -88);
    // nav lights
    mesh(g, new T.SphereGeometry(.55, 8, 6), c.red, -10.6, 20.6, -6);
    mesh(g, new T.SphereGeometry(.55, 8, 6), c.green, 10.6, 20.6, -6);
    mesh(g, new T.SphereGeometry(.5, 8, 6), c.glow, 0, 44.4, -1);
    // wake and bow wave
    const wake = mesh(g, new T.PlaneGeometry(38, 210), c.wake, 0, .45, 112);
    wake.rotation.x = -Math.PI / 2;
    const spray = mesh(g, new T.ConeGeometry(9, 26, 8, 1, true), c.wake, 0, 3, -78);
    spray.rotation.x = -Math.PI / 2; spray.scale.set(1, 1, .8);
    return g;
  }

  // ---- islands -------------------------------------------------------------
  function island(x, z, s) {
    const c = mats(), { mesh } = U, g = new T.Group();
    mesh(g, new T.CylinderGeometry(s * 1.02, s * 1.38, 5 + s * .06, 10), c.sand, 0, 2.4, 0);
    const base = 4 + s * .06;
    mesh(g, new T.CylinderGeometry(s * .72, s * .95, 6 + s * .1, 9), c.rock, 0, base + 2, 0);
    const hills = 2 + (Math.random() * 3 | 0);
    for (let i = 0; i < hills; i++) {
      const a = Math.random() * 6.28, d = Math.random() * s * .4, h = s * (.4 + Math.random() * .7);
      const p = mesh(g, new T.ConeGeometry(s * (.3 + Math.random() * .2), h, 5 + (Math.random() * 4 | 0)), Math.random() < .3 ? c.snow : c.rock, Math.cos(a) * d, base + h / 2, Math.sin(a) * d);
      p.rotation.y = Math.random() * 3;
    }
    const n = Math.max(8, s * .5 | 0), trees = new T.InstancedMesh(new T.ConeGeometry(s * .05, s * .24, 6), c.pine, n), o = new T.Object3D();
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, d = Math.random() * s * .8, sc = .6 + Math.random() * .9;
      o.position.set(Math.cos(a) * d, base + s * .13 * sc, Math.sin(a) * d);
      o.scale.setScalar(sc); o.rotation.set(0, Math.random() * 3, 0); o.updateMatrix();
      trees.setMatrixAt(i, o.matrix);
    }
    trees.instanceMatrix.needsUpdate = true; g.add(trees);
    for (let i = 0; i < 5; i++) {
      const a = Math.random() * 6.28, r = s * (1 + Math.random() * .1);
      mesh(g, new T.DodecahedronGeometry(s * .05 + Math.random() * s * .06), c.rock, Math.cos(a) * r, 2, Math.sin(a) * r);
    }
    g.position.set(x, 0, z); U.scene.add(g); return g;
  }

  function archipelago(scene, far) {
    let n = 0;
    for (let i = 0; i < 60 && n < 17; i++) {
      const a = Math.random() * 6.28, d = 900 + Math.random() * 2300, x = Math.cos(a) * d, z = Math.sin(a) * d;
      if (Math.abs(x) < 470 && z > 1000) continue;
      if (Math.abs(x) < 320 && Math.abs(z) < 460) continue;
      island(x, z, 55 + Math.random() * 170); n++;
    }
    if (far) far();
  }

  // ---- airfield ------------------------------------------------------------
  function airbase(scene) {
    const c = mats(), { mesh, box } = U, g = new T.Group(); scene.add(g);
    const hangar = (x, z) => {
      box(g, c.steelWall, 46, 20, 58, x, 14, z);
      const roof = mesh(g, new T.CylinderGeometry(30, 30, 58, 14, 1, false, 0, Math.PI), c.steelWall, x, 24, z);
      roof.rotation.set(0, Math.PI / 2, Math.PI / 2);
      box(g, c.dark, 1, 16, 42, x + 23, 12, z);
      box(g, c.dark, 10, .4, 44, x + 24, 5, z);
    };
    for (const z of [1470, 1700, 1930]) hangar(-118, z);
    // control tower
    box(g, c.steelWall, 15, 30, 15, 120, 19, 1560);
    box(g, c.glass, 17, 7, 17, 120, 37, 1560);
    box(g, c.steelWall, 18, 1, 18, 120, 41, 1560);
    mesh(g, new T.CylinderGeometry(.3, .3, 14, 6), c.steel, 120, 48, 1560);
    mesh(g, new T.SphereGeometry(.9, 8, 6), c.red, 120, 55, 1560);
    // fuel farm
    for (const z of [1720, 1790]) {
      mesh(g, new T.CylinderGeometry(15, 15, 18, 16), c.white, 128, 13, z);
      mesh(g, new T.CylinderGeometry(15.4, 15.4, 1, 16), c.steel, 128, 22.5, z);
    }
    // sandbag bunkers, crates, jeeps and a windsock
    for (const [x, z] of [[-80, 1360], [80, 1380], [-86, 2620], [86, 2640]]) {
      for (let i = 0; i < 5; i++) for (let k = 0; k < 2; k++) box(g, c.sand, 4, 2, 3, x + i * 4 - 8, 5 + k * 2, z + k * .4);
    }
    for (const [x, z] of [[-70, 1300], [70, 1300], [-72, 2680]]) {
      box(g, c.wood, 4, 4, 4, x, 6, z);
      box(g, c.wood, 3.4, 3.4, 3.4, x + 4.4, 5.7, z + 1);
    }
    for (const [x, z] of [[-60, 1450], [60, 2100], [-60, 2350]]) {
      box(g, c.steelWall, 8, 4, 14, x, 6, z);
      box(g, c.dark, 7.6, 2, 7, x, 10, z);
      for (const s of [-1, 1]) for (const d of [-1, 1]) mesh(g, new T.CylinderGeometry(2.2, 2.2, 1.6, 10), c.dark, x + s * 4.2, 2.2, z + d * 4).rotation.z = Math.PI / 2;
    }
    mesh(g, new T.CylinderGeometry(.4, .4, 22, 6), c.steel, -70, 15, 2100);
    const sock = mesh(g, new T.ConeGeometry(4, 12, 8, 1, true), c.roof, -63, 24, 2100);
    sock.rotation.z = -Math.PI / 2;
    // runway edge lights
    const lights = new T.InstancedMesh(new T.SphereGeometry(1.1, 6, 5), c.glow, 64), o = new T.Object3D();
    let i = 0;
    for (let z = 1320; z < 2700 && i < 64; z += 44) for (const s of [-1, 1]) { o.position.set(s * 27, 5, z); o.updateMatrix(); lights.setMatrixAt(i++, o.matrix); }
    g.add(lights);
  }

  // ---- battlefield scenery -------------------------------------------------
  function mapDetail(field, i) {
    const c = mats(), { mesh, box } = U, blocks = [];
    const snow = i == 2, rock = std({ map: U.noise('#8a7f70', ['#6d6357', '#a2937f'], 1, true) }), pine = std({ color: snow ? 0x3a5044 : 0x2c4a28 });
    const leaf = std({ color: snow ? 0x5a6b58 : 0x3f6a2c }), wall = c.wall, roof = snow ? std({ color: 0xd8dde2 }) : c.roof;
    const house = (x, z, w, h, d) => {
      box(field, wall, w, h, d, x, 4 + h / 2, z);
      const r = mesh(field, new T.ConeGeometry(Math.max(w, d) * .78, h * .8, 4), roof, x, 4 + h + h * .4, z);
      r.rotation.y = Math.PI / 4;
      box(field, c.dark, 1, 2, .1, x, 5, z + d / 2 + .05);
      for (const s of [-1, 1]) box(field, c.glass, w * .2, h * .22, .12, x + s * w * .26, 4 + h * .62, z + d / 2 + .05);
      box(field, c.dark, 1.1, 1.8, 1.1, x + w * .28, 4 + h + h * .8, z - d * .2);
    };
    for (let k = 0; k < 150; k++) {
      const x = 20000 + U.R(1650), z = U.R(1700);
      if (Math.abs(x - 20000) < 40 && z > 250) continue;
      if (Math.abs(x - 20000) < 26) continue;
      if (Math.hypot(x - 20000, z - 500) < 70) continue;
      if (Math.hypot(x - 20090, z - 330) < 70) continue;
      let r = 6;
      if (i == 3) {
        if (k % 3 == 0) { const w = 12 + Math.random() * 8; house(x, z, w, 8 + Math.random() * 8, w * .8); r = w * .8; }
        else if (k % 3 == 1) { const h = 6 + Math.random() * 18; box(field, wall, 14, h, 10, x, 4 + h / 2, z); r = 9; if (Math.random() < .5) mesh(field, new T.BoxGeometry(6, 4, 5), wall, x + 9, 6, z + 6); }
        else { for (let j = 0; j < 4; j++) box(field, c.wood, .4, 2.4, 14, x + j * 3.4, 5.2, z); r = 8; }
      } else if (i == 1) {
        if (k % 4 == 0) { const h = 14 + Math.random() * 34; mesh(field, new T.CylinderGeometry(9 + Math.random() * 6, 14, h, 7), rock, x, 4 + h / 2, z); r = 13; }
        else if (k % 4 == 1) { r = 4 + Math.random() * 9; const b = mesh(field, new T.DodecahedronGeometry(r), rock, x, 4 + r * .4, z); b.rotation.set(Math.random(), Math.random() * 3, Math.random()); }
        else if (k % 4 == 2) { mesh(field, new T.CylinderGeometry(.6, 1.2, 12, 6), c.wood, x, 10, z); for (let j = 0; j < 3; j++) box(field, c.wood, 5 - j, .5, .5, x + (j - 1) * 1.5, 13 + j * 2, z); r = 4; }
        else { box(field, c.sand, 8, 2.4, 3, x, 5.2, z); box(field, c.sand, 6, 2.4, 3, x + 1, 7.4, z); r = 7; }
      } else {
        if (k % 5 == 0) { const w = 14, h = 8; house(x, z, w, h, w * .8); r = w * .8; }
        else if (k % 7 == 0) { for (let j = 0; j < 5; j++) box(field, c.wood, .35, 2.2, 16, x + j * 3.6, 5.1, z); r = 9; }
        else if (Math.random() < .55) {
          const h = 14 + Math.random() * 8;
          mesh(field, new T.ConeGeometry(4.5, h, 7), pine, x, 4 + h / 2, z);
          mesh(field, new T.CylinderGeometry(.7, .9, 4, 6), c.wood, x, 6, z);
          r = 4;
        } else {
          const h = 12 + Math.random() * 8;
          mesh(field, new T.CylinderGeometry(.9, 1.2, h * .5, 6), c.wood, x, 4 + h * .25, z);
          mesh(field, new T.SphereGeometry(h * .32, 8, 6), leaf, x, 4 + h * .68, z);
          r = 5;
        }
      }
      if (snow && r > 7) mesh(field, new T.ConeGeometry(r * .9, 2.4, 7), c.snow, x, 4 + r, z);
      blocks.push([x, z, r + 3]);
    }
    // low grass tufts, cheap and instanced
    const tufts = new T.InstancedMesh(new T.ConeGeometry(1.4, 3, 4), snow ? c.snow : leaf, 400), o = new T.Object3D();
    for (let k = 0; k < 400; k++) {
      o.position.set(20000 + U.R(1900), 5, U.R(1900)); o.scale.setScalar(.5 + Math.random()); o.rotation.y = Math.random() * 3; o.updateMatrix();
      tufts.setMatrixAt(k, o.matrix);
    }
    tufts.instanceMatrix.needsUpdate = true; field.add(tufts);
    return blocks;
  }

  return { init, ship, archipelago, airbase, mapDetail };
})();
