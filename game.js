document.addEventListener('DOMContentLoaded', () => {
    // 获取DOM元素
    const canvas = document.getElementById('gameCanvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const highScoreElement = document.getElementById('highScore');
    const startBtn = document.getElementById('startBtn');
    const pauseBtn = document.getElementById('pauseBtn');
    const restartBtn = document.getElementById('restartBtn');
    const soundBtn = document.getElementById('soundBtn');
    const upBtn = document.getElementById('upBtn');
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    const downBtn = document.getElementById('downBtn');
    const speedSlider = document.getElementById('speedSlider');
    const speedValue = document.getElementById('speedValue');
    
    // 音效对象
    const sounds = {
        eat: new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='),
        gameOver: new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA='),
        move: new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=')
    };
    
    // 音效设置
    let soundEnabled = true;

    // 游戏常量
    const gridSize = 20;
    const tileCount = canvas.width / gridSize;
    
    // 游戏变量
    let snake = [];
    let food = {};
    let dx = 0;
    let dy = 0;
    let score = 0;
    let highScore = localStorage.getItem('snakeHighScore') || 0;
    let gameInterval;
    let gameSpeed = 400; // 初始游戏速度（毫秒）- 进一步降低
    let speedLevel = 1; // 速度级别：1=慢, 2=正常, 3=快 - 默认设为慢速
    const speedValues = {1: 500, 2: 350, 3: 250}; // 不同速度级别对应的毫秒值 - 进一步降低
    const speedTexts = {1: '慢', 2: '正常', 3: '快'}; // 不同速度级别对应的文本
    let isPaused = false;
    let isGameOver = false;
    let isGameStarted = false;

    // 初始化高分
    highScoreElement.textContent = highScore;

    // 初始化游戏
    function initGame() {
        // 初始化蛇
        snake = [
            {x: 10, y: 10},
            {x: 9, y: 10},
            {x: 8, y: 10}
        ];
        
        // 初始化方向（向右）
        dx = 1;
        dy = 0;
        
        // 初始化分数
        score = 0;
        scoreElement.textContent = score;
        
        // 生成食物
        generateFood();
        
        // 重置游戏状态
        isGameOver = false;
        isPaused = false;
        
        // 清除之前的游戏循环
        if (gameInterval) {
            clearInterval(gameInterval);
        }
        
        // 确保速度滑块与当前速度级别一致
        speedSlider.value = speedLevel;
        speedValue.textContent = speedTexts[speedLevel];
    }

    // 开始游戏
    function startGame() {
        if (!isGameStarted) {
            initGame();
            gameInterval = setInterval(gameLoop, gameSpeed);
            isGameStarted = true;
            startBtn.textContent = '重新开始';
        } else if (isGameOver) {
            initGame();
            gameInterval = setInterval(gameLoop, gameSpeed);
        } else if (isPaused) {
            isPaused = false;
            gameInterval = setInterval(gameLoop, gameSpeed);
            pauseBtn.textContent = '暂停';
        }
    }

    // 暂停游戏
    function togglePause() {
        if (!isGameStarted || isGameOver) return;
        
        isPaused = !isPaused;
        pauseBtn.textContent = isPaused ? '继续' : '暂停';
        
        if (isPaused) {
            clearInterval(gameInterval);
        } else {
            gameInterval = setInterval(gameLoop, gameSpeed);
        }
    }

    // 重新开始游戏
    function restartGame() {
        initGame();
        if (isGameStarted && !isPaused) {
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, gameSpeed);
        }
    }
    
    // 更新游戏速度
    function updateGameSpeed(level) {
        speedLevel = level;
        gameSpeed = speedValues[level];
        speedValue.textContent = speedTexts[level];
        
        // 如果游戏正在运行，重新设置游戏循环以应用新速度
        if (isGameStarted && !isPaused && !isGameOver) {
            clearInterval(gameInterval);
            gameInterval = setInterval(gameLoop, gameSpeed);
        }
    }

    // 生成食物
    function generateFood() {
        // 随机生成食物位置
        let foodX, foodY;
        let validPosition = false;
        
        while (!validPosition) {
            foodX = Math.floor(Math.random() * tileCount);
            foodY = Math.floor(Math.random() * tileCount);
            
            // 确保食物不会生成在蛇身上
            validPosition = true;
            for (let i = 0; i < snake.length; i++) {
                if (snake[i].x === foodX && snake[i].y === foodY) {
                    validPosition = false;
                    break;
                }
            }
        }
        
        food = {
            x: foodX,
            y: foodY,
            color: getRandomFoodColor()
        };
    }

    // 随机食物颜色
    function getRandomFoodColor() {
        const colors = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    // 游戏主循环
    function gameLoop() {
        if (isGameOver || isPaused) return;
        
        // 更新游戏状态
        moveSnake();
        
        // 检查碰撞
        if (checkCollision()) {
            gameOver();
            return;
        }
        
        // 检查是否吃到食物
        checkFood();
        
        // 绘制游戏
        drawGame();
    }

    // 移动蛇
    function moveSnake() {
        // 计算新的头部位置
        const head = {x: snake[0].x + dx, y: snake[0].y + dy};
        
        // 将新头部添加到蛇身体的前面
        snake.unshift(head);
        
        // 如果没有吃到食物，移除尾部
        if (!(head.x === food.x && head.y === food.y)) {
            snake.pop();
        }
    }

    // 检查碰撞
    function checkCollision() {
        const head = snake[0];
        
        // 检查是否撞墙
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            return true;
        }
        
        // 检查是否撞到自己的身体
        for (let i = 1; i < snake.length; i++) {
            if (head.x === snake[i].x && head.y === snake[i].y) {
                return true;
            }
        }
        
        return false;
    }

    // 检查是否吃到食物
    function checkFood() {
        const head = snake[0];
        
        if (head.x === food.x && head.y === food.y) {
            // 增加分数
            score += 10;
            scoreElement.textContent = score;
            
            // 更新最高分
            if (score > highScore) {
                highScore = score;
                highScoreElement.textContent = highScore;
                localStorage.setItem('snakeHighScore', highScore);
            }
            
            // 播放吃食物音效
            if (soundEnabled) {
                sounds.eat.currentTime = 0;
                sounds.eat.play().catch(e => console.log('音频播放失败:', e));
            }
            
            // 生成新的食物
            generateFood();
            
            // 加快游戏速度
            if (score % 50 === 0 && gameSpeed > 60) {
                gameSpeed -= 10;
                clearInterval(gameInterval);
                gameInterval = setInterval(gameLoop, gameSpeed);
            }
        }
    }

    // 游戏结束
    function gameOver() {
        isGameOver = true;
        clearInterval(gameInterval);
        
        // 播放游戏结束音效
        if (soundEnabled) {
            sounds.gameOver.currentTime = 0;
            sounds.gameOver.play().catch(e => console.log('音频播放失败:', e));
        }
        
        // 绘制游戏结束画面
        ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '30px Arial';
        ctx.fillStyle = 'white';
        ctx.textAlign = 'center';
        ctx.fillText('游戏结束!', canvas.width / 2, canvas.height / 2 - 30);
        
        ctx.font = '20px Arial';
        ctx.fillText(`得分: ${score}`, canvas.width / 2, canvas.height / 2 + 10);
        ctx.fillText('按开始按钮重新开始', canvas.width / 2, canvas.height / 2 + 50);
    }

    // 绘制游戏
    function drawGame() {
        // 清空画布
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // 绘制网格线（可选）
        drawGrid();
        
        // 绘制食物
        ctx.fillStyle = food.color;
        ctx.beginPath();
        ctx.arc(
            food.x * gridSize + gridSize / 2,
            food.y * gridSize + gridSize / 2,
            gridSize / 2 - 2,
            0,
            Math.PI * 2
        );
        ctx.fill();
        
        // 绘制蛇
        for (let i = 0; i < snake.length; i++) {
            // 蛇头和身体使用不同颜色
            if (i === 0) {
                ctx.fillStyle = '#2c3e50';
            } else {
                // 渐变色蛇身
                const greenValue = Math.floor(150 - (i * 3)) > 50 ? Math.floor(150 - (i * 3)) : 50;
                ctx.fillStyle = `rgb(41, 128, ${greenValue})`;
            }
            
            // 圆角矩形蛇身
            drawRoundedRect(
                snake[i].x * gridSize,
                snake[i].y * gridSize,
                gridSize - 2,
                gridSize - 2,
                5
            );
            
            // 如果是蛇头，添加眼睛
            if (i === 0) {
                drawSnakeEyes(snake[i].x, snake[i].y);
            }
        }
    }

    // 绘制网格线
    function drawGrid() {
        ctx.strokeStyle = '#dfe6e9';
        ctx.lineWidth = 0.5;
        
        for (let i = 0; i <= tileCount; i++) {
            // 垂直线
            ctx.beginPath();
            ctx.moveTo(i * gridSize, 0);
            ctx.lineTo(i * gridSize, canvas.height);
            ctx.stroke();
            
            // 水平线
            ctx.beginPath();
            ctx.moveTo(0, i * gridSize);
            ctx.lineTo(canvas.width, i * gridSize);
            ctx.stroke();
        }
    }

    // 绘制圆角矩形
    function drawRoundedRect(x, y, width, height, radius) {
        ctx.beginPath();
        ctx.moveTo(x + radius, y);
        ctx.lineTo(x + width - radius, y);
        ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        ctx.lineTo(x + width, y + height - radius);
        ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        ctx.lineTo(x + radius, y + height);
        ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        ctx.lineTo(x, y + radius);
        ctx.quadraticCurveTo(x, y, x + radius, y);
        ctx.closePath();
        ctx.fill();
    }

    // 绘制蛇眼睛
    function drawSnakeEyes(x, y) {
        ctx.fillStyle = 'white';
        
        // 根据移动方向调整眼睛位置
        if (dx === 1) { // 向右
            ctx.beginPath();
            ctx.arc(x * gridSize + gridSize * 0.7, y * gridSize + gridSize * 0.3, 3, 0, Math.PI * 2);
            ctx.arc(x * gridSize + gridSize * 0.7, y * gridSize + gridSize * 0.7, 3, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(x * gridSize + gridSize * 0.8, y * gridSize + gridSize * 0.3, 1.5, 0, Math.PI * 2);
            ctx.arc(x * gridSize + gridSize * 0.8, y * gridSize + gridSize * 0.7, 1.5, 0, Math.PI * 2);
            ctx.fill();
        } else if (dx === -1) { // 向左
            ctx.beginPath();
            ctx.arc(x * gridSize + gridSize * 0.3, y * gridSize + gridSize * 0.3, 3, 0, Math.PI * 2);
            ctx.arc(x * gridSize + gridSize * 0.3, y * gridSize + gridSize * 0.7, 3, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(x * gridSize + gridSize * 0.2, y * gridSize + gridSize * 0.3, 1.5, 0, Math.PI * 2);
            ctx.arc(x * gridSize + gridSize * 0.2, y * gridSize + gridSize * 0.7, 1.5, 0, Math.PI * 2);
            ctx.fill();
        } else if (dy === -1) { // 向上
            ctx.beginPath();
            ctx.arc(x * gridSize + gridSize * 0.3, y * gridSize + gridSize * 0.3, 3, 0, Math.PI * 2);
            ctx.arc(x * gridSize + gridSize * 0.7, y * gridSize + gridSize * 0.3, 3, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(x * gridSize + gridSize * 0.3, y * gridSize + gridSize * 0.2, 1.5, 0, Math.PI * 2);
            ctx.arc(x * gridSize + gridSize * 0.7, y * gridSize + gridSize * 0.2, 1.5, 0, Math.PI * 2);
            ctx.fill();
        } else if (dy === 1) { // 向下
            ctx.beginPath();
            ctx.arc(x * gridSize + gridSize * 0.3, y * gridSize + gridSize * 0.7, 3, 0, Math.PI * 2);
            ctx.arc(x * gridSize + gridSize * 0.7, y * gridSize + gridSize * 0.7, 3, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.fillStyle = 'black';
            ctx.beginPath();
            ctx.arc(x * gridSize + gridSize * 0.3, y * gridSize + gridSize * 0.8, 1.5, 0, Math.PI * 2);
            ctx.arc(x * gridSize + gridSize * 0.7, y * gridSize + gridSize * 0.8, 1.5, 0, Math.PI * 2);
            ctx.fill();
        }
    }

    // 键盘控制
    document.addEventListener('keydown', (e) => {
        if (isGameOver) return;
        
        let directionChanged = false;
        
        // 防止按键反向移动（不能直接掉头）
        switch (e.key) {
            case 'ArrowUp':
                if (dy !== 1) { // 不能向下时向上
                    dx = 0;
                    dy = -1;
                    directionChanged = true;
                }
                break;
            case 'ArrowDown':
                if (dy !== -1) { // 不能向上时向下
                    dx = 0;
                    dy = 1;
                    directionChanged = true;
                }
                break;
            case 'ArrowLeft':
                if (dx !== 1) { // 不能向右时向左
                    dx = -1;
                    dy = 0;
                    directionChanged = true;
                }
                break;
            case 'ArrowRight':
                if (dx !== -1) { // 不能向左时向右
                    dx = 1;
                    dy = 0;
                    directionChanged = true;
                }
                break;
            case ' ': // 空格键暂停/继续
                togglePause();
                break;
            case 'M': // M键切换音效
            case 'm':
                soundEnabled = !soundEnabled;
                break;
        }
        
        // 播放移动音效
        if (directionChanged && soundEnabled && isGameStarted && !isPaused) {
            sounds.move.currentTime = 0;
            sounds.move.play().catch(e => console.log('音频播放失败:', e));
        }
    });

    // 按钮控制
    startBtn.addEventListener('click', startGame);
    pauseBtn.addEventListener('click', togglePause);
    restartBtn.addEventListener('click', restartGame);
    soundBtn.addEventListener('click', () => {
        soundEnabled = !soundEnabled;
        soundBtn.textContent = `音效: ${soundEnabled ? '开' : '关'}`;
    });
    
    // 速度控制
    speedSlider.addEventListener('input', () => {
        const level = parseInt(speedSlider.value);
        updateGameSpeed(level);
    });
    
    // 初始化速度显示
    updateGameSpeed(speedLevel);
    
    // 移动端方向按钮
    upBtn.addEventListener('click', () => {
        if (dy !== 1 && !isGameOver) {
            dx = 0;
            dy = -1;
        }
    });
    
    downBtn.addEventListener('click', () => {
        if (dy !== -1 && !isGameOver) {
            dx = 0;
            dy = 1;
        }
    });
    
    leftBtn.addEventListener('click', () => {
        if (dx !== 1 && !isGameOver) {
            dx = -1;
            dy = 0;
        }
    });
    
    rightBtn.addEventListener('click', () => {
        if (dx !== -1 && !isGameOver) {
            dx = 1;
            dy = 0;
        }
    });

    // 触摸屏滑动控制（可选）
    let touchStartX = 0;
    let touchStartY = 0;
    
    canvas.addEventListener('touchstart', (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
        e.preventDefault();
    }, false);
    
    canvas.addEventListener('touchmove', (e) => {
        if (isGameOver) return;
        e.preventDefault();
        
        const touchEndX = e.touches[0].clientX;
        const touchEndY = e.touches[0].clientY;
        
        const dx = touchEndX - touchStartX;
        const dy = touchEndY - touchStartY;
        
        // 确定主要的滑动方向
        if (Math.abs(dx) > Math.abs(dy)) {
            // 水平滑动
            if (dx > 0 && snake[0].dx !== -1) { // 向右滑动
                snake[0].dx = 1;
                snake[0].dy = 0;
            } else if (dx < 0 && snake[0].dx !== 1) { // 向左滑动
                snake[0].dx = -1;
                snake[0].dy = 0;
            }
        } else {
            // 垂直滑动
            if (dy > 0 && snake[0].dy !== -1) { // 向下滑动
                snake[0].dx = 0;
                snake[0].dy = 1;
            } else if (dy < 0 && snake[0].dy !== 1) { // 向上滑动
                snake[0].dx = 0;
                snake[0].dy = -1;
            }
        }
        
        // 更新起始位置
        touchStartX = touchEndX;
        touchStartY = touchEndY;
    }, false);

    // 显示开始界面
    function showStartScreen() {
        ctx.fillStyle = '#ecf0f1';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.font = '30px Arial';
        ctx.fillStyle = '#2c3e50';
        ctx.textAlign = 'center';
        ctx.fillText('贪吃蛇游戏', canvas.width / 2, canvas.height / 2 - 50);
        
        ctx.font = '20px Arial';
        ctx.fillText('按开始按钮开始游戏', canvas.width / 2, canvas.height / 2);
        ctx.fillText('使用方向键或屏幕按钮控制', canvas.width / 2, canvas.height / 2 + 30);
        ctx.fillText('按M键开启/关闭音效', canvas.width / 2, canvas.height / 2 + 60);
    }

    // 初始显示开始界面
    showStartScreen();
});