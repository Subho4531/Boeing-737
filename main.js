import * as THREE from "./assets/three.module.min.js";

const variants = {
  "737-7": {
    seats: "138-153",
    range: "3,800 nm",
    length: "35.56 m",
    role: "New-route reach",
  },
  "737-8": {
    seats: "162-178",
    range: "3,500 nm",
    length: "39.52 m",
    role: "Core-market versatility",
  },
  "737-9": {
    seats: "178-193",
    range: "3,300 nm",
    length: "42.16 m",
    role: "Capacity growth",
  },
  "737-10": {
    seats: "188-204",
    range: "3,100 nm",
    length: "43.8 m",
    role: "High-demand routes",
  },
};

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function setupReveals() {
  const revealItems = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.18, rootMargin: "0px 0px -60px 0px" },
  );

  revealItems.forEach((item) => observer.observe(item));
}

function setupCounters() {
  const counters = document.querySelectorAll("[data-counter]");

  const animateCounter = (counter) => {
    const target = Number(counter.dataset.target || 0);
    const duration = reducedMotion ? 1 : 1100;
    const start = performance.now();

    const tick = (now) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      counter.textContent = Math.round(target * eased).toLocaleString("en-US");

      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };

    requestAnimationFrame(tick);
  };

  if (!("IntersectionObserver" in window)) {
    counters.forEach(animateCounter);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 },
  );

  counters.forEach((counter) => observer.observe(counter));
}

function setupVariantConsole() {
  const tabs = document.querySelectorAll(".variant-tab");
  const title = document.querySelector("#variant-title");
  const seats = document.querySelector("#variant-seats");
  const range = document.querySelector("#variant-range");
  const length = document.querySelector("#variant-length");
  const role = document.querySelector("#variant-role");

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const variant = variants[tab.dataset.variant];
      if (!variant) return;

      tabs.forEach((item) => {
        item.classList.remove("is-active");
        item.setAttribute("aria-selected", "false");
      });

      tab.classList.add("is-active");
      tab.setAttribute("aria-selected", "true");

      title.textContent = tab.dataset.variant;
      seats.textContent = variant.seats;
      range.textContent = variant.range;
      length.textContent = variant.length;
      role.textContent = variant.role;
    });
  });
}

