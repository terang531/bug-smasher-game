const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// UI要素
const scoreElement = document.getElementById('score');
const highScoreElement = document.getElementById('highScore');
const timeLeftElement = document.getElementById('timeLeft');
const frameSizeElement = document.getElementById('frameSize');
const gameOverScreen = document.getElementById('gameOverScreen');
const finalScoreElement = document.getElementById('finalScore');
const highScoreMessageElement = document.getElementById('highScoreMessage');
const playAgainButton = document.getElementById('playAgainButton');

// ゲーム設定
const GAME_DURATION = 30; // 制限時間（秒）

// ゲーム状態
let score, timeLeft, highScore, gameTimer, isGameOver;

const player = {
    x: 0,
    y: 0,
    size: 50,
    minSize: 10,
    maxSize: 100
};

const bug = {
    x: 0,
    y: 0,
    size: 10,
    speedX: 0,
    speedY: 0
};

function startGame() {
    // 状態のリセット
    score = 0;
    timeLeft = GAME_DURATION;
    isGameOver = false;
    player.size = 50;
    highScore = localStorage.getItem('bugSmasherHighScore') || 0;

    // UIの更新
    scoreElement.textContent = score;
    highScoreElement.textContent = highScore;
    timeLeftElement.textContent = timeLeft;
    frameSizeElement.textContent = player.size;
    gameOverScreen.classList.add('hidden');

    // 最初の虫を生成
    spawnBug();

    // タイマースタート
    gameTimer = setInterval(() => {
        timeLeft--;
        timeLeftElement.textContent = timeLeft;
        if (timeLeft <= 0) {
            endGame();
        }
    }, 1000);

    // ゲームループ開始
    update();
}

function endGame() {
    isGameOver = true;
    clearInterval(gameTimer);

    // ハイスコア更新チェック
    if (score > highScore) {
        highScore = score;
        localStorage.setItem('bugSmasherHighScore', highScore);
        highScoreMessageElement.textContent = 'ハイスコア更新！';
    } else {
        highScoreMessageElement.textContent = `ハイスコア: ${highScore}`;
    }

    // ゲームオーバー画面表示
    finalScoreElement.textContent = score;
    gameOverScreen.classList.remove('hidden');
}

function spawnBug() {
    bug.x = Math.random() * (canvas.width - bug.size);
    bug.y = Math.random() * (canvas.height - bug.size);
    
    const speed = 2 + (score / 100); // スコアに応じてスピードアップ
    const angle = Math.random() * 2 * Math.PI;
    bug.speedX = Math.cos(angle) * speed;
    bug.speedY = Math.sin(angle) * speed;
}

function update() {
    if (isGameOver) return; // ゲームオーバーなら更新しない

    // 虫の移動
    bug.x += bug.speedX;
    bug.y += bug.speedY;

    // 壁での反射
    if (bug.x <= 0 || bug.x + bug.size >= canvas.width) bug.speedX *= -1;
    if (bug.y <= 0 || bug.y + bug.size >= canvas.height) bug.speedY *= -1;

    draw();
    requestAnimationFrame(update);
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.strokeRect(player.x - player.size / 2, player.y - player.size / 2, player.size, player.size);
    ctx.fillStyle = '#ff0000';
    ctx.fillRect(bug.x, bug.y, bug.size, bug.size);
}

// --- イベントリスナー ---
canvas.addEventListener('mousemove', e => {
    if (isGameOver) return;
    const rect = canvas.getBoundingClientRect();
    player.x = e.clientX - rect.left;
    player.y = e.clientY - rect.top;
});

canvas.addEventListener('click', e => {
    if (isGameOver) return;
    const isHit = bug.x >= player.x - player.size / 2 &&
                  bug.x <= player.x + player.size / 2 &&
                  bug.y >= player.y - player.size / 2 &&
                  bug.y <= player.y + player.size / 2;

    if (isHit) {
        const points = Math.round(1000 / player.size);
        score += points;
        scoreElement.textContent = score;
        spawnBug();
    }
});

document.addEventListener('keydown', e => {
    if (isGameOver) return;
    if (e.key === 'd') {
        player.size = Math.max(player.minSize, player.size - 5);
    } else if (e.key === 'f') {
        player.size = Math.min(player.maxSize, player.size + 5);
    }
    frameSizeElement.textContent = player.size;
});

playAgainButton.addEventListener('click', startGame);

// --- ゲーム開始 ---
startGame();
