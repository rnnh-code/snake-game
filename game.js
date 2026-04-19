document.addEventListener('DOMContentLoaded', function() {
    // Game elements
    const canvas = document.getElementById('game-canvas');
    const ctx = canvas.getContext('2d');
    const scoreElement = document.getElementById('score');
    const gameOverElement = document.getElementById('game-over');
    const finalScoreElement = document.getElementById('final-score');
    const playAgainButton = document.getElementById('play-again');
    
    // Game settings
    const gridSize = 20;
    const tileCount = canvas.width / gridSize;
    const gameSpeed = 100;
    
    // Game state
    let snake = [{ x: 10, y: 10 }];
    let apples = [{ x: 15, y: 15 }];
    let direction = { x: 0, y: 0 };
    let nextDirection = { x: 0, y: 0 };
    let score = 0;
    let gameRunning = false;
    let gameInterval = null;
    let maxApples = 200; // Increased maximum to fill the screen
    
    // Initialize game
    function init() {
        // Set up event listeners
        document.addEventListener('keydown', handleKeyPress);
        playAgainButton.addEventListener('click', function() {
            resetGame();
        });
        
        // Start the game
        resetGame();
    }
    
    // Handle key presses
    function handleKeyPress(event) {
        if (!gameRunning) return;
        
        switch(event.key) {
            case 'ArrowUp':
                if (direction.y === 0) {
                    nextDirection = { x: 0, y: -1 };
                }
                break;
            case 'ArrowDown':
                if (direction.y === 0) {
                    nextDirection = { x: 0, y: 1 };
                }
                break;
            case 'ArrowLeft':
                if (direction.x === 0) {
                    nextDirection = { x: -1, y: 0 };
                }
                break;
            case 'ArrowRight':
                if (direction.x === 0) {
                    nextDirection = { x: 1, y: 0 };
                }
                break;
        }
    }
    
    // Update game state
    function update() {
        // Update direction
        direction = nextDirection;
        
        // Calculate new head position
        const head = { 
            x: snake[0].x + direction.x, 
            y: snake[0].y + direction.y 
        };
        
        // Check for collisions
        if (checkCollision(head)) {
            endGame();
            return;
        }
        
        // Add new head
        snake.unshift(head);
        
        // Check if snake ate an apple
        let appleEaten = false;
        let eatenAppleIndex = -1;
        
        for (let i = 0; i < apples.length; i++) {
            if (head.x === apples[i].x && head.y === apples[i].y) {
                appleEaten = true;
                eatenAppleIndex = i;
                break;
            }
        }
        
        if (appleEaten) {
            // Increase score
            score += 10;
            scoreElement.textContent = `Score: ${score}`;
            
            // Shake effect
            shakeBackground();
            
            // Calculate how many apples to add to DOUBLE the total number
            // If we have 1 apple and eat it, we should end up with 2 new apples (2x the original)
            const currentTotal = apples.length;
            const targetTotal = currentTotal * 2; // Double the current count
            let numNewApples = Math.min(targetTotal, maxApples) - (currentTotal - 1); // -1 for the eaten apple
            
            // Make sure we're adding at least the number of current apples (doubling)
            numNewApples = Math.max(numNewApples, currentTotal);
            
            console.log(`Adding ${numNewApples} new apples to double from ${currentTotal} to ${apples.length + numNewApples}`);
            
            // Remove the eaten apple
            apples.splice(eatenAppleIndex, 1);
            
            // Generate new apples (aiming to double the original count)
            for (let i = 0; i < numNewApples; i++) {
                generateApple();
            }
            
            // Debug output
            console.log(`Apples: ${currentTotal} -> ${apples.length}`);
            
            // Safety check - ensure at least one apple exists
            if (apples.length === 0) {
                generateApple();
                console.log("Emergency apple generated!");
            }
        } else {
            // Remove tail if no apple was eaten
            snake.pop();
        }
    }
    
    // Check for collisions
    function checkCollision(head) {
        // Check wall collision
        if (head.x < 0 || head.x >= tileCount || head.y < 0 || head.y >= tileCount) {
            return true;
        }
        
        // Check self collision (excluding immediate next position which would be impossible)
        for (let i = 1; i < snake.length; i++) {
            if (snake[i].x === head.x && snake[i].y === head.y) {
                return true;
            }
        }
        
        return false;
    }
    
    // Generate a new apple
    function generateApple() {
        // Maximum attempts to find a valid position
        let attempts = 0;
        const maxAttempts = 400; // Increased to allow more placement attempts
        
        while (attempts < maxAttempts) {
            // Create apple at random position
            const newApple = {
                x: Math.floor(Math.random() * tileCount),
                y: Math.floor(Math.random() * tileCount)
            };
            
            // Check if position is valid (not on snake or other apples)
            let valid = true;
            
            // Check against snake
            for (let segment of snake) {
                if (segment.x === newApple.x && segment.y === newApple.y) {
                    valid = false;
                    break;
                }
            }
            
            // Check against other apples
            if (valid) {
                for (let apple of apples) {
                    if (apple.x === newApple.x && apple.y === newApple.y) {
                        valid = false;
                        break;
                    }
                }
            }
            
            // If position is valid, add the apple
            if (valid) {
                apples.push(newApple);
                console.log(`Apple added at position [${newApple.x},${newApple.y}]. Total apples: ${apples.length}`);
                return;
            }
            
            attempts++;
        }
        
        // If we couldn't find a valid position after max attempts,
        // the board might be getting full
        console.log("Couldn't find valid position for new apple after " + maxAttempts + " attempts");
    }
    
    // Draw game
    function draw() {
        // Clear canvas
        ctx.fillStyle = 'white';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw snake body segments
        for (let i = snake.length - 1; i > 0; i--) {
            drawSnakeSegment(snake[i], snake[i-1], i === snake.length - 1);
        }
        
        // Draw snake head
        drawSnakeHead(snake[0]);
        
        // Draw all apples
        for (let apple of apples) {
            drawApple(apple.x, apple.y);
        }
    }
    
    // Draw snake head with eyes
    function drawSnakeHead(head) {
        const x = head.x * gridSize;
        const y = head.y * gridSize;
        const size = gridSize - 4; // Smaller head to navigate through tighter spaces
        const radius = size / 2;
        
        // Head background
        ctx.fillStyle = '#2e8b57'; // Sea green for head
        ctx.beginPath();
        ctx.arc(x + size/2, y + size/2, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Eyes
        ctx.fillStyle = 'white';
        
        // Determine eye positions based on direction
        let leftEyeX, leftEyeY, rightEyeX, rightEyeY;
        
        if (direction.x === 1) { // moving right
            leftEyeX = x + size - radius/2;
            leftEyeY = y + radius - 2;
            rightEyeX = x + size - radius/2;
            rightEyeY = y + size - radius;
        } else if (direction.x === -1) { // moving left
            leftEyeX = x + radius/2;
            leftEyeY = y + radius - 2;
            rightEyeX = x + radius/2;
            rightEyeY = y + size - radius;
        } else if (direction.y === -1) { // moving up
            leftEyeX = x + radius - 2;
            leftEyeY = y + radius/2;
            rightEyeX = x + size - radius;
            rightEyeY = y + radius/2;
        } else { // moving down or not moving
            leftEyeX = x + radius - 2;
            leftEyeY = y + size - radius/2;
            rightEyeX = x + size - radius;
            rightEyeY = y + size - radius/2;
        }
        
        // Draw eyes
        ctx.beginPath();
        ctx.arc(leftEyeX, leftEyeY, 2, 0, Math.PI * 2);
        ctx.arc(rightEyeX, rightEyeY, 2, 0, Math.PI * 2);
        ctx.fill();
        
        // Pupils
        ctx.fillStyle = 'black';
        ctx.beginPath();
        ctx.arc(leftEyeX, leftEyeY, 1, 0, Math.PI * 2);
        ctx.arc(rightEyeX, rightEyeY, 1, 0, Math.PI * 2);
        ctx.fill();
    }
    
    // Draw snake body segment with path to next segment
    function drawSnakeSegment(segment, nextSegment, isTail) {
        const x = segment.x * gridSize;
        const y = segment.y * gridSize;
        const nextX = nextSegment.x * gridSize;
        const nextY = nextSegment.y * gridSize;
        const size = gridSize - 4; // Smaller segments to navigate through tighter spaces
        
        // Different shade of green for body segments
        // Use darker color for odd segments to create pattern
        const segmentIndex = snake.indexOf(segment);
        ctx.fillStyle = segmentIndex % 2 === 0 ? '#3cb371' : '#32a852'; // Medium sea green variations
        
        if (isTail) {
            // Draw rounded tail
            ctx.beginPath();
            ctx.arc(x + size/2, y + size/2, size/2 - 1, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Draw segment and connection to next segment
            const radius = size / 2 - 1;
            
            ctx.beginPath();
            ctx.arc(x + size/2, y + size/2, radius, 0, Math.PI * 2);
            ctx.fill();
            
            // Only connect if segments are adjacent
            if (Math.abs(segment.x - nextSegment.x) <= 1 && 
                Math.abs(segment.y - nextSegment.y) <= 1) {
                
                // Calculate center points
                const centerX = x + size/2;
                const centerY = y + size/2;
                const nextCenterX = nextX + size/2;
                const nextCenterY = nextY + size/2;
                
                // Draw connection between segments
                ctx.beginPath();
                ctx.moveTo(centerX, centerY);
                ctx.lineTo(nextCenterX, nextCenterY);
                ctx.lineWidth = size - 4;
                ctx.strokeStyle = ctx.fillStyle;
                ctx.stroke();
            }
        }
    }
    
    // Game loop
    function gameLoop() {
        update();
        draw();
    }
    
    // End game
    function endGame() {
        gameRunning = false;
        
        // Stop game loop
        clearInterval(gameInterval);
        gameInterval = null;
        
        // Show game over screen
        finalScoreElement.textContent = score;
        gameOverElement.style.display = 'block';
    }
    
    // Reset game
    function resetGame() {
        // Hide game over screen
        gameOverElement.style.display = 'none';
        
        // Reset game state
        snake = [{ x: 10, y: 10 }];
        apples = [{ x: 15, y: 15 }];
        direction = { x: 0, y: 0 };
        nextDirection = { x: 0, y: 0 };
        score = 0;
        scoreElement.textContent = `Score: ${score}`;
        
        // Start game loop
        gameRunning = true;
        if (gameInterval) {
            clearInterval(gameInterval);
        }
        gameInterval = setInterval(gameLoop, gameSpeed);
        
        // Initial draw
        draw();
    }
    
    // Draw apple
    function drawApple(x, y) {
        const centerX = x * gridSize + gridSize/2;
        const centerY = y * gridSize + gridSize/2;
        const radius = (gridSize/2) - 2; // Slightly smaller apples
        
        // Apple body (slightly larger than grid)
        ctx.fillStyle = '#e41b17'; // Apple red
        ctx.beginPath();
        ctx.arc(centerX, centerY, radius, 0, Math.PI * 2);
        ctx.fill();
        
        // Highlight reflection
        ctx.fillStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.beginPath();
        ctx.arc(centerX - radius/3, centerY - radius/3, radius/3, 0, Math.PI * 2);
        ctx.fill();
        
        // Stem
        ctx.fillStyle = '#654321'; // Brown
        ctx.beginPath();
        ctx.rect(centerX - 1, centerY - radius - 3, 2, 4);
        ctx.fill();
        
        // Leaf
        ctx.fillStyle = '#228B22'; // Forest green
        ctx.beginPath();
        ctx.moveTo(centerX, centerY - radius - 2);
        ctx.quadraticCurveTo(
            centerX + radius/2, centerY - radius - radius/3,
            centerX + radius/3, centerY - radius
        );
        ctx.quadraticCurveTo(
            centerX + radius/6, centerY - radius - radius/6,
            centerX, centerY - radius - 2
        );
        ctx.fill();
    }
    
    // Shake background effect
    function shakeBackground() {
        // Add shake class to body
        document.body.classList.add('shake');
        
        // Remove shake class after animation completes
        setTimeout(function() {
            document.body.classList.remove('shake');
        }, 500);
    }
    
    // Start game
    init();
});
