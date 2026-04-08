/* SNAKE GAME */
const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const uiScore = document.getElementById("ui-score");
const uiHigh = document.getElementById("ui-high");
const hudScore = document.getElementById("hud-score");
const startBtn = document.getElementById("startBtn");
const playerNameInput = document.getElementById("playerName");
const speedRange = document.getElementById("speedRange");
const speedVal = document.getElementById("speedVal");
const wrapBtn = document.getElementById("wrapBtn");
const snakeColor1 = document.getElementById("snakeColor1");
const snakeColor2 = document.getElementById("snakeColor2");
const resetColors = document.getElementById("resetColors");
/* GAME VARIABLES */
let gridSize = 20;
let tileCount = canvas.width / gridSize;
// Larger tiles for a bigger, more attractive snake
let gridSizeOverride = 32;
gridSize = gridSizeOverride;
tileCount = canvas.width / gridSize;
let snake = [];
let snakeLength = 3;
let vx = 0, vy = 0;
let food = { x: 10, y: 10 };
let score = 0;
let highScore = localStorage.getItem("snakeHigh") || 0;
let loopSpeed = 120;
let gameLoop = null;
let wrapWalls = true;
let playerName = "";
let gameStartTime = 0;
/* INITIAL VALUES */
uiHigh.textContent = highScore;
/* INPUT HANDLERS */
document.addEventListener("keydown", (e) => {
if (!e.key) return;
const k = e.key.toLowerCase();
// Prevent arrow keys / WASD from scrolling the page
if (["w","a","s","d","arrowup","arrowdown","arrowleft","arrowright"," "].includes(k)) {
e.preventDefault();
}
if (k === "w" || k === "arrowup") { if (vy === 0) { vx = 0; vy = -1; } }
if (k === "s" || k === "arrowdown") { if (vy === 0) { vx = 0; vy = 1; } }
if (k === "a" || k === "arrowleft") { if (vx === 0) { vx = -1; vy = 0; } }
if (k === "d" || k === "arrowright") { if (vx === 0) { vx = 1; vy = 0; } }
if (k === "p" && typeof togglePause === "function") togglePause();
});
/* TOUCH BUTTONS */
document.querySelectorAll("[data-dir]").forEach(btn => {
btn.onclick = () => {
let d = btn.dataset.dir;
if (d === "up" && vy === 0) { vx = 0; vy = -1; }
if (d === "down" && vy === 0) { vx = 0; vy = 1; }
if (d === "left" && vx === 0) { vx = -1; vy = 0; }
if (d === "right" && vx === 0) { vx = 1; vy = 0; }
};
});
/* START BUTTON */
startBtn.onclick = () => {
playerName = playerNameInput.value.trim();
if (playerName.length < 2) {
alert("Please enter your name before starting.");
return;
}
startGame();
};
/* START GAME */
function startGame() {
clearInterval(gameLoop); // FIXED
gameLoop = null;
vx = 1;
vy = 0;
snake = [];
snakeLength = 3;
for (let i = 0; i < snakeLength; i++) {
snake.push({ x: 10 - i, y: 10 });
}
score = 0;
uiScore.textContent = 0;
hudScore.textContent = 0;
gameStartTime = Date.now();
randomFood();
gameLoop = setInterval(update, loopSpeed);
}
/* MAIN UPDATE LOOP */
function update() {
let head = { x: snake[0].x + vx, y: snake[0].y + vy };
if (wrapWalls) {
if (head.x < 0) head.x = tileCount - 1;
if (head.x > tileCount - 1) head.x = 0;
if (head.y < 0) head.y = tileCount - 1;
if (head.y > tileCount - 1) head.y = 0;
} else {
if (head.x < 0 || head.x > tileCount - 1 || head.y < 0 || head.y > tileCount - 1) {
return gameOver();
}
}
for (let s of snake) {
if (s.x === head.x && s.y === head.y) {
return gameOver();
}
}
snake.unshift(head);
if (head.x === food.x && head.y === food.y) {
score++;
uiScore.textContent = score;
hudScore.textContent = score;
randomFood();
} else {
snake.pop();
}
draw();
}
/* GAME OVER */
function gameOver() {
clearInterval(gameLoop);
if (score > highScore) {
highScore = score;
localStorage.setItem("snakeHigh", highScore);
}
uiHigh.textContent = highScore;
const gameDuration = Math.floor((Date.now() - gameStartTime) / 1000);
const timeString = `${Math.floor(gameDuration / 60)}m ${gameDuration % 60}s`;
showGameOverPopup(playerName, score, timeString);
}
/* GAME OVER POPUP */
function showGameOverPopup(name, finalScore, duration) {
// Remove any existing modal
const existingModal = document.querySelector(".modal");
if (existingModal) {
// clear any previous hide timer
if (existingModal._hideTimer) clearTimeout(existingModal._hideTimer);
existingModal.remove();
}
const modal = document.createElement("div");
modal.className = "modal";
modal.style.cssText = "position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:9999;";
modal.innerHTML = `
<div class="modal-content">
<h2>Game Over!</h2>
<div class="modal-info">
<p><strong>Player Name:</strong> ${name}</p>
<p><strong>Score:</strong> ${finalScore}</p>
<p><strong>Game Duration:</strong> ${duration}</p>
</div>
</div>
`;
document.body.appendChild(modal);
// Auto-hide after 5 seconds
const hideTimer = setTimeout(() => {
if (modal && modal.parentElement) modal.remove();
}, 5000);
// store timer so it can be cleared if needed
modal._hideTimer = hideTimer;
// No Play Again button — modal will auto-hide after 5 seconds
}
/* RESTART GAME — FIXED */
function restartGame() {
clearInterval(gameLoop);
gameLoop = null;
vx = 1;
vy = 0;
snake = [];
snakeLength = 3;
score = 0;
uiScore.textContent = "0";
hudScore.textContent = "0";
// MOST IMPORTANT FIX
tileCount = canvas.width / gridSize;
ctx.fillStyle = "#111";
ctx.fillRect(0, 0, canvas.width, canvas.height);
startGame();
}
/* RANDOM FOOD */
function randomFood() {
food.x = Math.floor(Math.random() * tileCount);
food.y = Math.floor(Math.random() * tileCount);
}
/* DRAW EVERYTHING */
function draw() {
// Background
ctx.fillStyle = "#111";
ctx.fillRect(0, 0, canvas.width, canvas.height);
// Draw food with glow and rounded shape
ctx.save();
ctx.shadowColor = 'rgba(255,60,60,0.6)';
ctx.shadowBlur = 14;
ctx.fillStyle = '#ff4b4b';
roundRect(ctx, food.x * gridSize + 4, food.y * gridSize + 4, gridSize - 8, gridSize - 8, 6, true, false);
ctx.restore();
let c1 = snakeColor1.value || "#00ff99";
let c2 = snakeColor2.value || "#009966";
// Helper: rounded rect
function roundRect(ctx, x, y, w, h, r, fill, stroke) {
if (typeof r === 'number') r = {tl: r, tr: r, br: r, bl: r};
ctx.beginPath();
ctx.moveTo(x + r.tl, y);
ctx.lineTo(x + w - r.tr, y);
ctx.quadraticCurveTo(x + w, y, x + w, y + r.tr);
ctx.lineTo(x + w, y + h - r.br);
ctx.quadraticCurveTo(x + w, y + h, x + w - r.br, y + h);
ctx.lineTo(x + r.bl, y + h);
ctx.quadraticCurveTo(x, y + h, x, y + h - r.bl);
ctx.lineTo(x, y + r.tl);
ctx.quadraticCurveTo(x, y, x + r.tl, y);
ctx.closePath();
if (fill) ctx.fill();
if (stroke) ctx.stroke();
}
// Draw snake segments
snake.forEach((p, i) => {
const x = p.x * gridSize;
const y = p.y * gridSize;
ctx.save();
ctx.shadowColor = 'rgba(0,0,0,0.35)';
ctx.shadowBlur = (i === 0) ? 14 : 8;
ctx.fillStyle = (i % 2 === 0) ? c1 : c2;
// slight padding so segments look rounded and separated
roundRect(ctx, x + 4, y + 4, gridSize - 8, gridSize - 8, 8, true, false);
// highlight
ctx.globalAlpha = 0.2;
ctx.fillStyle = '#ffffff';
ctx.beginPath();
ctx.ellipse(x + gridSize * 0.35, y + gridSize * 0.35, gridSize * 0.14, gridSize * 0.1, 0, 0, Math.PI * 2);
ctx.fill();
ctx.globalAlpha = 1;
ctx.restore();
// draw eyes on head
if (i === 0) {
const eyeY = y + gridSize * 0.32;
const eyeOffset = gridSize * 0.22;
const eyeSize = Math.max(2, Math.floor(gridSize * 0.08));
ctx.fillStyle = '#fff';
ctx.beginPath(); ctx.arc(x + eyeOffset, eyeY, eyeSize, 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.arc(x + gridSize - eyeOffset, eyeY, eyeSize, 0, Math.PI * 2); ctx.fill();
ctx.fillStyle = '#000';
ctx.beginPath(); ctx.arc(x + eyeOffset, eyeY, Math.max(1, eyeSize - 1), 0, Math.PI * 2); ctx.fill();
ctx.beginPath(); ctx.arc(x + gridSize - eyeOffset, eyeY, Math.max(1, eyeSize - 1), 0, Math.PI * 2); ctx.fill();
}
});
}
/* SPEED CONTROL */
speedRange.oninput = () => {
speedVal.textContent = speedRange.value;
loopSpeed = 200 - (speedRange.value * 10);
clearInterval(gameLoop);
gameLoop = setInterval(update, loopSpeed);
};
/* WALL COLLISION */
wrapBtn.onclick = () => {
wrapWalls = !wrapWalls;
wrapBtn.textContent = wrapWalls ? "Wall Collisions: On" : "Wall Collisions: Off";
};
/* COLOR RESET */
resetColors.onclick = () => {
snakeColor1.value = "#00ff99";
snakeColor2.value = "#009966";
};