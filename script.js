
const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const img = new Image();
img.src = "shreesti.png";

let particles = [];
let W, H;

let mouse = {
    x: -1000,
    y: -1000,
    active: false
};

const GAP = 2;
const RADIUS = 125;

function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    W = window.innerWidth;
    H = window.innerHeight;

    canvas.width = W * dpr;
    canvas.height = H * dpr;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (img.complete && img.naturalWidth) {
        createParticles();
    }
}

function createParticles() {
    particles = [];

    const scale = Math.min(
        W * 0.88 / img.width,
        H * 0.85 / img.height
    );

    const w = Math.floor(img.width * scale);
    const h = Math.floor(img.height * scale);

    const ox = (W - w) / 2;
    const oy = (H - h) / 2;

    const temp = document.createElement("canvas");
    temp.width = w;
    temp.height = h;

    const tctx = temp.getContext("2d", {
        willReadFrequently: true
    });

    tctx.drawImage(img, 0, 0, w, h);

    const pixels = tctx.getImageData(0, 0, w, h).data;

    for (let y = 0; y < h; y += GAP) {
        for (let x = 0; x < w; x += GAP) {

            const i = (y * w + x) * 4;

            const r = pixels[i];
            const g = pixels[i + 1];
            const b = pixels[i + 2];

            if (r + g + b < 45) continue;

            particles.push({
                tx: ox + x,
                ty: oy + y,

                x: Math.random() * W,
                y: Math.random() * H,

                vx: 0,
                vy: 0,

                color: `rgb(${r},${g},${b})`,
                size: 1.15 + Math.random() * 0.25
            });
        }
    }
}

function animate() {
    requestAnimationFrame(animate);

    ctx.fillStyle = "rgba(0,0,0,0.22)";
    ctx.fillRect(0, 0, W, H);

    const time = performance.now() * 0.001;

    for (const p of particles) {

        let dx = p.tx - p.x;
        let dy = p.ty - p.y;

        p.vx += dx * 0.035;
        p.vy += dy * 0.035;

        if (mouse.active) {

            let mx = p.x - mouse.x;
            let my = p.y - mouse.y;

            let distance = Math.sqrt(mx * mx + my * my);

            if (distance < RADIUS && distance > 0) {

                let force = 1 - distance / RADIUS;

                let wave = Math.sin(
                    distance * 0.09 - time * 7
                );

                let push = force * (22 + wave * 18);

                p.vx += (mx / distance) * push * 0.09;
                p.vy += (my / distance) * push * 0.09;
            }
        }

        p.vx *= 0.82;
        p.vy *= 0.82;

        p.x += p.vx;
        p.y += p.vy;

        ctx.beginPath();

        ctx.fillStyle = p.color;
        ctx.shadowBlur = 3;
        ctx.shadowColor = p.color;

        ctx.arc(
            p.x,
            p.y,
            p.size,
            0,
            Math.PI * 2
        );

        ctx.fill();
    }

    ctx.shadowBlur = 0;
}

canvas.addEventListener("pointermove", (e) => {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    mouse.active = true;
});

canvas.addEventListener("touchmove", (e) => {
    const touch = e.touches[0];

    mouse.x = touch.clientX;
    mouse.y = touch.clientY;
    mouse.active = true;
}, { passive: true });

canvas.addEventListener("pointerleave", () => {
    mouse.active = false;
});

canvas.addEventListener("touchend", () => {
    mouse.active = false;
});

img.onload = () => {
    resize();
    animate();
};

img.onerror = () => {
    alert("Keep shreesti.png in the same folder as index.html");
};

window.addEventListener("resize", resize);
