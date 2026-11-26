/* ---------- 3D scene: Gugo at his desk ---------- */
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      (function scene() {
        const canvas = document.getElementById("scene");
        let renderer;
        try {
          renderer = new THREE.WebGLRenderer({
            canvas,
            alpha: true,
            antialias: true,
          });
        } catch (e) {
          return;
        }
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

        const sc = new THREE.Scene();
        const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
        cam.position.set(0, 2.3, 7.6);
        cam.lookAt(0, 1.2, 0);

        const world = new THREE.Group();
        sc.add(world);

        const M = (color, rough) =>
          new THREE.MeshStandardMaterial({
            color,
            roughness: rough == null ? 0.7 : rough,
            metalness: 0.05,
          });
        function add(geo, mat, x, y, z, parent) {
          const m = new THREE.Mesh(geo, mat);
          m.position.set(x, y, z);
          (parent || world).add(m);
          return m;
        }
        const box = (w, h, d, mat, x, y, z, p) =>
          add(new THREE.BoxGeometry(w, h, d), mat, x, y, z, p);
        const cyl = (rt, rb, h, mat, x, y, z, p, seg) =>
          add(
            new THREE.CylinderGeometry(rt, rb, h, seg || 20),
            mat,
            x,
            y,
            z,
            p,
          );
        const sph = (r, mat, x, y, z, p) =>
          add(new THREE.SphereGeometry(r, 24, 16), mat, x, y, z, p);

        /* lights */
        sc.add(new THREE.AmbientLight(0xffffff, 0.62));
        const sun = new THREE.DirectionalLight(0xffffff, 0.75);
        sun.position.set(3, 5, 5);
        sc.add(sun);
        const glow = new THREE.PointLight(0x3fd0ad, 0.9, 5);
        glow.position.set(0, 1.7, -0.9);
        world.add(glow);

        /* floor grid */
        const grid = new THREE.GridHelper(10, 20, 0xffffff, 0xffffff);
        grid.material.transparent = true;
        grid.material.opacity = 0.28;
        world.add(grid);

        /* materials */
        const skin = M(0x6b4330, 0.55),
          skinDark = M(0x5a3626, 0.6);
        const shirt = M(0x2f9e8f, 0.75),
          pants = M(0x1f2a44, 0.8),
          shoe = M(0x15181a, 0.6);
        const hairM = M(0x110c09, 0.95),
          white = M(0xf4f4f0, 0.3),
          ink = M(0x120a0a, 0.4);
        const mouthM = M(0x8c2f3a, 0.5),
          chairM = M(0x2b3236, 0.6),
          wood = M(0x9c6b43, 0.7),
          metal = M(0x2a3438, 0.5);

        /* desk, monitor, keyboard */
        box(3.4, 0.08, 1.1, wood, 0, 1.05, -1.1);
        box(0.08, 1.0, 1.0, metal, -1.55, 0.52, -1.1);
        box(0.08, 1.0, 1.0, metal, 1.55, 0.52, -1.1);
        cyl(0.05, 0.05, 0.3, metal, 0, 1.24, -1.4);
        cyl(0.28, 0.3, 0.03, metal, 0, 1.1, -1.4);
        box(1.4, 0.85, 0.06, M(0x0d1417, 0.4), 0, 1.78, -1.45);
        box(0.75, 0.03, 0.24, M(0x1d2428, 0.5), 0, 1.11, -0.8);
        cyl(0.07, 0.07, 0.14, M(0xe8a838, 0.5), 1.1, 1.16, -1.0);

        /* code on the screen */
        const sCan = document.createElement("canvas");
        sCan.width = 512;
        sCan.height = 300;
        const sx = sCan.getContext("2d");
        const tex = new THREE.CanvasTexture(sCan);
        const pal = ["#3fd0ad", "#f2b43a", "#e8efe9", "#8fa19a", "#c58af9"];
        let seed = 7;
        const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
        const code = [];
        for (let i = 0; i < 28; i++) {
          const segs = [],
            n = 1 + Math.floor(rnd() * 3);
          for (let j = 0; j < n; j++)
            segs.push({
              w: 24 + Math.floor(rnd() * 90),
              c: pal[Math.floor(rnd() * pal.length)],
            });
          code.push({ ind: Math.floor(rnd() * 4) * 22, segs });
        }
        function drawScreen(t) {
          sx.fillStyle = "#0c1316";
          sx.fillRect(0, 0, 512, 300);
          sx.fillStyle = "#16222a";
          sx.fillRect(0, 0, 512, 24);
          ["#ff6b6b", "#f2b43a", "#3fd0ad"].forEach((c, i) => {
            sx.fillStyle = c;
            sx.beginPath();
            sx.arc(16 + i * 16, 12, 4, 0, 7);
            sx.fill();
          });
          const off = Math.floor(t * 2);
          for (let i = 0; i < 13; i++) {
            const ln = code[(i + off) % code.length];
            let x = 20 + ln.ind;
            const y = 40 + i * 19;
            sx.fillStyle = "#3a4a52";
            sx.fillRect(6, y, 6, 8);
            ln.segs.forEach((s) => {
              sx.fillStyle = s.c;
              sx.globalAlpha = 0.85;
              sx.fillRect(x, y, s.w, 8);
              sx.globalAlpha = 1;
              x += s.w + 10;
            });
          }
          tex.needsUpdate = true;
        }
        drawScreen(0);
        add(
          new THREE.PlaneGeometry(1.28, 0.73),
          new THREE.MeshBasicMaterial({ map: tex }),
          0,
          1.78,
          -1.415,
        );

        /* the person and the chair swivel together */
        const swivel = new THREE.Group();
        world.add(swivel);

        cyl(0.05, 0.05, 0.45, chairM, 0, 0.4, 0, swivel);
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2;
          const arm = box(
            0.55,
            0.05,
            0.07,
            chairM,
            Math.sin(a) * 0.27,
            0.17,
            Math.cos(a) * 0.27,
            swivel,
          );
          arm.rotation.y = a - Math.PI / 2;
          sph(
            0.055,
            chairM,
            Math.sin(a) * 0.52,
            0.06,
            Math.cos(a) * 0.52,
            swivel,
          );
        }
        box(0.9, 0.1, 0.9, chairM, 0, 0.7, -0.05, swivel);
        box(0.8, 0.95, 0.1, chairM, 0, 1.25, 0.45, swivel);

        /* legs */
        [-1, 1].forEach((s) => {
          box(0.22, 0.2, 0.62, pants, s * 0.2, 0.84, -0.3, swivel);
          box(0.2, 0.74, 0.2, pants, s * 0.2, 0.42, -0.6, swivel);
          box(0.22, 0.1, 0.36, shoe, s * 0.2, 0.05, -0.67, swivel);
        });

        /* torso, neck, shoulders */
        cyl(0.4, 0.34, 0.85, shirt, 0, 1.3, 0, swivel, 24);
        cyl(0.09, 0.09, 0.18, skin, 0, 1.77, 0, swivel);
        [-1, 1].forEach((s) => sph(0.12, shirt, s * 0.46, 1.62, 0, swivel));

        /* arms */
        function makeArm(side) {
          const sh = new THREE.Group();
          sh.position.set(side * 0.5, 1.62, 0);
          swivel.add(sh);
          cyl(0.09, 0.08, 0.45, shirt, 0, -0.225, 0, sh);
          const el = new THREE.Group();
          el.position.set(0, -0.45, 0);
          sh.add(el);
          cyl(0.07, 0.065, 0.42, skin, 0, -0.21, 0, el);
          sph(0.085, skin, 0, -0.45, 0, el);
          return { sh, el };
        }
        const armL = makeArm(-1),
          armR = makeArm(1);

        /* head (face looks toward -z) */
        const head = new THREE.Group();
        head.position.set(0, 2.0, 0);
        swivel.add(head);
        sph(0.3, skin, 0, 0, 0, head);
        [-1, 1].forEach((s) => sph(0.06, skinDark, s * 0.3, 0, 0, head));
        add(
          new THREE.SphereGeometry(
            0.335,
            28,
            16,
            0,
            Math.PI * 2,
            0,
            Math.PI * 0.38,
          ),
          hairM,
          0,
          0.045,
          0.02,
          head,
        );
        add(
          new THREE.SphereGeometry(
            0.335,
            28,
            16,
            0,
            Math.PI,
            0,
            Math.PI * 0.72,
          ),
          hairM,
          0,
          0.045,
          0.02,
          head,
        );
        const nose = sph(0.04, skinDark, 0, -0.02, -0.3, head);
        nose.scale.set(1, 0.8, 0.9);

        const eyes = [],
          brows = [];
        [-1, 1].forEach((s) => {
          const eg = new THREE.Group();
          eg.position.set(s * 0.1, 0.035, 0);
          head.add(eg);
          const w = sph(0.042, white, 0, 0, -0.268, eg);
          w.scale.z = 0.6;
          sph(0.024, ink, 0, 0, -0.295, eg);
          eyes.push(eg);
          const b = box(0.09, 0.016, 0.02, hairM, s * 0.1, 0.1, -0.278, head);
          b.userData.side = s;
          brows.push(b);
        });

        const mouth = new THREE.Group();
        mouth.position.set(0, -0.085, -0.272);
        head.add(mouth);
        const lip = add(
          new THREE.TorusGeometry(0.085, 0.012, 8, 24, Math.PI),
          mouthM,
          0,
          0,
          0,
          mouth,
        );
        lip.rotation.z = Math.PI;
        const teethMat = new THREE.MeshBasicMaterial({
          color: 0xf6f3ee,
          side: THREE.DoubleSide,
        });
        const teeth = add(
          new THREE.CircleGeometry(0.08, 24, Math.PI, Math.PI),
          teethMat,
          0,
          0,
          0.003,
          mouth,
        );

        /* animation state */
        const smooth = (a, b, x) => {
          const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
          return t * t * (3 - 2 * t);
        };
        const lerp = (a, b, t) => a + (b - a) * t;
        let mx = 0,
          my = 0,
          baseRot = -0.5,
          targetX = 2,
          baseScale = 1;

        function pose(c, t) {
          /* c: seconds into a 13 second loop, t: running time */
          const s =
            smooth(4, 5.6, c) - smooth(10, 11.6, c); /* facing the viewer */
          const sm = smooth(4.8, 6.2, c) - smooth(9.6, 10.8, c); /* smile */
          const w = smooth(6.2, 6.8, c) - smooth(8.8, 9.4, c); /* wave */
          const ty = 1 - s; /* typing */

          swivel.rotation.y = s * (Math.PI - world.rotation.y);

          /* typing arms */
          const k = t * 9;
          armL.sh.rotation.x = lerp(0.3, 0.7, ty);
          armL.sh.rotation.z = 0;
          armL.el.rotation.x = lerp(0.5, 0.65 + Math.sin(k) * 0.07, ty);
          armR.sh.rotation.x = lerp(0.3, 0.7, ty) * (1 - w);
          armR.sh.rotation.z = w * 2.5;
          armR.el.rotation.x =
            lerp(0.5, 0.65 + Math.sin(k + 2) * 0.07, ty) * (1 - w);
          armR.el.rotation.z = w * Math.sin(t * 7) * 0.55;

          /* head */
          head.rotation.x = ty * (0.1 + Math.sin(t * 1.3) * 0.02);
          head.rotation.z = s * Math.sin(t * 1.1) * 0.07;
          head.rotation.y = s * Math.sin(t * 0.8) * 0.08;

          /* face */
          mouth.scale.set(0.55 + sm * 0.5, 0.1 + sm * 0.95, 1);
          teeth.visible = sm > 0.15;
          brows.forEach((b) => {
            b.position.y = 0.1 + sm * 0.015;
            b.rotation.z = b.userData.side * (0.08 + sm * 0.12);
          });
          const bl = t % 4.2 < 0.12 ? 0.1 : 1;
          eyes.forEach((e) => {
            e.scale.y = bl * (1 - sm * 0.18);
          });
        }

        window.applyColors = function () {
          const cs = getComputedStyle(root);
          const b = cs.getPropertyValue("--accent-2").trim();
          grid.material.color.set(b);
          glow.color.set(b);
          if (reduce) {
            pose(8, 8);
            renderer.render(sc, cam);
          }
        };

        function resize() {
          const w = window.innerWidth,
            h = window.innerHeight;
          renderer.setSize(w, h, false);
          cam.aspect = w / h;
          cam.updateProjectionMatrix();
          const wide = w / h > 1.05 && w > 820;
          const halfW =
            Math.tan((cam.fov * Math.PI) / 360) * cam.position.z * cam.aspect;
          targetX = wide ? halfW * 0.42 : 0;
          baseScale = wide ? (cam.aspect < 1.4 ? 0.88 : 1) : 0.78;
          canvas.style.opacity = wide ? "1" : "0.42";
          world.scale.setScalar(baseScale);
          world.position.x = targetX;
          if (reduce) {
            world.rotation.y = baseRot;
            pose(8, 8);
            renderer.render(sc, cam);
          }
        }
        window.addEventListener("resize", resize);

        window.addEventListener("pointermove", (e) => {
          mx = (e.clientX / window.innerWidth - 0.5) * 2;
          my = (e.clientY / window.innerHeight - 0.5) * 2;
        });

        function progress() {
          const max =
            document.documentElement.scrollHeight - window.innerHeight;
          return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        }

        let t = 0,
          frame = 0,
          raf = 0,
          last = 0;
        function tick(now) {
          raf = requestAnimationFrame(tick);
          const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
          last = now;
          t += dt;
          const p = progress();
          world.rotation.y +=
            (baseRot + mx * 0.22 + p * 0.5 - world.rotation.y) * 0.05;
          world.rotation.x += (my * 0.05 - world.rotation.x) * 0.05;
          world.position.x +=
            (targetX * (1 - p * 0.5) - world.position.x) * 0.05;
          pose((t + 2.5) % 13, t);
          if (++frame % 8 === 0) drawScreen(t);
          renderer.render(sc, cam);
        }

        resize();
        window.applyColors();
        if (!reduce) {
          world.rotation.y = baseRot;
          raf = requestAnimationFrame(tick);
          document.addEventListener("visibilitychange", () => {
            cancelAnimationFrame(raf);
            if (!document.hidden) {
              last = performance.now();
              raf = requestAnimationFrame(tick);
            }
          });
        }
        window
          .matchMedia("(prefers-color-scheme: dark)")
          .addEventListener("change", window.applyColors);
      })();
