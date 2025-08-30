/*
 * Flappy Face Game
 *
 * A simple Flappy Bird–style game where the player controls a face that
 * flaps through pairs of pipes. The goal is to achieve the highest
 * score possible by passing through as many pipe gaps as you can
 * without colliding with the pipes or the ground. This implementation
 * uses vanilla JavaScript and the HTML5 Canvas API for rendering.
 */

// Obtain references to DOM elements
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("startScreen");
const gameOverScreen = document.getElementById("gameOverScreen");
const scoreText = document.getElementById("scoreText");

// Load the custom bird image (the user-provided face)
const birdImg = new Image();
birdImg.src = "face.png";

// Game constants
const BIRD_SIZE = 60; // width & height of the bird image
const PIPE_WIDTH = 70; // width of each pipe
const PIPE_GAP = 180; // vertical gap between the top and bottom pipes
const PIPE_DISTANCE = 500; // horizontal distance between consecutive pipes
const PIPE_SPEED = 1.8; // speed at which pipes move left
const GRAVITY = 0.25; // gravity pulling the bird down
const FLAP_STRENGTH = -4.5; // vertical velocity applied when flapping

// Game state variables
let bird;
let pipes;
let score;
let animationId;
let gameState = "start"; // one of "start", "play", or "gameover"

/**
 * Reset game variables and set up initial pipes and bird.
 */
function resetGame() {
  bird = {
    x: canvas.width * 0.2,
    y: canvas.height / 2 - BIRD_SIZE / 2,
    width: BIRD_SIZE,
    height: BIRD_SIZE,
    velocity: 0
  };
  pipes = [];
  // Initialize a few pipes spaced evenly across the screen
  for (let i = 0; i < 3; i++) {
    const xPos = canvas.width + i * PIPE_DISTANCE;
    pipes.push(createPipe(xPos));
  }
  score = 0;
}

/**
 * Helper to create a new pipe pair at a given horizontal position.
 * Returns an object containing the pipe's position and gap.
 * @param {number} x - The horizontal position of the new pipe.
 */
function createPipe(x) {
  // Randomly determine the height of the top pipe
  const minPipeHeight = 50;
  const maxPipeHeight = canvas.height - PIPE_GAP - 100;
  const topHeight = Math.random() * (maxPipeHeight - minPipeHeight) + minPipeHeight;
  return {
    x: x,
    topHeight: topHeight,
    bottomY: topHeight + PIPE_GAP,
    passed: false // track whether bird has passed this pipe for scoring
  };
}

/**
 * Begin or restart the game. Resets state and starts the animation loop.
 */
function startGame() {
  resetGame();
  startScreen.style.display = "none";
  gameOverScreen.style.display = "none";
  gameState = "play";
  // Kick off the game loop
  if (animationId) {
    cancelAnimationFrame(animationId);
  }
  loop();
}

/**
 * Main game loop, which updates game state and draws the scene on each frame.
 */
function loop() {
  animationId = requestAnimationFrame(loop);
  update();
  draw();
}

/**
 * Update the physics and game state for one frame.
 */
function update() {
  if (gameState !== "play") {
    return;
  }
  // Apply gravity to the bird
  bird.velocity += GRAVITY;
  bird.y += bird.velocity;

  // Prevent the bird from going above the canvas
  if (bird.y < 0) {
    bird.y = 0;
    bird.velocity = 0;
  }

  // Check for collision with the ground
  if (bird.y + bird.height > canvas.height) {
    bird.y = canvas.height - bird.height;
    gameOver();
  }

  // Move pipes and check collisions
  for (let i = 0; i < pipes.length; i++) {
    const pipe = pipes[i];
    pipe.x -= PIPE_SPEED;

    // Check if bird has passed through this pipe and increment score once
    if (!pipe.passed && pipe.x + PIPE_WIDTH < bird.x) {
      pipe.passed = true;
      score++;
    }

    // Remove pipe when it goes offscreen and add a new one at the end
    if (pipe.x + PIPE_WIDTH < 0) {
      pipes.splice(i, 1);
      const lastPipeX = pipes[pipes.length - 1].x;
      pipes.push(createPipe(lastPipeX + PIPE_DISTANCE));
      i--;
      continue;
    }

    // Collision detection with pipes
    const withinPipeX = bird.x + bird.width > pipe.x && bird.x < pipe.x + PIPE_WIDTH;
    const hitsTopPipe = bird.y < pipe.topHeight;
    const hitsBottomPipe = bird.y + bird.height > pipe.bottomY;
    if (withinPipeX && (hitsTopPipe || hitsBottomPipe)) {
      gameOver();
    }
  }
}

