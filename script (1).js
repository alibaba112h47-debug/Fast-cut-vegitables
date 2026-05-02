const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreDisplay = document.getElementById('score');
const finalScore = document.getElementById('final-score');
const loadingScreen = document.getElementById('loading-screen');
const mainMenu = document.getElementById('main-menu');
const gameOverScreen = document.getElementById('game-over');

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let score = 0;
let gameActive = false;
let animationId;
let objects = [];
let swordTrail = [];
const veggieTypes = ['🥕', '🥦', '🍅', '🍆', '🌽', '🥬'];

// 1. Slow Physics & Visibility Logic
class GameObject {
    constructor(isBomb = false) {
        this.x = Math.random() * (canvas.width - 150) + 75;
        this.y = canvas.height + 60;
        this.isBomb = isBomb;
        this.emoji = isBomb ? '💣' : veggieTypes[Math.floor(Math.random() * veggieTypes.length)];
        
        // Speed kam kar di hai (Slow Motion feel)
        this.speedX = (Math.random() - 0.5) * 4; 
        this.speedY = -Math.random() * 5 - 10; // Upward thrust reduced
        this.gravity = 0.15; // Dheere niche aayega
        this.angle = 0;
        this.rotation = (Math.random() - 0.5) * 0.05;
        this.size = 65; // Visibility badha di
    }

    update() {
        this.x += this.speedX;
        this.speedY += this.gravity;
        this.y += this.speedY;
        this.angle += this.rotation;
    }

    draw() {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.angle);
        
        // Shadow for better visibility
        ctx.shadowColor = "rgba(0,0,0,0.5)";
        ctx.shadowBlur = 10;
        
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(this.emoji, 0, 0);
        ctx.restore();
    }
}

function startLoop() {
    if (!gameActive) return;

    // Motion Blur Effect
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (Math.random() < 0.02) { // Spawning thodi slow ki hai
        objects.push(new GameObject(Math.random() < 0.15));
    }

    for (let i = objects.length - 1; i >= 0; i--) {
        objects[i].update();
        objects[i].draw();

        // Screen se bahar jaane par remove
        if (objects[i].y > canvas.height + 100) objects.splice(i, 1);
    }

    drawTrail();
    animationId = requestAnimationFrame(startLoop);
}

// 2. Input & Slicing
function handleInput(e) {
    if (!gameActive) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;

    swordTrail.push({ x, y, life: 12 });

    for (let i = objects.length - 1; i >= 0; i--) {
        let obj = objects[i];
        let d = Math.hypot(x - obj.x, y - obj.y);
        
        if (d < 60) { // Collision area bada kiya visibility ke hisaab se
            if (obj.isBomb) {
                gameOver();
            } else {
                score += 10;
                scoreDisplay.innerText = score;
                objects.splice(i, 1);
            }
        }
    }
}

function drawTrail() {
    if (swordTrail.length < 2) return;
    ctx.beginPath();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
    ctx.lineWidth = 4;
    ctx.lineJoin = "round";
    ctx.moveTo(swordTrail[0].x, swordTrail[0].y);
    swordTrail.forEach((p) => {
        ctx.lineTo(p.x, p.y);
        p.life--;
    });
    ctx.stroke();
    swordTrail = swordTrail.filter(p => p.life > 0);
}

// 3. Control Logic
function gameOver() {
    gameActive = false;
    cancelAnimationFrame(animationId);
    finalScore.innerText = "Final Score: " + score;
    gameOverScreen.style.display = "flex";
}

function initGame() {
    score = 0;
    objects = [];
    swordTrail = [];
    scoreDisplay.innerText = score;
    gameActive = true;
    mainMenu.style.display = "none";
    gameOverScreen.style.display = "none";
    startLoop();
}

// Listeners
window.addEventListener('mousemove', handleInput);
window.addEventListener('touchmove', (e) => { e.preventDefault(); handleInput(e); }, {passive: false});
document.getElementById('start-btn').onclick = initGame;
document.getElementById('restart-btn').onclick = initGame;

// Loading Simulation
let p = 0;
let load = setInterval(() => {
    p += 2;
    document.getElementById('progress').style.width = p + "%";
    if(p >= 100) {
        clearInterval(load);
        loadingScreen.style.display = "none";
        mainMenu.style.display = "flex";
    }
}, 30);