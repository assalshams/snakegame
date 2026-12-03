const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const playerNameEl = document.getElementById("displayPlayerName");
const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const finalScore = document.getElementById("finalScore");
const startBtn = document.getElementById("startBtn");
const restartBtn = document.getElementById("restartBtn");
const changePlayerBtn = document.getElementById("changePlayerBtn");

const box = 20;
const canvasSize = 400;
const tileCount = canvasSize / box;

let gameSpeed = 250;
const minGameSpeed = 80; 
const speedStep = 15; 

const foodTypes = [
{ emoji: "🍎", weight: 50, value: 2, growth: 2 },
{ emoji: "🍍", weight: 25, value: 3, growth: 3 },
{ emoji: "🍓", weight: 15, value: 4, growth: 4 },
{ emoji: "⭐", weight: 7, value: 5, growth: 5 },
{ emoji: "💎", weight: 3, value: 6, growth: 6 }
];

let snake, direction, nextDirection, food, score, growSegments;
let gameInterval = null;
let isGameRunning = false;

let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;
let playerName = localStorage.getItem("snakePlayerName") || "";
highScoreEl.textContent = highScore;

function setupPlayer() {
if (!playerName) {
playerName = prompt("Enter your name:") || "Player";
localStorage.setItem("snakePlayerName", playerName);
}
playerNameEl.textContent = playerName;
}

function changePlayer() {
const newName = prompt("Enter new player name:");
if (newName !== null) {
playerName = newName.trim() || "Player";
localStorage.setItem("snakePlayerName", playerName);
playerNameEl.textContent = playerName;
resetAndShowStart();
}
}

function resetAndShowStart() {
stopGame();
resetGame();
drawScene();
gameOverScreen.classList.add("hidden");
startScreen.classList.remove("hidden");
}

function stopGame() {
if (gameInterval) clearInterval(gameInterval);
gameInterval = null;
isGameRunning = false;
}

function resetGame() {
snake = [{ x: 200, y: 200 }, { x: 180, y: 200 }, { x:160, y:200 }];
direction = "RIGHT";
nextDirection = "RIGHT";
score = 0;
growSegments =0;
gameSpeed =250;
scoreEl.textContent = score;
food = randomFoodPosition();
}

function getRandomFood() {
const totalWeight = foodTypes.reduce((sum, item) => sum + item.weight, 0);
let random = Math.floor(Math.random() * totalWeight);

for (const type of foodTypes) {
if (random < type.weight) return type;
random -= type.weight;
}

return foodTypes[0];
}

function randomFoodPosition() {
let newFood;

do {
const type = getRandomFood();
newFood = {
x: Math.floor(Math.random() * tileCount) * box,
y: Math.floor(Math.random() * tileCount) * box,
...type
};
} while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));

return newFood;
}

function getRandomFood() {
const totalWeight = foodTypes.reduce((sum, item) => sum + item.weight, 0);
let random = Math.floor(Math.random() * totalWeight);

for (const type of foodTypes) {
if (random < type.weight) return type;
random -= type.weight;
}

return foodTypes[0];
}

function randomFoodPosition() {
let newFood;

do {
const type = getRandomFood();
newFood = {
x: Math.floor(Math.random() * tileCount) * box,
y: Math.floor(Math.random() * tileCount) * box,
...type
};
} while (snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));

return newFood;
}

function drawScene() {
ctx.clearRect(0, 0, canvas.width, canvas.height);

ctx.strokeStyle = "rgba(255,255,255,0.03)";
for (let i = 0; i < canvasSize; i += box) {
ctx.strokeRect(i, 0, box, canvasSize);
ctx.strokeRect(0, i, canvasSize, box);
}

ctx.font = "18px Arial";
ctx.textAlign = "center";
ctx.textBaseline = "middle";
ctx.fillText(food.emoji, food.x + box / 2, food.y + box / 2);

snake.forEach(segment => {
ctx.fillStyle = "#22d3ee";
ctx.shadowBlur = 10;
ctx.shadowColor = "#22d3ee";
ctx.beginPath();
ctx.roundRect(segment.x + 1, segment.y + 1, box - 2, box - 2, 5);
ctx.fill();
});

ctx.shadowBlur = 0;
}

function moveSnake() {
direction = nextDirection;
const head = { ...snake[0] };

if (direction === "UP") head.y -= box;
if (direction === "DOWN") head.y += box;
if (direction === "LEFT") head.x -= box;
if (direction === "RIGHT") head.x += box;

snake.unshift(head);

if (head.x === food.x && head.y === food.y) {
score += food.value;
growSegments += food.growth - 1;
scoreEl.textContent = score;

gameSpeed = Math.max(minGameSpeed, gameSpeed - speedStep); 
clearInterval(gameInterval);
gameInterval = setInterval(gameLoop, gameSpeed);
isGameRunning = true;


if (score > highScore) {
highScore = score;
localStorage.setItem("snakeHighScore", highScore);
highScoreEl.textContent = highScore;
}

food = randomFoodPosition();
}

if (growSegments > 0) {
growSegments--;
} else {
snake.pop();
}
}

function gameLoop() {
moveSnake();
const head = snake[0];

if (
head.x < 0 ||
head.y < 0 ||
head.x >= canvasSize ||
head.y >= canvasSize ||
snake.slice(1).some(s => s.x === head.x && s.y === head.y)
) {
stopGame();
finalScore.textContent = score;
gameOverScreen.classList.remove("hidden");
return;
}

drawScene();
}

function startGame() {
if (isGameRunning) return;

resetGame();
startScreen.classList.add("hidden");
gameOverScreen.classList.add("hidden");
isGameRunning = true;
gameInterval = setInterval(gameLoop, gameSpeed);
}

document.addEventListener("keydown", e => {
if (e.key === "ArrowUp" && direction !== "DOWN") nextDirection = "UP";
else if (e.key === "ArrowDown" && direction !== "UP") nextDirection = "DOWN";
else if (e.key === "ArrowLeft" && direction !== "RIGHT") nextDirection = "LEFT";
else if (e.key === "ArrowRight" && direction !== "LEFT") nextDirection = "RIGHT";

if (!isGameRunning && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) {
startGame();
}
});

startBtn.onclick = startGame;
restartBtn.onclick = startGame;
changePlayerBtn.onclick = changePlayer;

setupPlayer();
resetGame();
drawScene();

