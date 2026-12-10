/* 3D accents — vanilla three.js, self-hosted, no bundler, no React.
   One shared module drives every [data-scene] mount on the page:
     hero     -> floating clapperboard (hero)
     shape    -> floating low-poly icosahedron (services header)
     coin     -> floating ring/disc (pricing)
   Performance guards:
     - skipped entirely on prefers-reduced-motion
     - skipped entirely on very low-memory phones (navigator.deviceMemory <= 2)
     - "lite" mode on narrow screens: lower pixel ratio, simpler geometry,
       every-other-frame rendering, autorotate only (no pointer parallax)
     - every scene pauses when off-screen or the tab is hidden
     - WebGL-unsupported / any load failure -> static CSS gradient fallback */
(function () {
  'use strict';
  var mounts = Array.prototype.slice.call(document.querySelectorAll('[data-scene]'));
  if (!mounts.length) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tooLow = navigator.deviceMemory && navigator.deviceMemory <= 2 && window.innerWidth < 420;

  if (reduceMotion || tooLow) {
    mounts.forEach(function (m) { m.classList.add('is-static'); });
    return;
  }

  var lite = window.innerWidth < 760;

  import('./vendor/three.module.min.js').then(function (THREE) {
    mounts.forEach(function (mount) { initScene(THREE, mount, mount.dataset.scene, lite); });
  }).catch(function () {
    mounts.forEach(function (m) { m.classList.add('is-static'); });
  });

  function initScene(THREE, mount, type, lite) {
    var w = mount.clientWidth, h = mount.clientHeight;
    if (!w || !h) return;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !lite, powerPreference: 'low-power' });
    } catch (e) { mount.classList.add('is-static'); return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1 : 1.6));
    renderer.setSize(w, h);
    renderer.setClearColor(0x000000, 0);
    mount.appendChild(renderer.domElement);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(32, w / h, 0.1, 100);
    camera.position.set(0, 0, 9);

    var violet = 0x8b5cf6, violetDeep = 0x4c2889, amber = 0xe8a23c, ink = 0xf2f0f8;
    scene.add(new THREE.AmbientLight(0xffffff, 0.55));
    var key = new THREE.PointLight(violet, 18, 30); key.position.set(3, 3, 6); scene.add(key);
    var rim = new THREE.PointLight(amber, 6, 30); rim.position.set(-4, -2, 4); scene.add(rim);

    var rig = new THREE.Group(); scene.add(rig);
    var update = function () {}; /* per-type per-frame hook, set below */
    var basePitch = -0.18;

    if (type === 'hero') {
      var baseMat = new THREE.MeshStandardMaterial({ color: 0x15121e, roughness: 0.45, metalness: 0.25 });
      rig.add(new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.9, 0.26), baseMat));

      var stripeCount = lite ? 6 : 9, stripeW = stripeCount === 6 ? 0.72 : 0.5;
      var span = stripeCount * stripeW;
      for (var i = 0; i < stripeCount; i++) {
        var sMat = new THREE.MeshStandardMaterial({ color: i % 2 ? ink : violetDeep, roughness: 0.5 });
        var stripe = new THREE.Mesh(new THREE.BoxGeometry(stripeW, 0.95, 0.28), sMat);
        stripe.position.set(-span / 2 + i * stripeW, 0.95, 0);
        stripe.rotation.z = Math.PI / 7;
        rig.add(stripe);
      }
      var clapper = new THREE.Group();
      clapper.add(new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.95, 0.26), baseMat));
      for (var j = 0; j < stripeCount; j++) {
        var cMat = new THREE.MeshStandardMaterial({ color: j % 2 ? ink : amber, roughness: 0.5 });
        var cs = new THREE.Mesh(new THREE.BoxGeometry(stripeW, 1.25, 0.3), cMat);
        cs.position.set(-span / 2 + j * stripeW, 0, 0);
        cs.rotation.z = Math.PI / 7;
        clapper.add(cs);
      }
      clapper.position.set(0, 1.45, 0.14);
      rig.add(clapper);
      rig.rotation.x = basePitch;
      rig.scale.setScalar(0.92);

      var targetYaw = 0, targetPitch = basePitch, autoYaw = 0;
      if (!lite) {
        window.addEventListener('pointermove', function (e) {
          var nx = (e.clientX / window.innerWidth) * 2 - 1;
          var ny = (e.clientY / window.innerHeight) * 2 - 1;
          targetYaw = nx * 0.35;
          targetPitch = basePitch - ny * 0.12;
        }, { passive: true });
      }
      var clapT = 4.5 + Math.random() * 2.5, clapping = false, clapProgress = 0;
      update = function (dt) {
        autoYaw += dt * 0.18;
        rig.rotation.y += (autoYaw + targetYaw - rig.rotation.y) * 0.05;
        rig.rotation.x += (targetPitch - rig.rotation.x) * 0.04;
        clapT -= dt;
        if (clapT <= 0 && !clapping) { clapping = true; clapProgress = 0; }
        if (clapping) {
          clapProgress += dt * 2.2;
          var p = clapProgress < 1 ? clapProgress : (2 - clapProgress);
          clapper.rotation.x = -Math.max(0, p) * 0.5;
          if (clapProgress >= 2) { clapping = false; clapper.rotation.x = 0; clapT = 4.5 + Math.random() * 2.5; }
        }
      };
    }

    if (type === 'shape') {
      var geo = new THREE.IcosahedronGeometry(1.7, lite ? 0 : 1);
      var mat = new THREE.MeshStandardMaterial({ color: violet, roughness: 0.3, metalness: 0.35, flatShading: true });
      var solid = new THREE.Mesh(geo, mat);
      rig.add(solid);
      var wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: amber, wireframe: true, transparent: true, opacity: 0.35 }));
      wire.scale.setScalar(1.04);
      rig.add(wire);
      update = function (dt) {
        rig.rotation.y += dt * 0.35;
        rig.rotation.x += dt * 0.16;
      };
    }

    if (type === 'coin') {
      var ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.5, 0.42, lite ? 8 : 16, lite ? 16 : 32),
        new THREE.MeshStandardMaterial({ color: amber, roughness: 0.35, metalness: 0.5 })
      );
      rig.add(ring);
      var disc = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.15, 0.22, lite ? 16 : 32),
        new THREE.MeshStandardMaterial({ color: violet, roughness: 0.4, metalness: 0.3 })
      );
      disc.rotation.x = Math.PI / 2;
      rig.add(disc);
      rig.rotation.x = 0.5;
      update = function (dt) {
        rig.rotation.y += dt * 0.5;
        rig.rotation.z += dt * 0.08;
      };
    }

    var inView = true;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { inView = en.isIntersecting; });
    }, { threshold: 0.05 });
    io.observe(mount);

    var clock = new THREE.Clock();
    var skip = false;
    function tick() {
      requestAnimationFrame(tick);
      if (!inView || document.hidden) { clock.getDelta(); return; }
      if (lite) { skip = !skip; if (skip) { clock.getDelta(); return; } }
      var dt = Math.min(clock.getDelta(), 0.05) * (lite ? 2 : 1);
      update(dt);
      renderer.render(scene, camera);
    }
    tick();

    window.addEventListener('resize', function () {
      var nw = mount.clientWidth, nh = mount.clientHeight;
      if (!nw || !nh) return;
      camera.aspect = nw / nh; camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
  }
})();
