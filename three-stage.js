const ThreeStage = (() => {
  let scene, camera, renderer, playerGroup, cloakMat, hatMat, trimMat, magicCircle, rollPlazaRing;
  let accessoryCrown, accessoryWings, accessoryHalo, bagMesh, glassesGroup;
  let catGroup, leftLeg, rightLeg, leftArm, rightArm;

  let darkMageGroup = null;
  const playerShots = [];
  const enemyShots = [];
  const fogShots = [];

  const npcData = [], students = [], colliders = [], boxColliders = [], floatingBooks = [];
  const worldBounds = 96, playerRadius = 0.78, playerWorld = { x: 0, z: 11.5 };
  let movePhase = 0, endingMode = null;

  // 全部避開主幹道 (x=0 或 z=0)，並補滿四個角落
  const BUILDINGS = [
    { x: -28, z: -32, w: 12, d: 10, h: 6.8, wall: 0xfef3c7, roof: 0x7c3aed },
    { x: 28,  z: -32, w: 12, d: 10, h: 7.0, wall: 0xdbeafe, roof: 0x2563eb },
    { x: -28, z: 32,  w: 12, d: 10, h: 6.6, wall: 0xfce7f3, roof: 0xdb2777 },
    { x: 28,  z: 32,  w: 12, d: 10, h: 6.9, wall: 0xdcfce7, roof: 0x059669 },
    { x: -28, z: -62, w: 14, d: 9,  h: 8.2, wall: 0xfde68a, roof: 0xb45309 },
    { x: 28,  z: -62, w: 14, d: 9,  h: 8.2, wall: 0xe0e7ff, roof: 0x4338ca },
    { x: -28, z: 62,  w: 14, d: 9,  h: 7.5, wall: 0xe0f2fe, roof: 0x0284c7 },
    { x: 28,  z: 62,  w: 14, d: 9,  h: 7.5, wall: 0xfef3c7, roof: 0xd97706 },
    { x: -60, z: -24, w: 10, d: 12, h: 6.2, wall: 0xede9fe, roof: 0x6d28d9 },
    { x: 60,  z: 24,  w: 10, d: 12, h: 6.2, wall: 0xffedd5, roof: 0xea580c },
    // 四角地標建築（不再留白）
    { x: -74, z: -74, w: 15, d: 13, h: 8.8, wall: 0xfef9c3, roof: 0xca8a04 },
    { x: 74,  z: -74, w: 15, d: 13, h: 8.8, wall: 0xf3e8ff, roof: 0x9333ea },
    { x: -74, z: 74,  w: 15, d: 13, h: 8.8, wall: 0xccfbf1, roof: 0x0d9488 },
    { x: 74,  z: 74,  w: 15, d: 13, h: 8.8, wall: 0xffe4e6, roof: 0xe11d48 }
  ];

  function addCollider(x, z, r) { colliders.push({ x, z, r }); }
  function addBoxCollider(x, z, w, d) {
    boxColliders.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  }

  function makePlayerRig() {
    const group = new THREE.Group();
    cloakMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.42 });
    const headMat = new THREE.MeshStandardMaterial({ color: 0xffe4c4, roughness: 0.55 });
    hatMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.38 });
    trimMat = new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0x78350f, roughness: 0.3 });
    const limbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.65 });

    const body = new THREE.Mesh(new THREE.SphereGeometry(0.6, 16, 16), cloakMat);
    body.scale.set(1.06, 1.16, 0.94); body.position.y = 0.95; group.add(body);
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.09, 8, 18), trimMat);
    scarf.rotation.x = Math.PI / 2; scarf.position.y = 1.44; group.add(scarf);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 16, 16), headMat);
    head.position.y = 1.78; group.add(head);

    glassesGroup = new THREE.Group();
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.5, roughness: 0.2 });
    const lensL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.14, 0.06), frameMat); lensL.position.set(-0.16, 1.82, 0.43);
    const lensR = lensL.clone(); lensR.position.x = 0.16;
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.06), frameMat); bridge.position.set(0, 1.82, 0.43);
    glassesGroup.add(lensL, lensR, bridge); glassesGroup.visible = false; group.add(glassesGroup);

    bagMesh = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.72, 0.34), new THREE.MeshStandardMaterial({ color: 0x92400e }));
    bagMesh.position.set(0, 1.02, -0.56); group.add(bagMesh);

    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.66, 0.66, 0.09, 16), hatMat); brim.position.y = 2.08;
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.45, 1.0, 12), hatMat); cone.position.y = 2.55;
    group.add(brim, cone);

    const armGeo = new THREE.CylinderGeometry(0.12, 0.12, 0.58, 8);
    const legGeo = new THREE.CylinderGeometry(0.14, 0.14, 0.58, 8);
    leftArm = new THREE.Mesh(armGeo, limbMat); leftArm.position.set(-0.62, 1.0, 0);
    rightArm = new THREE.Mesh(armGeo, limbMat); rightArm.position.set(0.62, 1.0, 0);
    leftLeg = new THREE.Mesh(legGeo, limbMat); leftLeg.position.set(-0.23, 0.3, 0);
    rightLeg = new THREE.Mesh(legGeo, limbMat); rightLeg.position.set(0.23, 0.3, 0);
    group.add(leftArm, rightArm, leftLeg, rightLeg);

    accessoryCrown = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.42, 5), trimMat); accessoryCrown.position.set(0, 3.22, 0); group.add(accessoryCrown);
    accessoryWings = new THREE.Group();
    const wingMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xf472b6 });
    const wL = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.14, 0.45), wingMat); wL.position.set(-0.85, 1.35, -0.35); wL.rotation.z = 0.35;
    const wR = wL.clone(); wR.position.x = 0.85; wR.rotation.z = -0.35;
    accessoryWings.add(wL, wR); accessoryWings.visible = false; group.add(accessoryWings);
    accessoryHalo = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.06, 8, 24), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0x34d399 }));
    accessoryHalo.rotation.x = Math.PI / 2; accessoryHalo.position.set(0, 2.55, 0); accessoryHalo.visible = false; group.add(accessoryHalo);
    return group;
  }

  function makeDarkMageRig() {
    const g = new THREE.Group();
    const robe = new THREE.Mesh(new THREE.ConeGeometry(1.15, 2.7, 10), new THREE.MeshStandardMaterial({ color: 0x1e1b4b, emissive: 0x4c1d95 }));
    robe.position.y = 1.35;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 14), new THREE.MeshStandardMaterial({ color: 0x312e81 }));
    head.position.y = 2.85;
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    eye.position.set(0, 2.88, 0.46);
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.6, 8), new THREE.MeshStandardMaterial({ color: 0x090d1a }));
    hat.position.y = 3.95;
    g.add(robe, head, eye, hat);
    return g;
  }

  function makeEggRollSignTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 128;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#1e3a8a'; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 8; ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = '#fef08a'; ctx.font = 'bold 48px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('淡江書卷廣場', c.width / 2, c.height / 2 + 2);
    return new THREE.CanvasTexture(c);
  }

  function addCabinWithQuestioner(q, idx) {
    const cabin = new THREE.Group();
    const logMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.82 });
    const roofMat = new THREE.MeshStandardMaterial({ color: q.threeHex, roughness: 0.55 });

    const backWall = new THREE.Mesh(new THREE.BoxGeometry(6.4, 3.2, 0.35), logMat); backWall.position.set(0, 1.6, -2.8);
    const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.2, 5.8), logMat); leftWall.position.set(-3.0, 1.6, 0);
    const rightWall = leftWall.clone(); rightWall.position.x = 3.0;
    const frontLeft = new THREE.Mesh(new THREE.BoxGeometry(1.3, 3.2, 0.35), logMat); frontLeft.position.set(-2.45, 1.6, 2.8);
    const frontRight = frontLeft.clone(); frontRight.position.x = 2.45;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.65, 0.35), logMat); lintel.position.set(0, 2.88, 2.8);
    const roof = new THREE.Mesh(new THREE.ConeGeometry(5.2, 2.3, 4), roofMat); roof.position.set(0, 4.35, 0); roof.rotation.y = Math.PI / 4;

    const chairSeat = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.18, 1.0), new THREE.MeshStandardMaterial({ color: 0x78350f }));
    chairSeat.position.set(0, 0.75, -1.1);
    cabin.add(backWall, leftWall, rightWall, frontLeft, frontRight, lintel, roof, chairSeat);
    cabin.position.set(q.worldPos.x, 0, q.worldPos.z); scene.add(cabin);

    const wx = q.worldPos.x, wz = q.worldPos.z;
    addBoxCollider(wx, wz - 2.8, 6.4, 0.45);
    addBoxCollider(wx - 3.0, wz, 0.45, 5.8);
    addBoxCollider(wx + 3.0, wz, 0.45, 5.8);
    addBoxCollider(wx - 2.45, wz + 2.8, 1.35, 0.45);
    addBoxCollider(wx + 2.45, wz + 2.8, 1.35, 0.45);

    const npc = new THREE.Group();
    const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.68, 1.05, 12), new THREE.MeshStandardMaterial({ color: q.threeHex })); robe.position.y = 0.55;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.45, 14, 14), new THREE.MeshStandardMaterial({ color: 0xffe4c4 })); head.position.y = 1.42;
    const hat = new THREE.Mesh(new THREE.ConeGeometry(0.55, 0.85, 10), new THREE.MeshStandardMaterial({ color: 0xfde047 })); hat.position.y = 2.05;
    npc.add(robe, head, hat); npc.position.set(wx, 0.75, wz - 1.1); scene.add(npc);
    npcData.push({ group: npc, baseY: 0.75, idx, worldX: wx, worldZ: wz - 1.1 });
    addCollider(wx, wz - 1.1, 0.85);
  }

  function makeStudentRig(bodyHex) {
    const group = new THREE.Group(), mat = new THREE.MeshStandardMaterial({ color: bodyHex, roughness: 0.6 });
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffe4c4 })); head.position.y = 1.42;
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.76, 10), mat); body.position.y = 0.84;
    const bag = new THREE.Mesh(new THREE.BoxGeometry(0.44, 0.5, 0.24), new THREE.MeshStandardMaterial({ color: 0x78350f })); bag.position.set(0, 0.88, -0.36);
    const lLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.48, 8), new THREE.MeshStandardMaterial({ color: 0x334155 })); lLeg.position.set(-0.15, 0.24, 0);
    const rLeg = lLeg.clone(); rLeg.position.x = 0.15;
    group.add(head, body, bag, lLeg, rLeg); return { group, lLeg, rLeg };
  }

  function makeHintCat() {
    const cat = new THREE.Group(), furMat = new THREE.MeshStandardMaterial({ color: 0xfffbeb, roughness: 0.5 }), earMat = new THREE.MeshStandardMaterial({ color: 0xfdba74, roughness: 0.5 });
    const body = new THREE.Mesh(new THREE.SphereGeometry(0.36, 12, 12), furMat); body.scale.set(1.15, 0.9, 1.25);
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 12), furMat); head.position.set(0, 0.3, 0.18);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.26, 5), earMat); earL.position.set(-0.17, 0.55, 0.16);
    const earR = earL.clone(); earR.position.x = 0.17;
    const tail = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.58, 6), earMat); tail.position.set(0, 0.22, -0.45); tail.rotation.x = 0.8;
    cat.add(body, head, earL, earR, tail); return cat;
  }

  function addTree(x, z, s = 1) {
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.0, 8), new THREE.MeshStandardMaterial({ color: 0x854d0e })); trunk.position.y = 1.0;
    const c1 = new THREE.Mesh(new THREE.SphereGeometry(1.4, 10, 10), new THREE.MeshStandardMaterial({ color: 0x4ade80 })); c1.position.y = 2.7;
    t.add(trunk, c1); t.position.set(x, 0, z); t.scale.setScalar(s); scene.add(t); addCollider(x, z, 1.2 * s);
  }

  function addCornerPavilion(x, z, hex) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(6.2, 6.6, 0.5, 8), new THREE.MeshStandardMaterial({ color: 0xfef3c7 })); base.position.y = 0.25;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(7.2, 3.6, 8), new THREE.MeshStandardMaterial({ color: hex })); roof.position.y = 6.2;
    const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(1.25), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: hex })); beacon.position.y = 9.4;
    g.add(base, roof, beacon);
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2 + Math.PI / 4;
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 4.4, 8), new THREE.MeshStandardMaterial({ color: 0xffffff }));
      p.position.set(Math.cos(a) * 4.5, 2.4, Math.sin(a) * 4.5); g.add(p);
    }
    g.position.set(x, 0, z); scene.add(g); addCollider(x, z, 5.8);
  }

  function init() {
    const container = document.getElementById('three-layer');
    scene = new THREE.Scene(); scene.background = new THREE.Color(0xc4b5fd); scene.fog = new THREE.FogExp2(0xc4b5fd, 0.0046);
    camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 480);
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight); renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xfffbeb, 0x6d28d9, 1.45));
    const sun = new THREE.DirectionalLight(0xfef08a, 1.35); sun.position.set(45, 65, 35); scene.add(sun);

    const lawn = new THREE.Mesh(new THREE.BoxGeometry(224, 1.0, 224), new THREE.MeshStandardMaterial({ color: 0x86efac, roughness: 0.88 })); lawn.position.y = -0.55; scene.add(lawn);
    const pathMat = new THREE.MeshStandardMaterial({ color: 0xf5d0fe, roughness: 0.6 });
    const pNS = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 200), pathMat); pNS.rotation.x = -Math.PI / 2; pNS.position.y = 0.08;
    const pEW = new THREE.Mesh(new THREE.PlaneGeometry(200, 6.2), pathMat); pEW.rotation.x = -Math.PI / 2; pEW.position.y = 0.08;
    scene.add(pNS, pEW);

    const rollGroup = new THREE.Group();
    const baseDisk = new THREE.Mesh(new THREE.CylinderGeometry(11.8, 12.4, 0.45, 48), new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.72 }));
    baseDisk.position.y = 0.22; rollGroup.add(baseDisk);

    const scrollColors = [0xe2e8f0, 0xf1f5f9, 0xcbd5e1, 0x94a3b8];
    const scrollHeights = [2.6, 3.4, 2.2, 3.0];
    for (let i = 0; i < 4; i++) {
      const startAngle = (i * Math.PI) / 2 + 0.22, arcLength = Math.PI * 0.36, h = scrollHeights[i], segs = 7;
      for (let s = 0; s < segs; s++) {
        const t = s / (segs - 1), angle = startAngle + t * arcLength, radius = 4.2 + t * 2.1;
        const segH = h * (0.72 + 0.28 * Math.sin(t * Math.PI));
        const panel = new THREE.Mesh(new THREE.BoxGeometry(1.45, segH, 0.36), new THREE.MeshStandardMaterial({ color: scrollColors[i], roughness: 0.58 }));
        const px = Math.cos(angle) * radius, pz = Math.sin(angle) * radius;
        panel.position.set(px, segH / 2 + 0.4, pz); panel.rotation.y = -angle + Math.PI / 2;
        rollGroup.add(panel); if (s % 2 === 0) addCollider(px, pz, 0.85);
      }
      const stepAngle = startAngle + arcLength * 0.5;
      const step = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.55, 1.3), new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.75 }));
      const sx = Math.cos(stepAngle) * 8.4, sz = Math.sin(stepAngle) * 8.4;
      step.position.set(sx, 0.55, sz); step.rotation.y = -stepAngle + Math.PI / 2;
      rollGroup.add(step); addCollider(sx, sz, 1.25);
    }

    rollPlazaRing = new THREE.Mesh(new THREE.TorusGeometry(9.8, 0.22, 12, 48), new THREE.MeshStandardMaterial({ color: 0x2563eb, emissive: 0x1d4ed8 }));
    rollPlazaRing.rotation.x = Math.PI / 2; rollPlazaRing.position.y = 0.52; rollGroup.add(rollPlazaRing);

    magicCircle = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.14, 10, 36), new THREE.MeshStandardMaterial({ color: 0xfde047, emissive: 0xb45309 }));
    magicCircle.rotation.x = Math.PI / 2; magicCircle.position.y = 3.85; rollGroup.add(magicCircle);

    const signPlane = new THREE.Mesh(new THREE.BoxGeometry(6.8, 1.5, 0.3), new THREE.MeshStandardMaterial({ map: makeEggRollSignTexture() }));
    signPlane.position.set(0, 5.1, 0); rollGroup.add(signPlane);
    scene.add(rollGroup); addCollider(0, 0, 3.2);

    const doorMat = new THREE.MeshStandardMaterial({ color: 0x451a03 });
    BUILDINGS.forEach((b) => {
      const bGroup = new THREE.Group();
      const wall = new THREE.Mesh(new THREE.BoxGeometry(b.w, b.h, b.d), new THREE.MeshStandardMaterial({ color: b.wall, roughness: 0.65 })); wall.position.y = b.h / 2;
      const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(b.w, b.d) * 0.72, 3.2, 4), new THREE.MeshStandardMaterial({ color: b.roof, roughness: 0.5 })); roof.position.y = b.h + 1.6; roof.rotation.y = Math.PI / 4;
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.2, 3.0, 0.35), doorMat); door.position.set(0, 1.5, b.d / 2 + 0.1);
      bGroup.add(wall, roof, door); bGroup.position.set(b.x, 0, b.z); scene.add(bGroup); addBoxCollider(b.x, b.z, b.w, b.d);
    });

    // 四角涼亭地標
    addCornerPavilion(-86, -86, 0xfbbf24);
    addCornerPavilion(86, -86, 0x38bdf8);
    addCornerPavilion(-86, 86, 0x4ade80);
    addCornerPavilion(86, 86, 0xf472b6);

    const wallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.65 });
    for (let i = -102; i <= 102; i += 14.5) {
      const nW = new THREE.Mesh(new THREE.BoxGeometry(12.8, 5.5, 2.0), wallMat); nW.position.set(i, 2.75, -104);
      const sW = nW.clone(); sW.position.z = 104;
      const wW = new THREE.Mesh(new THREE.BoxGeometry(2.0, 5.5, 12.8), wallMat); wW.position.set(-104, 2.75, i);
      const eW = wW.clone(); eW.position.x = 104;
      scene.add(nW, sW, wW, eW);
    }

    for (let i = -84; i <= 84; i += 18) {
      if (Math.abs(i) > 12) { addTree(i, -14, 1.15); addTree(i, 14, 1.1); addTree(-14, i, 1.05); addTree(14, i, 1.05); }
    }

    const bookColors = [0xf472b6, 0x38bdf8, 0xfde047, 0x4ade80];
    for (let i = 0; i < 48; i++) {
      const book = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.2, 1.4), new THREE.MeshStandardMaterial({ color: bookColors[i % bookColors.length], emissive: 0x3b0764 }));
      const a = (i / 48) * Math.PI * 2, r = 24 + (i % 4) * 18;
      book.position.set(Math.cos(a) * r, 4.2 + (i % 3) * 1.1, Math.sin(a) * r);
      scene.add(book); floatingBooks.push({ mesh: book, angle: a, radius: r, baseY: book.position.y });
    }

    playerGroup = makePlayerRig(); scene.add(playerGroup);
    catGroup = makeHintCat(); catGroup.position.set(-1.8, 0.55, 1.6); scene.add(catGroup);
    QUESTIONERS.forEach((q, i) => addCabinWithQuestioner(q, i));

    const studentColors = [0xf472b6, 0x60a5fa, 0xfbbf24, 0x34d399, 0xc084fc, 0xfb923c];
    for (let s = 0; s < 56; s++) {
      const rig = makeStudentRig(studentColors[s % studentColors.length]);
      const startB = BUILDINGS[s % BUILDINGS.length], targetB = BUILDINGS[(s + 4) % BUILDINGS.length];
      rig.group.position.set(startB.x, 0, startB.z + startB.d / 2 + 1.2); scene.add(rig.group);
      students.push({
        ...rig,
        from: { x: startB.x, z: startB.z + startB.d / 2 + 1.2 },
        to: { x: targetB.x, z: targetB.z + targetB.d / 2 + 1.2 },
        progress: (s * 0.07) % 1, insideTimer: 0
      });
    }

    window.addEventListener('resize', onResize); animate();
  }

  function onResize() {
    if (!renderer || !camera) return;
    camera.aspect = window.innerWidth / window.innerHeight; camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  }

  function setOutfit(outfit) {
    if (cloakMat) cloakMat.color.setHex(outfit.threeHex); if (hatMat) hatMat.color.setHex(outfit.threeHex);
    if (bagMesh) bagMesh.visible = Boolean(outfit.bag); if (glassesGroup) glassesGroup.visible = Boolean(outfit.glasses);
    if (accessoryCrown) accessoryCrown.visible = outfit.accessory === 'crown';
    if (accessoryWings) accessoryWings.visible = outfit.accessory === 'wings';
    if (accessoryHalo) accessoryHalo.visible = outfit.accessory === 'halo';
  }

  function resolveEntityCollisions(pos, radius) {
    pos.x = Math.max(-worldBounds, Math.min(worldBounds, pos.x));
    pos.z = Math.max(-worldBounds, Math.min(worldBounds, pos.z));
    for (const c of colliders) {
      const dx = pos.x - c.x, dz = pos.z - c.z, dist = Math.hypot(dx, dz), minDist = radius + c.r;
      if (dist < minDist && dist > 0.0001) { pos.x = c.x + (dx / dist) * minDist; pos.z = c.z + (dz / dist) * minDist; }
    }
    for (const b of boxColliders) {
      const cx = Math.max(b.minX, Math.min(pos.x, b.maxX)), cz = Math.max(b.minZ, Math.min(pos.z, b.maxZ));
      const dx = pos.x - cx, dz = pos.z - cz, dist = Math.hypot(dx, dz);
      if (dist < radius) {
        if (dist > 0.0001) { pos.x = cx + (dx / dist) * radius; pos.z = cz + (dz / dist) * radius; }
        else pos.z = b.maxZ + radius;
      }
    }
  }

  function resolveCollisions(pos) {
    resolveEntityCollisions(pos, playerRadius);
    if (darkMageGroup) {
      const dx = pos.x - darkMageGroup.position.x, dz = pos.z - darkMageGroup.position.z;
      const dist = Math.hypot(dx, dz), minDist = playerRadius + 1.15;
      if (dist < minDist && dist > 0.0001) { pos.x = darkMageGroup.position.x + (dx / dist) * minDist; pos.z = darkMageGroup.position.z + (dz / dist) * minDist; }
    }
  }

  function movePlayerBy(dx, dz, speed = 0.62) {
    const steps = 3, sx = (dx * speed) / steps, sz = (dz * speed) / steps;
    for (let i = 0; i < steps; i++) { playerWorld.x += sx; playerWorld.z += sz; resolveCollisions(playerWorld); }
    return { ...playerWorld };
  }

  function stepOutOfCabin(npcIndex) {
    const q = QUESTIONERS[npcIndex]; if (!q) return;
    playerWorld.x = q.worldPos.x; playerWorld.z = q.worldPos.z + 4.8; resolveCollisions(playerWorld);
  }

  function resetPlayerWorld() {
    playerWorld.x = 0; playerWorld.z = 11.5;
    if (playerGroup) playerGroup.position.set(0, 0, 11.5);
    clearDarkMage(); clearFogShots();
  }

  function spawnDarkMage() {
    clearDarkMage(); darkMageGroup = makeDarkMageRig();
    const target = { x: playerWorld.x, z: playerWorld.z - 11 };
    resolveEntityCollisions(target, 1.15); darkMageGroup.position.set(target.x, 0, target.z); scene.add(darkMageGroup);
  }

  function clearDarkMage() {
    if (darkMageGroup) { scene.remove(darkMageGroup); darkMageGroup = null; }
    [...playerShots, ...enemyShots].forEach((s) => scene.remove(s.mesh));
    playerShots.length = 0; enemyShots.length = 0;
  }

  function spawnFogOrb() {
    const angle = Math.random() * Math.PI * 2;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), new THREE.MeshBasicMaterial({ color: 0xc084fc }));
    mesh.position.set(playerWorld.x + Math.cos(angle) * 14, 1.4, playerWorld.z + Math.sin(angle) * 14);
    scene.add(mesh); fogShots.push({ mesh, speed: 0.34, life: 240 });
  }

  function stepFogOrbs(onHitPlayer) {
    for (let i = fogShots.length - 1; i >= 0; i--) {
      const s = fogShots[i]; s.life--;
      const dx = playerGroup.position.x - s.mesh.position.x, dz = playerGroup.position.z - s.mesh.position.z;
      const d = Math.hypot(dx, dz) || 1;
      s.mesh.position.x += (dx / d) * s.speed; s.mesh.position.z += (dz / d) * s.speed;
      if (d < 1.35) { scene.remove(s.mesh); fogShots.splice(i, 1); if (onHitPlayer) onHitPlayer(); }
      else if (s.life <= 0) { scene.remove(s.mesh); fogShots.splice(i, 1); }
    }
  }

  function clearFogShots() { fogShots.forEach((s) => scene.remove(s.mesh)); fogShots.length = 0; }

  function shootPlayerMagic() {
    if (!darkMageGroup) return;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), new THREE.MeshBasicMaterial({ color: 0x38bdf8 }));
    mesh.position.copy(playerGroup.position); mesh.position.y = 1.4; scene.add(mesh); playerShots.push({ mesh, speed: 0.95 });
  }

  function spawnEnemyMagic() {
    if (!darkMageGroup) return;
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(0.48, 10, 10), new THREE.MeshBasicMaterial({ color: 0xf43f5e }));
    mesh.position.copy(darkMageGroup.position); mesh.position.y = 1.6; scene.add(mesh); enemyShots.push({ mesh, speed: 0.36 });
  }

  function stepCombat(onHitMage, onHitPlayer) {
    if (!darkMageGroup) return;
    const magePos = { x: playerWorld.x + Math.sin(performance.now() * 0.003) * 4.5, z: playerWorld.z - 10 };
    resolveEntityCollisions(magePos, 1.15); darkMageGroup.position.x = magePos.x; darkMageGroup.position.z = magePos.z;
    for (let i = playerShots.length - 1; i >= 0; i--) {
      const s = playerShots[i]; const dx = darkMageGroup.position.x - s.mesh.position.x, dz = darkMageGroup.position.z - s.mesh.position.z;
      const d = Math.hypot(dx, dz) || 1; s.mesh.position.x += (dx / d) * s.speed; s.mesh.position.z += (dz / d) * s.speed;
      if (d < 1.8) { scene.remove(s.mesh); playerShots.splice(i, 1); if (onHitMage) onHitMage(); }
    }
    for (let i = enemyShots.length - 1; i >= 0; i--) {
      const s = enemyShots[i]; const dx = playerGroup.position.x - s.mesh.position.x, dz = playerGroup.position.z - s.mesh.position.z;
      const d = Math.hypot(dx, dz) || 1; s.mesh.position.x += (dx / d) * s.speed; s.mesh.position.z += (dz / d) * s.speed;
      if (d < 1.35) { scene.remove(s.mesh); enemyShots.splice(i, 1); if (onHitPlayer) onHitPlayer(); }
    }
  }

  function getNearestQuestioner(threshold = 6.4) {
    let best = -1, minD = threshold;
    QUESTIONERS.forEach((q, i) => {
      const d = Math.hypot(playerWorld.x - q.worldPos.x, playerWorld.z - q.worldPos.z);
      if (d < minD) { minD = d; best = i; }
    });
    return best;
  }

  function getWorldSnapshot() { return { player: { ...playerWorld }, bounds: worldBounds, npcs: QUESTIONERS.map((q) => ({ ...q.worldPos })) }; }
  function updateClearedState(clearedFlags) { npcData.forEach((npc, i) => npc.group.scale.setScalar(clearedFlags[i] ? 1.15 : 1.0)); }
  function setEnding(mode) { endingMode = mode; scene.background = new THREE.Color(mode === 'win' ? 0xfde68a : 0x4c1d95); }

  function animate() {
    requestAnimationFrame(animate);
    const t = performance.now() * 0.001;
    if (magicCircle) magicCircle.rotation.z = t * 0.25;
    if (rollPlazaRing) rollPlazaRing.rotation.z = -t * 0.4;

    if (playerGroup) {
      const dx = playerWorld.x - playerGroup.position.x, dz = playerWorld.z - playerGroup.position.z;
      const moving = Math.hypot(dx, dz) > 0.03;
      playerGroup.position.x += dx * 0.25; playerGroup.position.z += dz * 0.25;
      if (moving) {
        movePhase += 0.28; playerGroup.rotation.y = Math.atan2(dx, dz);
        leftLeg.rotation.x = Math.sin(movePhase) * 0.65; rightLeg.rotation.x = -Math.sin(movePhase) * 0.65;
        leftArm.rotation.x = -Math.sin(movePhase) * 0.55; rightArm.rotation.x = Math.sin(movePhase) * 0.55;
      } else { leftLeg.rotation.x *= 0.8; rightLeg.rotation.x *= 0.8; leftArm.rotation.x *= 0.8; rightArm.rotation.x *= 0.8; }
    }

    if (catGroup && playerGroup) {
      const yaw = playerGroup.rotation.y;
      const followPos = {
        x: playerGroup.position.x - Math.sin(yaw) * 2.1 - Math.cos(yaw) * 1.25,
        z: playerGroup.position.z - Math.cos(yaw) * 2.1 + Math.sin(yaw) * 1.25
      };
      resolveEntityCollisions(followPos, 0.45);
      catGroup.position.x = THREE.MathUtils.lerp(catGroup.position.x, followPos.x, 0.14);
      catGroup.position.z = THREE.MathUtils.lerp(catGroup.position.z, followPos.z, 0.14);
      catGroup.position.y = 0.48 + Math.abs(Math.sin(t * 4)) * 0.14; catGroup.rotation.y = yaw;
    }

    npcData.forEach((npc, i) => { npc.group.position.y = npc.baseY + Math.sin(t * 2.2 + i) * 0.06; npc.group.rotation.y = Math.sin(t * 0.9 + i) * 0.22; });

    students.forEach((s, idx) => {
      if (s.insideTimer > 0) { s.insideTimer--; s.group.visible = false; return; }
      s.group.visible = true; s.progress += 0.0028;
      if (s.progress >= 1) {
        s.progress = 0; s.insideTimer = 90 + idx * 18;
        const nextB = BUILDINGS[(idx + Math.floor(t)) % BUILDINGS.length];
        s.from = { ...s.to }; s.to = { x: nextB.x, z: nextB.z + nextB.d / 2 + 1.2 }; return;
      }
      const candidate = { x: THREE.MathUtils.lerp(s.from.x, s.to.x, s.progress), z: THREE.MathUtils.lerp(s.from.z, s.to.z, s.progress) };
      resolveEntityCollisions(candidate, 0.55);
      s.group.rotation.y = Math.atan2(s.to.x - s.from.x, s.to.z - s.from.z);
      s.group.position.set(candidate.x, 0, candidate.z);
      s.lLeg.rotation.x = Math.sin(t * 7 + idx) * 0.5; s.rLeg.rotation.x = -Math.sin(t * 7 + idx) * 0.5;
    });

    floatingBooks.forEach((b) => { b.mesh.position.y = b.baseY + Math.sin(t * 2.2 + b.angle * 2) * 0.5; b.mesh.rotation.y = t * 0.7 + b.angle; });

    if (endingMode === 'win') { camera.position.set(Math.sin(t * 0.45) * 34, 18, Math.cos(t * 0.45) * 34); camera.lookAt(0, 1.5, 0); }
    else if (endingMode === 'lose') { camera.position.set(playerWorld.x + Math.sin(t * 8) * 0.5, 10.5, playerWorld.z + 15); camera.lookAt(playerWorld.x, 1.0, playerWorld.z); }
    else {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, playerWorld.x, 0.12);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, playerWorld.z + 15, 0.12);
      camera.position.y = 11.2; camera.lookAt(playerWorld.x, 1.3, playerWorld.z - 1.5);
    }
    renderer.render(scene, camera);
  }

  return {
    init, setOutfit, movePlayerBy, stepOutOfCabin, resetPlayerWorld,
    getNearestQuestioner, getWorldSnapshot, updateClearedState, setEnding,
    spawnDarkMage, clearDarkMage, shootPlayerMagic, spawnEnemyMagic, stepCombat,
    spawnFogOrb, stepFogOrbs, clearFogShots
  };
})();