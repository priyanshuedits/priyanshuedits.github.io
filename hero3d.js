/* Hero 3D clapperboard — vanilla three.js, self-hosted, no bundler.
   Performance guards: paused off-screen/hidden tab, capped pixel ratio,
   skipped entirely on prefers-reduced-motion or narrow/low-power phones. */
(function () {
  'use strict';
  var mount = document.getElementById('hero3d');
  if (!mount) return;

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var narrow = window.innerWidth < 760;
  if (reduceMotion || narrow) { mount.classList.add('is-static'); return; }

  import('./vendor/three.module.min.js').then(function (THREE) {
    var w = mount.clientWidth, h = mount.clientHeight;

    var renderer;
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
    } catch (e) { mount.classList.add('is-static'); return; }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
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

    /* base board */
    var baseMat = new THREE.MeshStandardMaterial({ color: 0x15121e, roughness: 0.45, metalness: 0.25 });
    var base = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.9, 0.26), baseMat);
    rig.add(base);

    /* diagonal stripes on the base, alternating ink / violet */
    var stripeGroup = new THREE.Group();
    var stripeCount = 9, stripeW = 0.5;
    for (var i = 0; i < stripeCount; i++) {
      var sMat = new THREE.MeshStandardMaterial({ color: i % 2 ? ink : violetDeep, roughness: 0.5 });
      var stripe = new THREE.Mesh(new THREE.BoxGeometry(stripeW, 0.95, 0.28), sMat);
      stripe.position.x = -3.3 + i * stripeW;
      stripe.position.y = 0.95;
      stripe.rotation.z = Math.PI / 7;
      stripeGroup.add(stripe);
    }
    var stripeClip = new THREE.Group(); stripeClip.add(stripeGroup);
    rig.add(stripeClip);

    /* hinged top clapper, same striping */
    var clapper = new THREE.Group();
    var clapBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.95, 0.26), baseMat);
    clapBase.position.x = 0;
    clapper.add(clapBase);
    for (var j = 0; j < stripeCount; j++) {
      var cMat = new THREE.MeshStandardMaterial({ color: j % 2 ? ink : amber, roughness: 0.5 });
      var cs = new THREE.Mesh(new THREE.BoxGeometry(stripeW, 1.25, 0.3), cMat);
      cs.position.x = -3.3 + j * stripeW;
      cs.rotation.z = Math.PI / 7;
      clapper.add(cs);
    }
    clapper.position.set(0, 1.45, 0.14);
    rig.add(clapper);

    rig.rotation.x = -0.18;
    rig.scale.setScalar(0.92);

    /* pointer parallax target: nx drives left/right lean, ny drives up/down tilt */
    var targetYaw = 0, targetPitch = -0.18;
    window.addEventListener('pointermove', function (e) {
      var nx = (e.clientX / window.innerWidth) * 2 - 1;
      var ny = (e.clientY / window.innerHeight) * 2 - 1;
      targetYaw = nx * 0.35;
      targetPitch = -0.18 - ny * 0.12;
    }, { passive: true });

    /* periodic "clap" */
    var clapT = 0, clapping = false, clapProgress = 0;
    function scheduleClap() { clapT = 4.5 + Math.random() * 2.5; }
    scheduleClap();

    var inView = true;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { inView = en.isIntersecting; });
    }, { threshold: 0.05 });
    io.observe(mount);

    var autoYaw = 0;
    var clock = new THREE.Clock();
    function tick() {
      requestAnimationFrame(tick);
      if (!inView || document.hidden) { clock.getDelta(); return; }
      var dt = Math.min(clock.getDelta(), 0.05);

      autoYaw += dt * 0.18;
      rig.rotation.y += (autoYaw + targetYaw - rig.rotation.y) * 0.05;
      rig.rotation.x += (targetPitch - rig.rotation.x) * 0.04;

      clapT -= dt;
      if (clapT <= 0 && !clapping) { clapping = true; clapProgress = 0; }
      if (clapping) {
        clapProgress += dt * 2.2;
        var p = clapProgress < 1 ? clapProgress : (2 - clapProgress);
        clapper.rotation.x = -Math.max(0, p) * 0.5;
        if (clapProgress >= 2) { clapping = false; clapper.rotation.x = 0; scheduleClap(); }
      }

      renderer.render(scene, camera);
    }
    tick();

    window.addEventListener('resize', function () {
      var nw = mount.clientWidth, nh = mount.clientHeight;
      camera.aspect = nw / nh; camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    });
  }).catch(function () {
    mount.classList.add('is-static');
  });
})();
