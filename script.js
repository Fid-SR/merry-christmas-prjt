// ===== 1. Typing effect =====
const jobs = ["Full-Stack Developer", "Chatbot Builder", "Embedded Systems"];
const typing = document.getElementById("typing");
let job = 0, letters = 0, deleting = false;

function type() {
  const word = jobs[job];
  letters += deleting ? -1 : 1;
  typing.textContent = word.slice(0, letters);
  let wait = deleting ? 40 : 90;

  if (letters === word.length) {          // word finished: pause, then erase
    deleting = true;
    wait = 1500;
  } else if (letters === 0) {             // word erased: go to the next one
    deleting = false;
    job = (job + 1) % jobs.length;
  }
  setTimeout(type, wait);
}
type();

// ===== 2. Hanging badge =====
const stage = document.getElementById("stage");
const strap = document.getElementById("strap");
const badge = document.getElementById("badge");
const card = document.getElementById("card");

const restY = 130;              // how low the badge hangs
let x = 80, y = restY;          // position of the clip (x = 0 is the middle)
let speedX = 0, speedY = 0;
let spin = 0, spinSpeed = 0;    // 3D flip angle
let side = 0;                   // angle where the card wants to stop
let dragging = false;
let grabX, grabY, startX, startY;

// Mouse or finger position, measured from the top center of the stage
function pointer(e) {
  const box = stage.getBoundingClientRect();
  return { x: e.clientX - box.left - box.width / 2, y: e.clientY - box.top };
}

badge.addEventListener("pointerdown", (e) => {
  const p = pointer(e);
  dragging = true;
  grabX = p.x - x;
  grabY = p.y - y;
  startX = p.x;
  startY = p.y;
  badge.setPointerCapture(e.pointerId);
});

badge.addEventListener("pointermove", (e) => {
  if (!dragging) return;
  const p = pointer(e);
  speedX = p.x - grabX - x;     // remember the speed to "throw" the badge
  speedY = p.y - grabY - y;
  x += speedX;
  y += speedY;
  spinSpeed += speedX * 0.08;   // moving sideways makes it turn
});

badge.addEventListener("pointerup", (e) => {
  const p = pointer(e);
  dragging = false;
  // A simple click (no movement) flips the card
  if (Math.hypot(p.x - startX, p.y - startY) < 5) side += 180;
});
badge.addEventListener("pointercancel", () => dragging = false);

badge.addEventListener("keydown", (e) => {
  if (e.key === "Enter") side += 180;
});

function animate() {
  if (!dragging) {
    speedX += -x * 0.01;              // pull back to the middle
    speedY += (restY - y) * 0.03;     // elastic strap
    speedX *= 0.96;                   // friction
    speedY *= 0.9;
    x += speedX;
    y += speedY;
  }

  // Turn smoothly toward the front or the back
  spinSpeed += (side - spin) * 0.02;
  spinSpeed *= 0.9;
  spin += spinSpeed;

  const angle = Math.atan2(-x, Math.max(y, 50)); // tilt of the strap
  const length = Math.hypot(x, y);

  strap.style.height = length + "px";
  strap.style.transform = `translateX(-50%) rotate(${angle}rad)`;
  badge.style.transform = `translate(${stage.clientWidth / 2 + x}px, ${y}px) rotate(${angle}rad)`;
  card.style.transform = `rotateY(${spin}deg)`;

  requestAnimationFrame(animate);
}
animate();
