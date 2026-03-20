const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const highScoreEl = document.getElementById("highScore");
const finalScoreEl = document.getElementById("finalScore");
const gameOverEl = document.getElementById("gameOver");
const levelUpMessageEl = document.getElementById("levelUpMessage");

const speedSelect = document.getElementById("speedSelect");
const colorSelect = document.getElementById("colorSelect");
const levelSelect = document.getElementById("levelSelect");
const currentLevelEl = document.getElementById("currentLevel");
const unlockedLevelEl = document.getElementById("unlockedLevel");

const box = 18;
const rows = canvas.height / box;
const cols = canvas.width / box;

let snake = [];
let direction = "RIGHT";
let food = null;
let bonusFood = null;
let score = 0;
let highScore = Number(localStorage.getItem("snakeHighScore")) || 0;
let unlockedLevel = Number(localStorage.getItem("snakeUnlockedLevel")) || 1;
let currentLevel = 1;
let gameLoop = null;
let gameStarted = false;
let bonusTimeout = null;
let bonusSpawnTimer = null;

const colorThemes = {
  classic: { head: "#24340d", body: "#2f3f0f", inner: "#3e5312", eye: "#9bbc0f" },
  blue:    { head: "#0f2d3a", body: "#16495c", inner: "#2a6f8a", eye: "#c7f1ff" },
  purple:  { head: "#3d1048", body: "#5d1a6d", inner: "#7f2d96", eye: "#f5d8ff" },
  red:     { head: "#4a1212", body: "#6b1b1b", inner: "#962c2c", eye: "#ffd6d6" }
};

highScoreEl.textContent = highScore;
updateUnlockedLevelsUI();

function initGame() {
  snake = [
    { x: 9 * box, y: 10 * box },
    { x: 8 * box, y: 10 * box },
    { x: 7 * box, y: 10 * box }
  ];

  direction = "RIGHT";
  score = 0;
  food = generateFood();
  bonusFood = null;
  gameStarted = false;
  scoreEl.textContent = score;
  currentLevel = Number(levelSelect.value);
  currentLevelEl.textContent = currentLevel;
  unlockedLevelEl.textContent = unlockedLevel;

  gameOverEl.classList.add("hidden");
  levelUpMessageEl.classList.add("hidden");

  clearInterval(gameLoop);
  clearTimeout(bonusTimeout);
  clearInterval(bonusSpawnTimer);

  startBonusSpawner();
  draw();
}

function updateUnlockedLevelsUI() {
  unlockedLevelEl.textContent = unlockedLevel;

  [...levelSelect.options].forEach((option) => {
    const level = Number(option.value);
    if (level <= unlockedLevel) {
      option.disabled = false;
      option.textContent = `Level ${level}`;
    } else {
      option.disabled = true;
      option.textContent = `Level ${level} (Locked)`;
    }
  });
}

function generateFood() {
  let newFood;
  while (true) {
    newFood = {
      x: Math.floor(Math.random() * cols) * box,
      y: Math.floor(Math.random() * rows) * box
    };

    const onSnake = snake.some(seg => seg.x === newFood.x && seg.y === newFood.y);
    const onBonus = bonusFood && bonusFood.x === newFood.x && bonusFood.y === newFood.y;

    if (!onSnake && !onBonus) break;
  }
  return newFood;
}

function spawnBonusFood() {
  if (!gameStarted) return;
  if (bonusFood) return;

  if (Math.random() < 0.7) {
    bonusFood = generateFood();

    bonusTimeout = setTimeout(() => {
      bonusFood = null;
      draw();
    }, 3000);
  }

  draw();
}

function startBonusSpawner() {
  bonusSpawnTimer = setInterval(() => {
    spawnBonusFood();
  }, randomBetween(15000, 35000));
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function getWallsByLevel(level) {
  const walls = [];

  if (level >= 2) {
    for (let i = 5; i < 15; i++) {
      walls.push({ x: i * box, y: 6 * box });
    }
  }

  if (level >= 3) {
    for (let i = 5; i < 15; i++) {
      walls.push({ x: i * box, y: 13 * box });
    }
  }

  if (level >= 4) {
    for (let i = 2; i < 8; i++) {
      walls.push({ x: 4 * box, y: i * box });
      walls.push({ x: 15 * box, y: i * box });
    }
  }

  if (level >= 5) {
    for (let i = 7; i < 13; i++) {
      walls.push({ x: 9 * box, y: i * box });
    }
  }

  return walls;
}

function drawRect(x, y, size, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, size, size);
}

function drawFoodItems() {
  drawRect(food.x, food.y, box, "#24340d");
  drawRect(food.x + 5, food.y + 5, 8, "#9bbc0f");

  if (bonusFood) {
    drawRect(bonusFood.x, bonusFood.y, box, "#6b0f0f");
    drawRect(bonusFood.x + 4, bonusFood.y + 4, 10, "#ffd54d");
  }
}