function createWing({
  width,
  depth,
  color,
  opacity = 1,
  x = 0,
  y = 0,
  z = 0,
  rotationY = 0,
}) {
  const shape = new THREE.Shape();
  shape.moveTo(-width * 0.15, 0);
  shape.lineTo(width * 0.72, depth * 0.44);
  shape.lineTo(width * 0.48, depth);
  shape.lineTo(-width * 0.42, depth * 0.62);
  shape.lineTo(-width * 0.15, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.035,
    bevelEnabled: false,
  });

  const material = new THREE.MeshStandardMaterial({
    color,
    metalness: 0.38,
    roughness: 0.42,
    transparent: opacity < 1,
    opacity,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(Math.PI / 2, rotationY, 0);
  return mesh;
}

function setupAircraftScene() {
  const canvas = document.querySelector("#aircraft-canvas");
  if (!canvas || !("WebGLRenderingContext" in window)) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "high-performance",
  });

  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const aircraft = new THREE.Group();
  const bodyMaterial = new THREE.MeshPhysicalMaterial({
    color: 0xf7fbff,
    metalness: 0.24,
    roughness: 0.28,
    clearcoat: 0.42,
    clearcoatRoughness: 0.24,
  });
  const blueMaterial = new THREE.MeshStandardMaterial({
    color: 0x1f6df2,
    metalness: 0.18,
    roughness: 0.34,
  });
  const darkMaterial = new THREE.MeshStandardMaterial({
    color: 0x111920,
    metalness: 0.2,
    roughness: 0.3,
  });
  const glassMaterial = new THREE.MeshPhysicalMaterial({
    color: 0x143242,
    metalness: 0.1,
    roughness: 0.12,
    transmission: 0.18,
    transparent: true,
    opacity: 0.84,
  });

  const fuselage = new THREE.Mesh(new THREE.CapsuleGeometry(0.24, 3.75, 12, 32), bodyMaterial);
  fuselage.rotation.z = Math.PI / 2;
  aircraft.add(fuselage);

  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.245, 32, 16), glassMaterial);
  cockpit.scale.set(1.05, 0.6, 0.72);
  cockpit.position.set(2.08, 0.05, 0);
  aircraft.add(cockpit);

  const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.035, 0.035), blueMaterial);
  stripe.position.set(0.08, 0.18, 0.23);
  aircraft.add(stripe);

  const wingLeft = createWing({
    width: 1.84,
    depth: 1.95,
    color: 0xdfe7e2,
    x: -0.18,
    y: -0.05,
    z: -0.08,
    rotationY: 0,
  });
  const wingRight = wingLeft.clone();
  wingRight.scale.z = -1;
  wingRight.position.z = 0.08;
  aircraft.add(wingLeft, wingRight);

  const tail = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.08, 1.18), blueMaterial);
  tail.position.set(-1.82, 0.02, 0);
  tail.rotation.y = 0.05;
  aircraft.add(tail);

  const fin = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.8, 0.08), blueMaterial);
  fin.position.set(-1.86, 0.47, 0);
  fin.rotation.z = -0.24;
  aircraft.add(fin);

  const engineGeometry = new THREE.CylinderGeometry(0.14, 0.14, 0.38, 28);
  const engineLeft = new THREE.Mesh(engineGeometry, darkMaterial);
  const engineRight = new THREE.Mesh(engineGeometry, darkMaterial);
  engineLeft.rotation.x = Math.PI / 2;
  engineRight.rotation.x = Math.PI / 2;
  engineLeft.position.set(0.08, -0.28, -0.78);
  engineRight.position.set(0.08, -0.28, 0.78);
  aircraft.add(engineLeft, engineRight);

  const wingletGeometry = new THREE.BoxGeometry(0.08, 0.55, 0.08);
  const wingletLeft = new THREE.Mesh(wingletGeometry, blueMaterial);
  const wingletRight = wingletLeft.clone();
  wingletLeft.position.set(0.58, 0.25, -1.72);
  wingletRight.position.set(0.58, 0.25, 1.72);
  wingletLeft.rotation.x = 0.28;
  wingletRight.rotation.x = -0.28;
  aircraft.add(wingletLeft, wingletRight);

  scene.add(aircraft);

  const keyLight = new THREE.DirectionalLight(0xffffff, 3.8);
  keyLight.position.set(4, 5, 6);
  scene.add(keyLight);

  const cyanLight = new THREE.PointLight(0x55d9ff, 7, 7);
  cyanLight.position.set(2.8, 1.2, 2.5);
  scene.add(cyanLight);

  const greenLight = new THREE.PointLight(0x82f2b4, 4, 6);
  greenLight.position.set(-2, -0.8, -2.6);
  scene.add(greenLight);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));

  const pointer = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };
  let scrollProgress = 0;

  function resize() {
    const rect = canvas.getBoundingClientRect();
    renderer.setSize(rect.width, rect.height, false);
    camera.aspect = rect.width / rect.height;

    const isMobile = window.innerWidth < 740;
    camera.position.set(isMobile ? 3.6 : 4.7, isMobile ? 2.2 : 2.5, isMobile ? 5.8 : 6.4);
    aircraft.scale.setScalar(isMobile ? 0.62 : 0.78);
    aircraft.position.set(isMobile ? 0.35 : 1.92, isMobile ? 0.18 : -0.02, 0);
    camera.lookAt(isMobile ? 0.12 : 1.12, 0, 0);
    camera.updateProjectionMatrix();
  }

  function updateScroll() {
    scrollProgress = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1);
  }

  function handlePointer(event) {
    target.x = (event.clientX / window.innerWidth - 0.5) * 2;
    target.y = (event.clientY / window.innerHeight - 0.5) * 2;
  }

  function render(now = 0) {
    pointer.x += (target.x - pointer.x) * 0.055;
    pointer.y += (target.y - pointer.y) * 0.055;

    aircraft.rotation.y = -0.52 + pointer.x * 0.16 + scrollProgress * 0.5;
    aircraft.rotation.x = 0.08 - pointer.y * 0.08 + scrollProgress * 0.08;
    aircraft.rotation.z = 0.09 - scrollProgress * 0.22 + Math.sin(now * 0.0007) * 0.018;
    aircraft.position.y += (Math.sin(now * 0.0006) * 0.025 - aircraft.position.y * 0.001) * 0.02;

    renderer.render(scene, camera);

    if (!reducedMotion) {
      requestAnimationFrame(render);
    }
  }

  resize();
  updateScroll();
  render();

  window.addEventListener("resize", resize);
  window.addEventListener("scroll", updateScroll, { passive: true });
  window.addEventListener("pointermove", handlePointer, { passive: true });
}

setupReveals();
setupCounters();
setupVariantConsole();
setupAircraftScene();