/**
 * Render the current game state onto the canvas.
 */
function draw() {
  // Draw background
  ctx.fillStyle = "#70c5ce";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Draw each pipe as the Leaning Tower of Pisa
  pipes.forEach(pipe => {
    // Top pipe (upside down)
    ctx.fillStyle = "#8fcf42"; // Green color for pipes
    ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
    
    // Draw upside down smiley face on top pipe
    drawSmileyFace(pipe.x + PIPE_WIDTH / 2, pipe.topHeight / 2, PIPE_WIDTH * 0.3, true);
    
    // Bottom pipe (right-side up)
    ctx.fillRect(pipe.x, pipe.bottomY, PIPE_WIDTH, canvas.height - pipe.bottomY);
    
    // Draw right-side up smiley face on bottom pipe
    drawSmileyFace(pipe.x + PIPE_WIDTH / 2, pipe.bottomY + (canvas.height - pipe.bottomY) / 2, PIPE_WIDTH * 0.3, false);
  });

  // Draw the bird (face)
  ctx.drawImage(birdImg, bird.x, bird.y, bird.width, bird.height);

  // Draw the current score in the top-left corner
  ctx.fillStyle = "#fff";
  ctx.font = "32px Arial";
  ctx.fillText(score.toString(), 10, 40);
}

/**
 * Draw a smiley face on the pipes
 * @param {number} x - X position of the smiley face center
 * @param {number} y - Y position of the smiley face center
 * @param {number} size - Size of the smiley face
 * @param {boolean} upsideDown - Whether to draw the smiley face upside down
 */
function drawSmileyFace(x, y, size, upsideDown) {
  ctx.save();
  
  if (upsideDown) {
    ctx.translate(x, y);
    ctx.scale(1, -1);
    ctx.translate(-x, -y);
  }
  
  // Face circle
  ctx.fillStyle = "#ffdb4d"; // Yellow
  ctx.beginPath();
  ctx.arc(x, y, size, 0, Math.PI * 2);
  ctx.fill();
  
  // Eyes
  ctx.fillStyle = "#000";
  ctx.beginPath();
  ctx.arc(x - size * 0.3, y - size * 0.2, size * 0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x + size * 0.3, y - size * 0.2, size * 0.15, 0, Math.PI * 2);
  ctx.fill();
  
  // Smile
  ctx.strokeStyle = "#000";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y + size * 0.1, size * 0.4, 0, Math.PI);
  ctx.stroke();
  
  ctx.restore();
}

/**
 * Handle the player's flap action (jump) when clicking or pressing spacebar.
 */
function flap() {
  if (gameState === "play") {
    bird.velocity = FLAP_STRENGTH;
  } else if (gameState === "start") {
    // Start game if in start screen
    startGame();
  } else if (gameState === "gameover") {
    // Restart game if in game over screen
    startGame();
  }
}

/**
 * Triggered when the bird collides with a pipe or the ground. Shows the
 * game over screen and stops the animation loop.
 */
function gameOver() {
  gameState = "gameover";
  cancelAnimationFrame(animationId);
  // Show final score
  scoreText.textContent = `Score: ${score}`;
  gameOverScreen.style.display = "flex";
}

// Event listeners for user input
canvas.addEventListener("mousedown", flap);
document.addEventListener("keydown", event => {
  if (event.code === "Space") {
    event.preventDefault();
    flap();
  }
});

// Draw initial state once the image has loaded
birdImg.onload = function() {
  resetGame();
  draw();
};