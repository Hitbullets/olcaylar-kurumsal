(() => {
  const canvas = document.querySelector("[data-three-scene]");
  if (!canvas) return;

  const host = canvas.parentElement;
  const sceneKind = canvas.dataset.threeScene || "surface";
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const markFallback = () => host?.classList.add("webgl-failed");

  import("https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js")
    .then((THREE) => {
      let renderer;
      try {
        const bounds = host.getBoundingClientRect();
        renderer = new THREE.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: "low-power"
        });
        renderer.setClearColor(0x000000, 0);
        renderer.outputColorSpace = THREE.SRGBColorSpace;
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.12;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.15 : 1.5));
        renderer.setSize(Math.max(1, bounds.width), Math.max(1, bounds.height), false);
      } catch (_) {
        markFallback();
        return;
      }

      renderer.domElement.setAttribute("role", "img");
      renderer.domElement.setAttribute("aria-label", canvas.getAttribute("aria-label") || "Olcaylar için dekoratif üç boyutlu sahne");

      const scene = new THREE.Scene();
      const isVehicle = sceneKind === "vehicle";
      const camera = new THREE.PerspectiveCamera(isVehicle ? 34 : 40, 1, 0.1, 60);
      camera.position.set(0, isVehicle ? 0.95 : 0.1, isVehicle ? 8.2 : 4.35);
      camera.lookAt(0, 0, 0);

      scene.add(new THREE.AmbientLight(0xbfc6c8, 1.5));
      const keyLight = new THREE.DirectionalLight(0xffd18a, 4.2);
      keyLight.position.set(-3.5, 4.5, 6);
      scene.add(keyLight);
      const edgeLight = new THREE.PointLight(0xffa900, 9, 12, 2);
      edgeLight.position.set(3.3, 0.9, 2.8);
      scene.add(edgeLight);
      const coolLight = new THREE.PointLight(0x96b4c2, 5, 10, 2);
      coolLight.position.set(-3.5, -0.8, -2.2);
      scene.add(coolLight);

      const focus = new THREE.Group();
      scene.add(focus);
      const movingParts = [];
      let waveGeometry = null;
      let waveBase = null;

      const addVehicle = () => {
        const vehicle = new THREE.Group();
        vehicle.scale.setScalar(0.87);
        focus.add(vehicle);

        const silhouette = new THREE.Shape();
        silhouette.moveTo(-2.05, -0.28);
        silhouette.lineTo(-2.1, -0.04);
        silhouette.quadraticCurveTo(-1.95, 0.15, -1.42, 0.2);
        silhouette.lineTo(-0.78, 0.72);
        silhouette.quadraticCurveTo(-0.58, 0.9, -0.24, 0.9);
        silhouette.lineTo(0.55, 0.9);
        silhouette.quadraticCurveTo(0.84, 0.88, 1.02, 0.64);
        silhouette.lineTo(1.32, 0.27);
        silhouette.lineTo(1.87, 0.18);
        silhouette.quadraticCurveTo(2.12, 0.13, 2.12, -0.16);
        silhouette.lineTo(1.91, -0.31);
        silhouette.lineTo(-1.82, -0.34);
        silhouette.closePath();

        const bodyGeometry = new THREE.ExtrudeGeometry(silhouette, {
          depth: 0.64,
          steps: 1,
          bevelEnabled: true,
          bevelSegments: 4,
          bevelSize: 0.045,
          bevelThickness: 0.055
        });
        bodyGeometry.translate(0, 0, -0.32);
        const body = new THREE.Mesh(
          bodyGeometry,
          new THREE.MeshPhysicalMaterial({
            color: 0x77736b,
            metalness: 0.86,
            roughness: 0.22,
            clearcoat: 0.92,
            clearcoatRoughness: 0.16
          })
        );
        vehicle.add(body);

        const contour = new THREE.LineSegments(
          new THREE.EdgesGeometry(bodyGeometry, 18),
          new THREE.LineBasicMaterial({ color: 0xffbd00, transparent: true, opacity: 0.48 })
        );
        vehicle.add(contour);

        const glassShape = new THREE.Shape();
        glassShape.moveTo(-0.68, 0.34);
        glassShape.lineTo(-0.22, 0.76);
        glassShape.lineTo(0.47, 0.76);
        glassShape.quadraticCurveTo(0.66, 0.74, 0.77, 0.56);
        glassShape.lineTo(0.92, 0.34);
        glassShape.closePath();
        const glass = new THREE.Mesh(
          new THREE.ShapeGeometry(glassShape, 16),
          new THREE.MeshPhysicalMaterial({
            color: 0x91a6ad,
            metalness: 0.52,
            roughness: 0.2,
            clearcoat: 1,
            transparent: true,
            opacity: 0.72,
            side: THREE.DoubleSide
          })
        );
        glass.position.z = 0.354;
        vehicle.add(glass);

        const seamMaterial = new THREE.LineBasicMaterial({ color: 0x202224, transparent: true, opacity: 0.9 });
        const door = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0.28, 0.26, 0.365),
          new THREE.Vector3(0.2, -0.22, 0.365),
          new THREE.Vector3(-0.53, -0.22, 0.365),
          new THREE.Vector3(-0.58, 0.22, 0.365)
        ]);
        vehicle.add(new THREE.Line(door, seamMaterial));

        const rubber = new THREE.MeshStandardMaterial({ color: 0x151719, metalness: 0.22, roughness: 0.78 });
        const rimMetal = new THREE.MeshStandardMaterial({ color: 0xc3b89d, metalness: 0.91, roughness: 0.22 });
        const wheels = [];
        for (const x of [-1.28, 1.2]) {
          for (const z of [-0.38, 0.38]) {
            const wheel = new THREE.Group();
            wheel.position.set(x, -0.28, z);
            const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.19, 40), rubber);
            tire.rotation.x = Math.PI / 2;
            wheel.add(tire);
            const rim = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.025, 10, 36), rimMetal);
            rim.position.z = 0.105;
            wheel.add(rim);
            const hub = new THREE.Mesh(new THREE.CircleGeometry(0.065, 24), rimMetal);
            hub.position.z = 0.11;
            wheel.add(hub);
            for (let i = 0; i < 8; i += 1) {
              const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.2, 0.018), rimMetal);
              spoke.position.set(0, 0.105, 0.115);
              spoke.rotation.z = (Math.PI * 2 * i) / 8;
              wheel.add(spoke);
            }
            vehicle.add(wheel);
            wheels.push(wheel);
          }
        }
        vehicle.userData.wheels = wheels;
        return vehicle;
      };

      const addSurface = () => {
        const cols = 46;
        const rows = 30;
        const positions = new Float32Array((cols + 1) * (rows + 1) * 3);
        const uvs = new Float32Array((cols + 1) * (rows + 1) * 2);
        const indices = [];
        for (let row = 0; row <= rows; row += 1) {
          for (let col = 0; col <= cols; col += 1) {
            const i = row * (cols + 1) + col;
            const x = (col / cols - 0.5) * 2.9;
            const y = (row / rows - 0.5) * 1.75;
            positions[i * 3] = x;
            positions[i * 3 + 1] = y;
            positions[i * 3 + 2] = 0;
            uvs[i * 2] = col / cols;
            uvs[i * 2 + 1] = row / rows;
            if (col < cols && row < rows) {
              const a = i;
              const b = i + 1;
              const c = i + cols + 1;
              const d = c + 1;
              indices.push(a, c, b, b, c, d);
            }
          }
        }
        waveGeometry = new THREE.BufferGeometry();
        waveGeometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        waveGeometry.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
        waveGeometry.setIndex(indices);
        waveBase = positions.slice();
        waveGeometry.computeVertexNormals();

        const surface = new THREE.Mesh(
          waveGeometry,
          new THREE.MeshPhysicalMaterial({
            color: 0x9d722d,
            metalness: 0.9,
            roughness: 0.2,
            clearcoat: 1,
            clearcoatRoughness: 0.12,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.92
          })
        );
        surface.rotation.set(-0.34, 0.16, -0.13);
        focus.add(surface);

        const wire = new THREE.Mesh(
          waveGeometry,
          new THREE.MeshBasicMaterial({
            color: 0xffcb4b,
            wireframe: true,
            transparent: true,
            opacity: 0.16,
            side: THREE.DoubleSide
          })
        );
        wire.rotation.copy(surface.rotation);
        wire.position.z = 0.012;
        focus.add(wire);
        return surface;
      };

      let vehicle = null;
      let surface = null;
      if (isVehicle) vehicle = addVehicle();
      else surface = addSurface();

      const orbit = new THREE.Mesh(
        new THREE.TorusGeometry(isVehicle ? 2.45 : 1.72, 0.008, 8, 128),
        new THREE.MeshBasicMaterial({ color: 0xffbd00, transparent: true, opacity: 0.58 })
      );
      orbit.rotation.set(isVehicle ? 1.16 : 0.88, 0.14, -0.24);
      orbit.position.z = isVehicle ? -0.5 : -0.3;
      scene.add(orbit);

      const particleCount = isVehicle ? 42 : 30;
      const particlePositions = new Float32Array(particleCount * 3);
      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({
          color: 0xffc63a,
          size: isVehicle ? 0.025 : 0.018,
          transparent: true,
          opacity: 0.72,
          sizeAttenuation: true,
          depthWrite: false
        })
      );
      scene.add(particles);

      let pointerX = 0;
      let pointerY = 0;
      let targetX = 0;
      let targetY = 0;
      let visible = true;
      let previous = 0;
      let elapsed = 0;
      const reduceMotion = motionQuery.matches;
      const resize = () => {
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        renderer.setSize(rect.width, rect.height, false);
        camera.aspect = rect.width / rect.height;
        camera.updateProjectionMatrix();
        if (motionQuery.matches) renderer.render(scene, camera);
      };
      const animate = (time) => {
        const delta = previous ? Math.min((time - previous) / 1000, 0.05) : 0;
        previous = time;
        elapsed += delta;
        pointerX += (targetX - pointerX) * 0.045;
        pointerY += (targetY - pointerY) * 0.045;

        if (vehicle) {
          vehicle.rotation.y = 0.04 + Math.sin(elapsed * 0.34) * 0.16 + pointerX * 0.12;
          vehicle.rotation.x = -0.035 + pointerY * 0.08;
          vehicle.position.y = Math.sin(elapsed * 0.72) * 0.05;
        }
        if (surface && waveGeometry && waveBase) {
          const position = waveGeometry.attributes.position;
          for (let i = 0; i < position.count; i += 1) {
            const x = waveBase[i * 3];
            const y = waveBase[i * 3 + 1];
            position.array[i * 3 + 2] =
              Math.sin(x * 2.15 + elapsed * 0.62) * 0.135 +
              Math.cos(y * 2.8 - elapsed * 0.44) * 0.055;
          }
          position.needsUpdate = true;
          waveGeometry.computeVertexNormals();
          surface.rotation.y = 0.12 + Math.sin(elapsed * 0.25) * 0.12 + pointerX * 0.08;
          surface.rotation.x = -0.34 + pointerY * 0.06;
          const wire = focus.children[1];
          if (wire) wire.rotation.copy(surface.rotation);
        }

        orbit.rotation.z += delta * (isVehicle ? 0.055 : 0.075);
        const points = particles.geometry.attributes.position;
        for (let i = 0; i < particleCount; i += 1) {
          const angle = (Math.PI * 2 * i) / particleCount + elapsed * 0.09;
          const radius = isVehicle ? 2.55 : 1.85;
          points.array[i * 3] = Math.cos(angle) * radius;
          points.array[i * 3 + 1] = Math.sin(angle * 1.3 + elapsed * 0.12) * (isVehicle ? 0.92 : 0.58);
          points.array[i * 3 + 2] = Math.sin(angle * 2) * 0.3;
        }
        points.needsUpdate = true;

        camera.position.x += ((pointerX * 0.28) - camera.position.x) * 0.025;
        camera.position.y += (((isVehicle ? 0.95 : 0.1) + pointerY * 0.14) - camera.position.y) * 0.025;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };

      const syncLoop = () => {
        if (motionQuery.matches) {
          renderer.setAnimationLoop(null);
          renderer.render(scene, camera);
        } else if (visible && !document.hidden) {
          renderer.setAnimationLoop(animate);
        } else {
          renderer.setAnimationLoop(null);
        }
      };
      const onPointerMove = (event) => {
        const rect = host.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      const onPointerLeave = () => {
        targetX = 0;
        targetY = 0;
      };
      const onMotionChange = () => syncLoop();

      resize();
      if (!reduceMotion && finePointer) {
        host.addEventListener("pointermove", onPointerMove, { passive: true });
        host.addEventListener("pointerleave", onPointerLeave, { passive: true });
      }
      if ("ResizeObserver" in window) new ResizeObserver(resize).observe(host);
      else window.addEventListener("resize", resize, { passive: true });
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries) => {
          visible = Boolean(entries[0]?.isIntersecting);
          syncLoop();
        }, { threshold: 0.01 }).observe(host);
      }
      document.addEventListener("visibilitychange", syncLoop);
      motionQuery.addEventListener?.("change", onMotionChange);
      syncLoop();

      window.addEventListener("pagehide", () => {
        renderer.setAnimationLoop(null);
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", onPointerLeave);
        document.removeEventListener("visibilitychange", syncLoop);
        motionQuery.removeEventListener?.("change", onMotionChange);
        scene.traverse((object) => {
          object.geometry?.dispose?.();
          if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose());
          else object.material?.dispose?.();
        });
        renderer.dispose();
      }, { once: true });
    })
    .catch(markFallback);
})();
