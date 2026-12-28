// Набор 1: ржавые трубы и промышленное оборудование.
// Подключается перед основным скриптом editor.html.
// Геометрия Three.js, совместимая с каталогом объектов редактора «Стройка-7».
(() => {
  const rust = 0x8a4b2e;
  const rustLight = 0xb4673c;
  const rustDark = 0x4b3026;
  const steel = 0x41484b;

  const material = (color) => new THREE.MeshLambertMaterial({ color });
  const mesh = (group, geometry, color, tint = false) => {
    const object = new THREE.Mesh(geometry, material(color));
    object.userData.tint = tint;
    group.add(object);
    return object;
  };
  const box = (group, w, h, d, x, y, z, color, tint = false) => {
    const object = mesh(group, new THREE.BoxGeometry(w, h, d), color, tint);
    object.position.set(x, y, z);
    return object;
  };
  const cylinder = (group, radius, length, x, y, z, axis, color, segments = 14, tint = false) => {
    const object = mesh(group, new THREE.CylinderGeometry(radius, radius, length, segments), color, tint);
    object.position.set(x, y, z);
    if (axis === 'x') object.rotation.z = Math.PI / 2;
    if (axis === 'z') object.rotation.x = Math.PI / 2;
    return object;
  };
  const segment = (group, from, to, radius, color, tint = true) => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const direction = end.clone().sub(start);
    const object = mesh(group, new THREE.CylinderGeometry(radius, radius, direction.length(), 12), color, tint);
    object.position.copy(start).add(end).multiplyScalar(0.5);
    object.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direction.normalize());
    return object;
  };
  const torus = (group, radius, tube, x, y, z, plane, color, tint = false) => {
    const object = mesh(group, new THREE.TorusGeometry(radius, tube, 6, 18), color, tint);
    object.position.set(x, y, z);
    if (plane === 'yz') object.rotation.y = Math.PI / 2;
    if (plane === 'xz') object.rotation.x = Math.PI / 2;
    return object;
  };
  const pipeX = (group, x, length, radius = 0.18, tint = true) =>
    cylinder(group, radius, length, x, 0, 0, 'x', rust, 16, tint);
  const flangeX = (group, x, radius = 0.29) => {
    cylinder(group, radius, 0.075, x, 0, 0, 'x', rustLight, 16, true);
    torus(group, radius * 0.88, 0.022, x, 0, 0, 'yz', rustDark);
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      cylinder(group, 0.025, 0.09, x, Math.cos(a) * radius * 0.72,
        Math.sin(a) * radius * 0.72, 'x', steel, 8);
    }
  };

  function straightPipe(group) {
    pipeX(group, 0, 0.92, 0.18);
    cylinder(group, 0.205, 0.055, -0.24, 0, 0, 'x', rustLight, 16, true);
    cylinder(group, 0.205, 0.055, 0.24, 0, 0, 'x', rustLight, 16, true);
    flangeX(group, -0.45);
    flangeX(group, 0.45);
    // Потёки и облупившиеся участки краски.
    box(group, 0.12, 0.13, 0.012, -0.02, -0.17, 0.183, rustDark);
    box(group, 0.08, 0.09, 0.012, 0.29, -0.16, 0.183, rustLight);
  }

  function elbowPipe(group) {
    const points = [
      [-0.425, -0.425, 0], [-0.075, -0.425, 0], [0.075, -0.375, 0],
      [0.275, -0.225, 0], [0.425, 0.075, 0], [0.425, 0.425, 0],
    ];
    for (let i = 0; i < points.length - 1; i++) segment(group, points[i], points[i + 1], 0.16, rust, true);
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y, z] = points[i];
      mesh(group, new THREE.SphereGeometry(0.16, 10, 8), rust, true).position.set(x, y, z);
    }
    cylinder(group, 0.25, 0.075, -0.425, -0.425, 0, 'x', rustLight, 16, true);
    cylinder(group, 0.25, 0.075, 0.425, 0.425, 0, 'y', rustLight, 16, true);
    torus(group, 0.22, 0.02, -0.425, -0.425, 0, 'yz', rustDark);
    torus(group, 0.22, 0.02, 0.425, 0.425, 0, 'xz', rustDark);
    box(group, 0.1, 0.12, 0.012, -0.13, -0.14, 0.16, rustDark);
  }

  function teePipe(group) {
    pipeX(group, 0, 0.92, 0.18);
    cylinder(group, 0.18, 0.82, 0, -0.08, 0, 'y', rust, 16, true);
    cylinder(group, 0.215, 0.10, 0, -0.04, 0, 'y', rustLight, 16, true);
    flangeX(group, -0.45);
    flangeX(group, 0.45);
    cylinder(group, 0.27, 0.075, 0, -0.44, 0, 'y', rustLight, 16, true);
    torus(group, 0.23, 0.02, 0, -0.44, 0, 'xz', rustDark);
    box(group, 0.12, 0.13, 0.012, 0, -0.17, 0.183, rustDark);
  }

  function valve(group) {
    pipeX(group, 0, 0.94, 0.16);
    flangeX(group, -0.45, 0.25);
    flangeX(group, 0.45, 0.25);
    mesh(group, new THREE.SphereGeometry(0.24, 12, 8), rustLight, true).scale.set(1, 0.9, 1);
    cylinder(group, 0.085, 0.34, 0, 0.27, 0, 'y', steel, 10);
    cylinder(group, 0.07, 0.12, 0, 0.49, 0, 'y', rustDark, 10);
    torus(group, 0.29, 0.035, 0, 0.72, 0, 'yz', rustLight);
    cylinder(group, 0.055, 0.52, 0, 0.72, 0, 'x', steel, 8);
    cylinder(group, 0.055, 0.52, 0, 0.72, 0, 'z', steel, 8);
    cylinder(group, 0.09, 0.12, 0, 0.72, 0, 'y', rustDark, 10);
    for (const [y, z] of [[0.72, 0.29], [0.72, -0.29]]) {
      cylinder(group, 0.035, 0.13, 0, y, z, 'z', rustLight, 8);
    }
  }

  function cistern(group) {
    cylinder(group, 0.39, 0.58, 0, -0.06, 0, 'y', rust, 20, true);
    mesh(group, new THREE.SphereGeometry(0.39, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), rustLight, true)
      .position.y = 0.23;
    mesh(group, new THREE.SphereGeometry(0.39, 20, 10, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), rustDark)
      .position.y = -0.35;
    for (const y of [-0.26, -0.06, 0.14]) torus(group, 0.395, 0.025, 0, y, 0, 'xz', steel);
    // Ржавые вертикальные потёки на корпусе.
    for (const [a, h, w] of [[-1.12, 0.34, 0.055], [-0.62, 0.23, 0.04], [0.22, 0.40, 0.05], [0.92, 0.28, 0.045]]) {
      const x = Math.sin(a) * 0.397, z = Math.cos(a) * 0.397;
      const streak = box(group, w, h, 0.012, x, 0.12 - h / 2, z, rustDark);
      streak.rotation.y = a;
    }
    // Опоры и площадка у днища.
    cylinder(group, 0.44, 0.055, 0, -0.40, 0, 'y', steel, 20);
    for (let i = 0; i < 4; i++) {
      const a = Math.PI / 4 + i * Math.PI / 2;
      cylinder(group, 0.055, 0.28, Math.cos(a) * 0.29, -0.47, Math.sin(a) * 0.29, 'y', steel, 8);
    }
    // Горловина, крышка и небольшая лестница.
    cylinder(group, 0.13, 0.10, 0, 0.48, 0, 'y', steel, 12);
    cylinder(group, 0.18, 0.045, 0, 0.55, 0, 'y', rustLight, 14, true);
    box(group, 0.025, 0.50, 0.035, 0.43, -0.03, 0.06, steel);
    box(group, 0.025, 0.50, 0.035, 0.55, -0.03, 0.06, steel);
    for (let y = -0.24; y <= 0.18; y += 0.105) box(group, 0.15, 0.025, 0.035, 0.49, y, 0.06, rustLight);
  }

  window.IndustrialSet1Types = {
    pipeStraight: ['Промышленное оборудование', 'Труба прямая', [6, 1.25, 1.25], '#8a4b2e', straightPipe],
    pipeElbow: ['Промышленное оборудование', 'Труба, угол 90°', [2.6, 2.6, 1.25], '#8a4b2e', elbowPipe],
    pipeTee: ['Промышленное оборудование', 'Тройник трубы', [2.8, 2.8, 1.25], '#8a4b2e', teePipe],
    valve: ['Промышленное оборудование', 'Вентиль', [2.8, 2.1, 1.6], '#8a4b2e', valve],
    cistern: ['Промышленное оборудование', 'Большая цистерна', [3.4, 4.0, 3.4], '#8a4b2e', cistern],
  };
})();
