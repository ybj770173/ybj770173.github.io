(() => {
  const canvas = document.querySelector('#game-board');
  const scoreElement = document.querySelector('#score');
  const highScoreElement = document.querySelector('#high-score');
  const statusElement = document.querySelector('#game-status');
  const startButton = document.querySelector('#start-game');
  const pauseButton = document.querySelector('#pause-game');
  const restartButton = document.querySelector('#restart-game');
  const directionButtons = document.querySelectorAll('[data-direction]');

  if (!(canvas instanceof HTMLCanvasElement) || !scoreElement || !highScoreElement || !statusElement || !startButton || !pauseButton || !restartButton) return;
  const context = canvas.getContext('2d');
  if (!context) return;

  const gridSize = 20;
  const cellSize = canvas.width / gridSize;
  const speed = 115;
  const directions = {
    up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 }
  };
  const keyDirections = {
    ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
    w: 'up', a: 'left', s: 'down', d: 'right'
  };

  let snake;
  let food;
  let direction;
  let queuedDirection;
  let score = 0;
  let highScore = readHighScore();
  let timer = null;
  let state = 'idle';

  function readHighScore() {
    try { return Number.parseInt(localStorage.getItem('snake-high-score') || '0', 10) || 0; } catch { return 0; }
  }

  function saveHighScore() {
    try { localStorage.setItem('snake-high-score', String(highScore)); } catch { /* Optional storage. */ }
  }

  function setStatus(message, error = false) {
    statusElement.textContent = message;
    statusElement.classList.toggle('is-error', error);
  }

  function stopTimer() {
    if (timer !== null) { window.clearInterval(timer); timer = null; }
  }

  function createFood() {
    let next;
    do { next = { x: Math.floor(Math.random() * gridSize), y: Math.floor(Math.random() * gridSize) }; }
    while (snake.some((part) => part.x === next.x && part.y === next.y));
    return next;
  }

  function updateScore() {
    scoreElement.textContent = String(score);
    highScoreElement.textContent = String(highScore);
  }

  function resetGame() {
    stopTimer();
    snake = [{ x: 10, y: 10 }, { x: 9, y: 10 }, { x: 8, y: 10 }];
    direction = directions.right;
    queuedDirection = direction;
    score = 0;
    state = 'idle';
    food = createFood();
    updateScore();
    pauseButton.disabled = true;
    pauseButton.textContent = 'Pause';
    setStatus('Press Start to play.');
    draw();
  }

  function startGame() {
    if (state === 'running') return;
    if (state === 'game-over') resetGame();
    state = 'running';
    pauseButton.disabled = false;
    setStatus('Playing ??use the arrow keys, WASD, or touch controls.');
    stopTimer();
    timer = window.setInterval(tick, speed);
  }

  function togglePause() {
    if (state === 'running') {
      state = 'paused'; stopTimer(); pauseButton.textContent = 'Resume'; setStatus('Paused.');
    } else if (state === 'paused') {
      state = 'running'; pauseButton.textContent = 'Pause'; setStatus('Playing ??stay sharp.');
      stopTimer(); timer = window.setInterval(tick, speed);
    }
  }

  function setDirection(name) {
    const next = directions[name];
    if (!next || state === 'game-over') return;
    const current = queuedDirection || direction;
    if (next.x + current.x === 0 && next.y + current.y === 0) return;
    queuedDirection = next;
  }

  function tick() {
    direction = queuedDirection;
    const head = snake[0];
    const nextHead = { x: head.x + direction.x, y: head.y + direction.y };
    const hitWall = nextHead.x < 0 || nextHead.x >= gridSize || nextHead.y < 0 || nextHead.y >= gridSize;
    const willEat = nextHead.x === food.x && nextHead.y === food.y;
    const bodyToCheck = willEat ? snake : snake.slice(0, -1);
    const hitSelf = bodyToCheck.some((part) => part.x === nextHead.x && part.y === nextHead.y);
    if (hitWall || hitSelf) {
      state = 'game-over'; stopTimer(); pauseButton.disabled = true;
      setStatus('Game over. Press Restart or Start to try again.', true); draw(); return;
    }
    snake.unshift(nextHead);
    if (willEat) {
      score += 1;
      if (score > highScore) { highScore = score; saveHighScore(); }
      food = createFood(); updateScore();
    } else snake.pop();
    draw();
  }

  function drawCell(part, color, radius = 0.2) {
    const gap = 2;
    const size = cellSize - gap * 2;
    context.fillStyle = color;
    context.beginPath();
    context.roundRect(part.x * cellSize + gap, part.y * cellSize + gap, size, size, cellSize * radius);
    context.fill();
  }

  function draw() {
    context.fillStyle = '#070b14'; context.fillRect(0, 0, canvas.width, canvas.height);
    context.strokeStyle = '#101a2d'; context.lineWidth = 1;
    for (let i = 1; i < gridSize; i += 1) {
      context.beginPath(); context.moveTo(i * cellSize, 0); context.lineTo(i * cellSize, canvas.height); context.stroke();
      context.beginPath(); context.moveTo(0, i * cellSize); context.lineTo(canvas.width, i * cellSize); context.stroke();
    }
    drawCell(food, '#fda4af', 0.5);
    snake.forEach((part, index) => drawCell(part, index === 0 ? '#81e6d9' : '#4fd1c5'));
  }

  function handleKey(event) {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    const name = keyDirections[key];
    if (name) { event.preventDefault(); setDirection(name); }
    if (key === 'p') togglePause();
  }

  document.addEventListener('keydown', handleKey, { passive: false });
  startButton.addEventListener('click', startGame);
  pauseButton.addEventListener('click', togglePause);
  restartButton.addEventListener('click', resetGame);
  directionButtons.forEach((button) => button.addEventListener('click', () => setDirection(button.dataset.direction)));
  resetGame();
})();
