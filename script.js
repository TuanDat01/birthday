const screenIds = ["hero-screen", "gift-screen", "card-screen", "gallery-screen"];

const state = {
  uploadedUrls: [],
  defaultImages: [
    "./assets/photos/photo-1.svg",
    "./assets/photos/photo-2.svg",
    "./assets/photos/photo-3.svg",
    "./assets/photos/photo-4.svg",
    "./assets/photos/photo-5.svg",
    "./assets/photos/photo-6.svg",
  ],
};

const canvas = document.getElementById("heart-canvas");
const ctx = canvas.getContext("2d");
const giftButton = document.getElementById("gift-button");
const toGalleryButton = document.getElementById("to-gallery");
const imageUploadInput = document.getElementById("image-upload");
const carousel3d = document.getElementById("carousel-3d");

const animationConfig = {
  totalDuration: 6000,
  settleDuration: 1900,
  holdDuration: 2200,
  particleSize: 12,
  sampleStep: 6,
};

function setScreenVisible(nextId) {
  screenIds.forEach((id) => {
    const section = document.getElementById(id);
    const isActive = id === nextId;
    section.classList.toggle("active", isActive);
    section.setAttribute("aria-hidden", String(!isActive));
  });
}

function createTargetsFromText() {
  const buffer = document.createElement("canvas");
  buffer.width = 420;
  buffer.height = 420;
  const bctx = buffer.getContext("2d");
  bctx.clearRect(0, 0, buffer.width, buffer.height);

  bctx.textAlign = "center";
  bctx.fillStyle = "#ffffff";
  bctx.font = "700 52px Segoe UI";
  bctx.fillText("happy birthday", 210, 190);
  bctx.font = "700 62px Segoe UI";
  bctx.fillText("emmiuu", 210, 260);

  const pixels = bctx.getImageData(0, 0, buffer.width, buffer.height).data;
  const points = [];

  for (let y = 0; y < buffer.height; y += animationConfig.sampleStep) {
    for (let x = 0; x < buffer.width; x += animationConfig.sampleStep) {
      const alpha = pixels[(y * buffer.width + x) * 4 + 3];
      if (alpha > 100) {
        points.push({ x, y });
      }
    }
  }

  return points;
}

function drawHeart(x, y, size, alpha = 1) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `${size}px Arial`;
  ctx.textAlign = "center";
  ctx.fillStyle = "#ff71b8";
  ctx.fillText("❤", x, y);
  ctx.restore();
}

function runHeartAnimation() {
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (prefersReducedMotion) {
    return Promise.resolve();
  }

  const targets = createTargetsFromText();
  const particles = targets.slice(0, 260).map((target, index) => {
    const fromLeft = index % 2 === 0;
    const startX = fromLeft ? 36 + Math.random() * 62 : 322 + Math.random() * 62;
    const startY = 338 + Math.random() * 50;

    return {
      x: startX,
      y: startY,
      startX,
      startY,
      targetX: target.x,
      targetY: target.y,
      delay: index * 9,
    };
  });

  return new Promise((resolve) => {
    const startedAt = performance.now();

    const tick = (now) => {
      const elapsed = now - startedAt;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const gradient = ctx.createRadialGradient(210, 140, 30, 210, 200, 260);
      gradient.addColorStop(0, "rgba(255, 143, 195, 0.16)");
      gradient.addColorStop(1, "rgba(255, 143, 195, 0)");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle, index) => {
        const local = elapsed - particle.delay;
        if (local < 0) {
          drawHeart(particle.startX, particle.startY, 9, 0.42);
          return;
        }

        const rawProgress = Math.min(local / animationConfig.settleDuration, 1);
        const easedProgress = 1 - (1 - rawProgress) ** 3;
        const sway = Math.sin((elapsed + index * 5) * 0.012) * (5 - 5 * easedProgress);

        particle.x = particle.startX + (particle.targetX - particle.startX) * easedProgress + sway;
        particle.y = particle.startY + (particle.targetY - particle.startY) * easedProgress;

        drawHeart(
          particle.x,
          particle.y,
          animationConfig.particleSize - 2 * easedProgress,
          0.58 + 0.42 * easedProgress,
        );
      });

      const holdStart = animationConfig.totalDuration - animationConfig.holdDuration;
      if (elapsed > holdStart) {
        const pulse = 0.85 + 0.15 * Math.sin(elapsed * 0.01);
        ctx.save();
        ctx.globalAlpha = pulse;
        ctx.textAlign = "center";
        ctx.fillStyle = "#ffd0e8";
        ctx.font = "700 48px Segoe UI";
        ctx.fillText("happy birthday", 210, 190);
        ctx.font = "700 58px Segoe UI";
        ctx.fillText("emmiuu", 210, 260);
        ctx.restore();
      }

      if (elapsed < animationConfig.totalDuration) {
        requestAnimationFrame(tick);
      } else {
        resolve();
      }
    };

    requestAnimationFrame(tick);
  });
}

function renderCarousel(imageUrls) {
  carousel3d.innerHTML = "";
  const images = imageUrls.length > 0 ? imageUrls : state.defaultImages;
  const angle = 360 / images.length;
  const radius = images.length < 6 ? 220 : 260;

  images.forEach((src, index) => {
    const item = document.createElement("figure");
    item.className = "carousel-item";
    item.style.transform = `rotateY(${angle * index}deg) translateZ(${radius}px)`;

    const img = document.createElement("img");
    img.loading = "lazy";
    img.src = src;
    img.alt = `Ảnh kỷ niệm ${index + 1}`;

    item.appendChild(img);
    carousel3d.appendChild(item);
  });
}

function resetUploadedUrls() {
  state.uploadedUrls.forEach((url) => URL.revokeObjectURL(url));
  state.uploadedUrls = [];
}

function attachEvents() {
  giftButton.addEventListener("click", () => {
    giftButton.classList.add("opened");
    setTimeout(() => setScreenVisible("card-screen"), 480);
  });

  toGalleryButton.addEventListener("click", () => {
    setScreenVisible("gallery-screen");
    renderCarousel(state.uploadedUrls);
  });

  imageUploadInput.addEventListener("change", (event) => {
    const files = Array.from(event.target.files ?? []);
    resetUploadedUrls();

    if (files.length > 0) {
      state.uploadedUrls = files.map((file) => URL.createObjectURL(file));
    }

    renderCarousel(state.uploadedUrls);
  });

  window.addEventListener("beforeunload", resetUploadedUrls);
}

async function bootstrap() {
  attachEvents();
  renderCarousel([]);
  await runHeartAnimation();
  setScreenVisible("gift-screen");
}

bootstrap();