function drawSnake() {
  const theme = colorThemes[colorSelect.value];

  snake.forEach((segment, index) => {
    if (index === 0) {
      drawRect(segment.x, segment.y, box, theme.head);
      drawRect(segment.x + 4, segment.y + 4, 4, theme.eye);
    } else {
      drawRect(segment.x, segment.y, box, theme.body);
      drawRect(segment.x + 3, segment.y + 3, 12, theme.inner);
    }
  });
}

function drawWalls() {
  const walls = getWallsByLevel(currentLevel);
  walls.forEach(wall => {
    drawRect(wall.x, wall.y, box, "#314108");
  });
}

function drawBorder() {
  ctx.strokeStyle = "#24340d";
  ctx.lineWidth = 4;
  ctx.strokeRect(0, 0, canvas.width, canvas.height);
}

function drawStartMessage() {
  if (!gameStarted) {
    ctx.fillStyle = "#1f2f0a";
    ctx.font = "bold 20px Arial";
    ctx.textAlign = "center";
    ctx.fillText("Press Space to Start", canvas.width / 2, canvas.height / 2);
  }
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawWalls();
  drawFoodItems();
  drawSnake();
  drawBorder();
  drawStartMessage();
}

function startGame() {
  if (gameStarted) return;
  gameStarted = true;
  clearInterval(gameLoop);
  gameLoop = setInterval(update, Number(speedSelect.value));
}

function unlockNextLevelIfNeeded() {
  const thresholds = {
    1: 8,
    2: 16,
    3: 25,
    4: 35
  };

  if (currentLevel < 5 && score >= thresholds[currentLevel] && unlockedLevel < currentLevel + 1) {
    unlockedLevel = currentLevel + 1;
    localStorage.setItem("snakeUnlockedLevel", unlockedLevel);
    updateUnlockedLevelsUI();

    levelUpMessageEl.classList.remove("hidden");
    setTimeout(() => {
      levelUpMessageEl.classList.add("hidden");
    }, 1800);
  }
}

function update() {
  let headX = snake[0].x;
  let headY = snake[0].y;

  if (direction === "LEFT") headX -= box;
  if (direction === "RIGHT") headX += box;
  if (direction === "UP") headY -= box;
  if (direction === "DOWN") headY += box;

  const newHead = { x: headX, y: headY };

  if (headX < 0 || headY < 0 || headX >= canvas.width || headY >= canvas.height) {
    endGame();
    return;
  }

  const walls = getWallsByLevel(currentLevel);
  for (const wall of walls) {
    if (wall.x === newHead.x && wall.y === newHead.y) {
      endGame();
      return;
    }
  }

  for (let i = 0; i < snake.length; i++) {
    if (snake[i].x === newHead.x && snake[i].y === newHead.y) {
      endGame();
      return;
    }
  }

  snake.unshift(newHead);

  if (newHead.x === food.x && newHead.y === food.y) {
    score += 1;
    scoreEl.textContent = score;
    food = generateFood();
    unlockNextLevelIfNeeded();
  } else if (bonusFood && newHead.x === bonusFood.x && newHead.y === bonusFood.y) {
    score += 5;
    scoreEl.textContent = score;
    bonusFood = null;
    clearTimeout(bonusTimeout);
    unlockNextLevelIfNeeded();
  } else {
    snake.pop();
  }

  if (score > highScore) {
    highScore = score;
    localStorage.setItem("snakeHighScore", highScore);
    highScoreEl.textContent = highScore;
  }

  draw();
}

function endGame() {
  clearInterval(gameLoop);
  finalScoreEl.textContent = score;
  gameStarted = false;
  gameOverEl.classList.remove("hidden");
}

document.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();

  if (key === " " || e.code === "Space") {
    if (!gameStarted) {
      if (!gameOverEl.classList.contains("hidden")) {
        initGame();
      }
      startGame();
    }
    return;
  }

  if (!gameStarted) return;

  if ((key === "arrowleft" || key === "a") && direction !== "RIGHT") {
    direction = "LEFT";
  } else if ((key === "arrowright" || key === "d") && direction !== "LEFT") {
    direction = "RIGHT";
  } else if ((key === "arrowup" || key === "w") && direction !== "DOWN") {
    direction = "UP";
  } else if ((key === "arrowdown" || key === "s") && direction !== "UP") {
    direction = "DOWN";
  }
});

speedSelect.addEventListener("change", () => {
  if (gameStarted) {
    clearInterval(gameLoop);
    gameLoop = setInterval(update, Number(speedSelect.value));
  }
});

colorSelect.addEventListener("change", draw);
levelSelect.addEventListener("change", initGame);

initGame();