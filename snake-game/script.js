document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score-value');
    const finalScoreElement = document.getElementById('final-score');
    const overlay = document.getElementById('game-overlay');
    const restartBtn = document.getElementById('restart-btn');

    // Game constants
    const GRID_SIZE = 20;
    const TILE_COUNT = canvas.width / GRID_SIZE;
    const GAME_SPEED = 100; // ms

    // Game state
    let score = 0;
    let snake = [];
    let food = {};
    let dx = 0;
    let dy = 0;
    let gameLoop;
    let isGameOver = false;

    // Input state
    let lastKey = '';

    // Initialize game
    function initGame() {
        score = 0;
        scoreElement.textContent = score;
        snake = [
            { x: 10, y: 10 },
            { x: 9, y: 10 },
            { x: 8, y: 10 }
        ];
        // Initial direction: Right
        dx = 1;
        dy = 0;
        lastKey = 'ArrowRight';
        isGameOver = false;

        spawnFood();
        overlay.classList.add('hidden');

        if (gameLoop) clearInterval(gameLoop);
        gameLoop = setInterval(update, GAME_SPEED);
    }

    function spawnFood() {
        food = {
            x: Math.floor(Math.random() * TILE_COUNT),
            y: Math.floor(Math.random() * TILE_COUNT)
        };
        // Ensure food doesn't spawn on snake
        snake.forEach(segment => {
            if (segment.x === food.x && segment.y === food.y) {
                spawnFood();
            }
        });
    }

    function update() {
        if (isGameOver) return;

        // Move snake head
        const head = { x: snake[0].x + dx, y: snake[0].y + dy };

        // Check collision with walls
        if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
            gameOver();
            return;
        }

        // Check collision with self
        for (let i = 0; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                gameOver();
                return;
            }
        }

        snake.unshift(head);

        // Check if ate food
        if (head.x === food.x && head.y === food.y) {
            score += 10;
            scoreElement.textContent = score;
            spawnFood();
        } else {
            snake.pop();
        }

        draw();
    }

    function draw() {
        // Clear canvas
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Draw Food
        ctx.fillStyle = '#e74c3c';
        ctx.beginPath();
        ctx.arc(
            food.x * GRID_SIZE + GRID_SIZE/2,
            food.y * GRID_SIZE + GRID_SIZE/2,
            GRID_SIZE/2 - 2,
            0, Math.PI * 2
        );
        ctx.fill();

        // Draw Snake
        ctx.fillStyle = '#2ecc71';
        snake.forEach((segment, index) => {
            // Make head a slightly different color
            if (index === 0) ctx.fillStyle = '#27ae60';
            else ctx.fillStyle = '#2ecc71';

            ctx.fillRect(
                segment.x * GRID_SIZE,
                segment.y * GRID_SIZE,
                GRID_SIZE - 2,
                GRID_SIZE - 2
            );
        });
    }

    function gameOver() {
        isGameOver = true;
        clearInterval(gameLoop);
        finalScoreElement.textContent = score;
        overlay.classList.remove('hidden');
    }

    // Keyboard controls
    document.addEventListener('keydown', (e) => {
        // Prevent reverse direction
        if ((e.key === 'ArrowUp' && lastKey !== 'ArrowDown') ||
            (e.key === 'ArrowDown' && lastKey !== 'ArrowUp') ||
            (e.key === 'ArrowLeft' && lastKey !== 'ArrowRight') ||
            (e.key === 'ArrowRight' && lastKey !== 'ArrowLeft')) {

            changeDirection(e.key);
        }
    });

    function changeDirection(key) {
        // Prevent multiple direction changes in one tick (logic simplified here)
        // Ideally we queue moves, but for simple snake:
        switch(key) {
            case 'ArrowUp':    dx = 0; dy = -1; break;
            case 'ArrowDown':  dx = 0; dy = 1; break;
            case 'ArrowLeft':  dx = -1; dy = 0; break;
            case 'ArrowRight': dx = 1; dy = 0; break;
        }
        lastKey = key;
    }

    // --- Mobile Swipe Controls ---
    let touchStartX = 0;
    let touchStartY = 0;

    document.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].screenX;
        touchStartY = e.changedTouches[0].screenY;
    }, { passive: false }); // passive: false allows preventDefault if needed

    document.addEventListener('touchmove', (e) => {
        // Prevent scrolling while playing
        if (!isGameOver) {
            e.preventDefault();
        }
    }, { passive: false });

    document.addEventListener('touchend', (e) => {
        if (isGameOver) return;

        const touchEndX = e.changedTouches[0].screenX;
        const touchEndY = e.changedTouches[0].screenY;

        handleSwipe(touchStartX, touchStartY, touchEndX, touchEndY);
    });

    function handleSwipe(startX, startY, endX, endY) {
        const diffX = endX - startX;
        const diffY = endY - startY;

        // Minimum swipe distance to trigger
        if (Math.abs(diffX) < 30 && Math.abs(diffY) < 30) return;

        // Determine if horizontal or vertical swipe is dominant
        if (Math.abs(diffX) > Math.abs(diffY)) {
            // Horizontal
            if (diffX > 0 && lastKey !== 'ArrowLeft') {
                changeDirection('ArrowRight');
            } else if (diffX < 0 && lastKey !== 'ArrowRight') {
                changeDirection('ArrowLeft');
            }
        } else {
            // Vertical
            if (diffY > 0 && lastKey !== 'ArrowUp') {
                changeDirection('ArrowDown');
            } else if (diffY < 0 && lastKey !== 'ArrowDown') {
                changeDirection('ArrowUp');
            }
        }
    }

    // Restart button
    restartBtn.addEventListener('click', initGame);

    // Start game
    initGame();
});
