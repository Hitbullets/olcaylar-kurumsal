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
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.1 : 1.55));
        renderer.setSize(Math.max(1, bounds.width), Math.max(1, bounds.height), false);
      } catch (_) {
        markFallback();
        return;
      }

      renderer.domElement.setAttribute("role", "img");
      renderer.domElement.setAttribute("aria-label", canvas.getAttribute("aria-label") || "Olcaylar için dekoratif üç boyutlu sahne");

      const scene = new THREE.Scene();
      const isVehicle = sceneKind === "vehicle";
      const isOrbital = sceneKind === "orbital";
      const mobileViewport = window.matchMedia("(max-width: 760px)").matches;
      const baseCameraY = isVehicle ? 0.95 : 0.1;
      const baseCameraZ = isVehicle ? 8.2 : isOrbital ? 5.15 : 4.35;
      const camera = new THREE.PerspectiveCamera(isVehicle ? 34 : isOrbital ? 38 : 40, 1, 0.1, 60);
      camera.position.set(0, baseCameraY, baseCameraZ);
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
      let monogram = null;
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
        const cols = mobileViewport ? 30 : 46;
        const rows = mobileViewport ? 18 : 30;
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

      const addOrbitalMonogram = () => {
        const lens = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(0.72, 0.072, 14, 120),
          new THREE.MeshPhysicalMaterial({
            color: 0xffbd00,
            metalness: 0.68,
            roughness: 0.22,
            clearcoat: 0.94,
            clearcoatRoughness: 0.13,
            emissive: 0x3b2900,
            emissiveIntensity: 0.22
          })
        );
        lens.add(ring);

        const innerRail = new THREE.Mesh(
          new THREE.TorusGeometry(0.53, 0.012, 8, 112),
          new THREE.MeshStandardMaterial({
            color: 0xe8e5df,
            metalness: 0.82,
            roughness: 0.26,
            transparent: true,
            opacity: 0.52
          })
        );
        innerRail.rotation.set(0.28, -0.18, 0.12);
        innerRail.position.z = -0.035;
        lens.add(innerRail);

        const core = new THREE.Mesh(
          new THREE.SphereGeometry(0.055, 20, 16),
          new THREE.MeshStandardMaterial({
            color: 0xffd263,
            emissive: 0x6e4a00,
            emissiveIntensity: 0.55,
            metalness: 0.52,
            roughness: 0.28
          })
        );
        core.position.set(0, 0, 0.08);
        lens.add(core);
        lens.rotation.set(0.22, -0.12, -0.1);
        focus.add(lens);
        return lens;
      };

      let vehicle = null;
      let surface = null;
      if (isVehicle) vehicle = addVehicle();
      else if (isOrbital) monogram = addOrbitalMonogram();
      else surface = addSurface();

      const orbitGroup = new THREE.Group();
      const orbitRadius = isVehicle ? 2.45 : isOrbital ? 1.48 : 1.72;
      const orbitSpecs = [
        { color: 0xffbd00, opacity: 0.56, rotation: [isVehicle ? 1.16 : 0.88, 0.14, -0.24], scale: 1 },
        { color: 0xf3f2ee, opacity: 0.27, rotation: [0.48, -0.54, 0.62], scale: 0.84 },
        { color: 0x8e959e, opacity: 0.2, rotation: [-0.72, 0.36, 0.98], scale: 1.08 }
      ];
      const orbits = orbitSpecs.map((spec) => {
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(orbitRadius * spec.scale, 0.007, 6, 112),
          new THREE.MeshBasicMaterial({ color: spec.color, transparent: true, opacity: spec.opacity })
        );
        ring.rotation.set(...spec.rotation);
        ring.position.z = isVehicle ? -0.5 : -0.3;
        orbitGroup.add(ring);
        return ring;
      });
      scene.add(orbitGroup);

      const particleCount = isVehicle ? (mobileViewport ? 24 : 40) : isOrbital ? (mobileViewport ? 12 : 20) : (mobileViewport ? 18 : 28);
      const particlePositions = new Float32Array(particleCount * 3);
      const particleGeometry = new THREE.BufferGeometry();
      particleGeometry.setAttribute("position", new THREE.BufferAttribute(particlePositions, 3));
      const particles = new THREE.Points(
        particleGeometry,
        new THREE.PointsMaterial({
          color: 0xffc63a,
          size: isVehicle ? 0.025 : isOrbital ? 0.016 : 0.018,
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
      let scrollTarget = 0;
      let scrollProgress = 0;
      let scrollFrame = 0;
      let resizeObserver = null;
      let visibilityObserver = null;
      const clamp01 = (value) => Math.min(1, Math.max(0, value));
      const updateScrollTarget = () => {
        const rect = host.getBoundingClientRect();
        if (isVehicle) {
          const documentTop = rect.top + window.scrollY;
          const start = Math.max(0, documentTop - window.innerHeight * 0.58);
          const end = Math.max(start + 1, documentTop + rect.height * 0.78);
          scrollTarget = clamp01((window.scrollY - start) / (end - start));
        } else {
          scrollTarget = clamp01((window.innerHeight - rect.top) / Math.max(1, window.innerHeight + rect.height));
        }
      };
      const onScroll = () => {
        if (scrollFrame) return;
        scrollFrame = window.requestAnimationFrame(() => {
          scrollFrame = 0;
          updateScrollTarget();
        });
      };
      const resize = () => {
        const rect = host.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 760 ? 1.1 : 1.55));
        renderer.setSize(rect.width, rect.height, false);
        camera.aspect = rect.width / rect.height;
        camera.updateProjectionMatrix();
        if (motionQuery.matches) renderer.render(scene, camera);
      };
      const animate = (time) => {
        const delta = previous ? Math.min((time - previous) / 1000, 0.05) : 0;
        previous = time;
        elapsed += delta;
        const frameEase = 1 - Math.exp(-delta * 4.2);
        scrollProgress += (scrollTarget - scrollProgress) * frameEase;
        const scrollArc = Math.sin(scrollProgress * Math.PI);
        pointerX += (targetX - pointerX) * frameEase;
        pointerY += (targetY - pointerY) * frameEase;

        if (vehicle) {
          vehicle.rotation.y = 0.04 + Math.sin(elapsed * 0.3) * 0.13 + scrollProgress * Math.PI * 2 + pointerX * Math.PI;
          vehicle.rotation.x = -0.035 + pointerY * 0.065;
          vehicle.rotation.z = (scrollProgress - 0.5) * 0.035;
          vehicle.position.x = scrollArc * 0.08;
          vehicle.position.y = Math.sin(elapsed * 0.62) * 0.035 + scrollArc * 0.035;
        }
        if (monogram) {
          monogram.rotation.y = -0.12 + Math.sin(elapsed * 0.24) * 0.16 + pointerX * 0.08 + (scrollProgress - 0.5) * 0.12;
          monogram.rotation.x = 0.22 + pointerY * 0.065 + Math.sin(elapsed * 0.18) * 0.045;
          monogram.rotation.z = -0.1 + Math.cos(elapsed * 0.16) * 0.035;
          monogram.position.x = scrollArc * 0.055;
          monogram.position.y = Math.sin(elapsed * 0.54) * 0.04 + scrollArc * 0.025;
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
          surface.rotation.y = 0.12 + Math.sin(elapsed * 0.22) * 0.12 + pointerX * 0.08 + (scrollProgress - 0.5) * 0.12;
          surface.rotation.x = -0.34 + pointerY * 0.06 + (scrollProgress - 0.5) * 0.04;
          const wire = focus.children[1];
          if (wire) wire.rotation.copy(surface.rotation);
        }

        orbitGroup.rotation.y = Math.sin(elapsed * 0.16) * 0.045 + (scrollProgress - 0.5) * 0.08;
        orbitGroup.rotation.z = elapsed * (isVehicle ? 0.035 : isOrbital ? 0.065 : 0.045);
        if (orbits[1]) orbits[1].rotation.z = 0.62 + Math.sin(elapsed * 0.18) * 0.06;
        if (orbits[2]) orbits[2].rotation.x = -0.72 + Math.cos(elapsed * 0.14) * 0.055;
        const lightSweep = elapsed * 0.24 + scrollProgress * Math.PI * 1.4;
        edgeLight.position.x = Math.sin(lightSweep) * (isVehicle ? 3.4 : 2.4);
        edgeLight.position.y = 0.85 + Math.cos(lightSweep * 0.72) * 0.62;
        edgeLight.position.z = 2.45 + Math.sin(lightSweep * 0.48) * 0.45;
        coolLight.position.x = Math.cos(lightSweep * 0.7) * (isVehicle ? 2.7 : 1.9);
        coolLight.position.y = -0.8 + Math.sin(lightSweep * 0.55) * 0.34;
        const points = particles.geometry.attributes.position;
        for (let i = 0; i < particleCount; i += 1) {
          const angle = (Math.PI * 2 * i) / particleCount + elapsed * 0.09;
          const radius = isVehicle ? 2.55 : isOrbital ? 1.72 : 1.85;
          points.array[i * 3] = Math.cos(angle) * radius;
          points.array[i * 3 + 1] = Math.sin(angle * 1.3 + elapsed * 0.12) * (isVehicle ? 0.92 : isOrbital ? 0.7 : 0.58);
          points.array[i * 3 + 2] = Math.sin(angle * 2) * 0.3;
        }
        points.needsUpdate = true;

        const cameraEase = 1 - Math.exp(-delta * 2.4);
        const cameraDrift = Math.sin(elapsed * 0.11) * (isVehicle ? 0.22 : isOrbital ? 0.13 : 0.1);
        const cameraX = pointerX * 0.22 + cameraDrift + (scrollProgress - 0.5) * (isVehicle ? 0.34 : isOrbital ? 0.2 : 0.16);
        const cameraY = baseCameraY + pointerY * 0.12 + scrollArc * 0.1 + Math.sin(elapsed * 0.14) * 0.06;
        const cameraZ = baseCameraZ - scrollArc * (isVehicle ? 0.28 : 0.14) + Math.cos(elapsed * 0.1) * 0.08;
        camera.position.x += (cameraX - camera.position.x) * cameraEase;
        camera.position.y += (cameraY - camera.position.y) * cameraEase;
        camera.position.z += (cameraZ - camera.position.z) * cameraEase;
        camera.lookAt(pointerX * 0.08, scrollArc * 0.04, 0);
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
        if (motionQuery.matches) return;
        const rect = host.getBoundingClientRect();
        targetX = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
        targetY = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
      };
      const onPointerLeave = () => {
        targetX = 0;
        targetY = 0;
      };
      const onMotionChange = () => {
        if (motionQuery.matches) {
          targetX = 0;
          targetY = 0;
          pointerX = 0;
          pointerY = 0;
          scrollProgress = scrollTarget;
        } else {
          updateScrollTarget();
        }
        syncLoop();
      };

      updateScrollTarget();
      resize();
      if (finePointer) {
        host.addEventListener("pointermove", onPointerMove, { passive: true });
        host.addEventListener("pointerleave", onPointerLeave, { passive: true });
      }
      window.addEventListener("scroll", onScroll, { passive: true });
      if ("ResizeObserver" in window) {
        resizeObserver = new ResizeObserver(resize);
        resizeObserver.observe(host);
      }
      else window.addEventListener("resize", resize, { passive: true });
      if ("IntersectionObserver" in window) {
        visibilityObserver = new IntersectionObserver((entries) => {
          visible = Boolean(entries[0]?.isIntersecting);
          syncLoop();
        }, { threshold: 0.01 });
        visibilityObserver.observe(host);
      }
      document.addEventListener("visibilitychange", syncLoop);
      motionQuery.addEventListener?.("change", onMotionChange);
      syncLoop();

      window.addEventListener("pagehide", () => {
        renderer.setAnimationLoop(null);
        if (scrollFrame) window.cancelAnimationFrame(scrollFrame);
        host.removeEventListener("pointermove", onPointerMove);
        host.removeEventListener("pointerleave", onPointerLeave);
        window.removeEventListener("scroll", onScroll);
        resizeObserver?.disconnect();
        visibilityObserver?.disconnect();
        if (!("ResizeObserver" in window)) window.removeEventListener("resize", resize);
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
