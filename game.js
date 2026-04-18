const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const joyContainer = document.getElementById('joystick-container');
const joyStick = document.getElementById('joystick');

// Ajustar tamanho do canvas para a tela toda
canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let player = { x: canvas.width/2, y: canvas.height/2, size: 20, speed: 4, lvl: 1, xp: 0, nextLvl: 10 };
let bullets = [];
let enemies = [];
let gameActive = true;
let stats = { fireRate: 600, bulletSpeed: 8, damage: 1 };
let lastShot = 0;

// Lógica do Joystick
let moveX = 0;
let moveY = 0;

joyContainer.addEventListener('touchmove', (e) => {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = joyContainer.getBoundingClientRect();
    const centerX = rect.left + rect.width/2;
    const centerY = rect.top + rect.height/2;
    
    // Distância do toque em relação ao centro
    let dx = touch.clientX - centerX;
    let dy = touch.clientY - centerY;
    const distance = Math.min(Math.hypot(dx, dy), 50);
    const angle = Math.atan2(dy, dx);

    // Move a "bolinha" do joystick visualmente
    joyStick.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`;

    // Define a direção do movimento do player
    moveX = Math.cos(angle) * (distance / 50);
    moveY = Math.sin(angle) * (distance / 50);
});

joyContainer.addEventListener('touchend', () => {
    joyStick.style.transform = `translate(0, 0)`;
    moveX = 0;
    moveY = 0;
});

function update() {
    if (!gameActive) return;

    // Mover jogador com o joystick
    player.x += moveX * player.speed;
    player.y += moveY * player.speed;

    // Impedir de sair da tela
    player.x = Math.max(player.size, Math.min(canvas.width - player.size, player.x));
    player.y = Math.max(player.size, Math.min(canvas.height - player.size, player.y));

    // Tiro automático no inimigo mais próximo
    let agora = Date.now();
    if (agora - lastShot > stats.fireRate && enemies.length > 0) {
        let alvo = enemies[0]; // Mira no primeiro da lista
        let angle = Math.atan2(alvo.y - player.y, alvo.x - player.x);
        bullets.push({ 
            x: player.x, y: player.y, 
            vx: Math.cos(angle) * stats.bulletSpeed, 
            vy: Math.sin(angle) * stats.bulletSpeed 
        });
        lastShot = agora;
    }

    // Update Balas e Inimigos (mesma lógica do anterior)
    bullets.forEach((b, i) => {
        b.x += b.vx; b.y += b.vy;
        if (b.x < 0 || b.x > canvas.width || b.y < 0 || b.y > canvas.height) bullets.splice(i, 1);
    });

    enemies.forEach((en, i) => {
        const dx = player.x - en.x;
        const dy = player.y - en.y;
        const dist = Math.hypot(dx, dy);
        en.x += (dx/dist) * 1.5;
        en.y += (dy/dist) * 1.5;

        // Colisão com Player
        if(dist < player.size) { /* Reset ou dano */ }

        bullets.forEach((b, bi) => {
            if (Math.hypot(en.x - b.x, en.y - b.y) < en.size) {
                en.hp -= stats.damage;
                bullets.splice(bi, 1);
                if (en.hp <= 0) { enemies.splice(i, 1); ganharXP(2); }
            }
        });
    });
}

// (As funções ganharXP, subirNivel e draw permanecem parecidas, mas com cores vibrantes)

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#00ffcc'; // Player Neon
    ctx.fillRect(player.x - 10, player.y - 10, 20, 20);

    ctx.fillStyle = '#ff4444'; // Inimigos
    enemies.forEach(en => {
        ctx.beginPath();
        ctx.arc(en.x, en.y, 12, 0, Math.PI*2);
        ctx.fill();
    });

    ctx.fillStyle = '#ffff00'; // Balas
    bullets.forEach(b => {
        ctx.beginPath();
        ctx.arc(b.x, b.y, 4, 0, Math.PI*2);
        ctx.fill();
    });
}

function gameLoop() {
    update();
    draw();
    if(gameActive) requestAnimationFrame(gameLoop);
}

setInterval(() => {
    if(gameActive && enemies.length < 10) {
        enemies.push({x: Math.random()*canvas.width, y: -20, hp: 1, size: 12});
    }
}, 2000);

gameLoop();