const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// 🔴 TAMPAL WEB APP URL GOOGLE APPS SCRIPT ANDA DI SINI 🔴
const GOOGLE_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzs6yK7CW6CSYSmQVYc0faWCR-In8cUuwf-aje2neo0GN4OLMi9wmryg32l5KSRqj9n6Q/exec";

// --- 1. MEMUATKAN ASSET GAMBAR (PNG) ---
const images = {};
const imageSources = {
    back: 'back.png',
    penyu: 'penyu.png',
    penyu2: 'penyu2.png',
    botol: 'botol.png',
    pastik: 'pastik.png',
    obor: 'obor.png',
    sealion: 'sealion.png',
    scoreboard: 'Scoreboard2.png',
    sampah: 'sampah.png'
};

let imagesLoaded = 0;
const totalImages = Object.keys(imageSources).length;

for (let key in imageSources) {
    images[key] = new Image();
    images[key].src = imageSources[key];
    images[key].onload = () => {
        imagesLoaded++;
        if (imagesLoaded === totalImages) {
            requestAnimationFrame(gameLoop);
        }
    };
}

// --- 2. PEMBOLEHUBAH GAME ---
let gameRunning = true;
let score = 0;
let health = 100;

let player = {
    x: 160,
    y: 480,
    width: 75,
    height: 75,
    speed: 5,
    frame: 1
};

let items = [
    { type: 'botol', x: Math.random() * 340, y: -50, speed: 2, points: 10 },
    { type: 'pastik', x: Math.random() * 340, y: -180, speed: 2.5, points: 5 },
    { type: 'sampah', x: Math.random() * 340, y: -300, speed: 1.8, points: 15 }
];

let enemy = { x: Math.random() * 330, y: -250, width: 60, height: 70, speed: 3 };
let sealion = { x: -80, y: 250, width: 65, height: 65, speed: 2, active: true };

let animTimer = 0;
let floatTimer = 0;

// --- 3. KAWALAN KEYBOARD ---
const keys = {};
window.addEventListener('keydown', (e) => keys[e.key] = true);
window.addEventListener('keyup', (e) => keys[e.key] = false);

// --- 4. LOGIK PERGERAKAN & SYARAT MENANG 100 MARKAH ---
function update() {
    if (!gameRunning) return;

    // Pergerakan Penyu
    if ((keys['ArrowLeft'] || keys['a'] || keys['A']) && player.x > 0) player.x -= player.speed;
    if ((keys['ArrowRight'] || keys['d'] || keys['D']) && player.x < canvas.width - player.width) player.x += player.speed;
    if ((keys['ArrowUp'] || keys['w'] || keys['W']) && player.y > 0) player.y -= player.speed;
    if ((keys['ArrowDown'] || keys['s'] || keys['S']) && player.y < canvas.height - player.height) player.y += player.speed;

    // Animasi Penyu
    animTimer++;
    if (animTimer % 12 === 0) {
        player.frame = player.frame === 1 ? 2 : 1;
    }
    floatTimer += 0.05;

    // Pergerakan Sampah
    items.forEach(item => {
        item.y += item.speed;

        if (checkCollision(player, { x: item.x, y: item.y, width: 40, height: 45 })) {
            score += item.points;
            resetItem(item);

            // 🎯 SYARAT TAMAT GAME: BILA SKOR MENCAPAI / MELEBIHI 100 MARKAH!
            if (score >= 100) {
                endGame(true); // Menang
            }
        }

        if (item.y > canvas.height) {
            resetItem(item);
        }
    });

    // Pergerakan Obor-obor
    enemy.y += enemy.speed;
    if (checkCollision(player, enemy)) {
        health -= 20;
        enemy.y = -200;
        enemy.x = Math.random() * (canvas.width - enemy.width);
        
        // Semak Nyawa Habis
        if (health <= 0) {
            endGame(false); // Game Over
        }
    }
    if (enemy.y > canvas.height) {
        enemy.y = -200;
        enemy.x = Math.random() * (canvas.width - enemy.width);
    }

    // Singa Laut
    if (sealion.active) {
        sealion.x += sealion.speed;
        if (checkCollision(player, sealion)) {
            score += 20;
            health = Math.min(100, health + 10);
            sealion.x = -200;

            if (score >= 100) {
                endGame(true);
            }
        }
        if (sealion.x > canvas.width + 50) {
            sealion.x = -300 - Math.random() * 200;
        }
    }
}

function resetItem(item) {
    item.y = -50 - Math.random() * 150;
    item.x = Math.random() * (canvas.width - 40);
}

function checkCollision(rect1, rect2) {
    return rect1.x < rect2.x + rect2.width &&
           rect1.x + rect1.width > rect2.x &&
           rect1.y < rect2.y + rect2.height &&
           rect1.y + rect1.height > rect2.y;
}

// --- 5. LUKIS PAPARAN KANVAS ---
function render() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(images.back, 0, 0, canvas.width, canvas.height);
    ctx.drawImage(images.sealion, sealion.x, sealion.y, sealion.width, sealion.height);

    items.forEach(item => {
        let img = images[item.type];
        ctx.drawImage(img, item.x, item.y, 40, 45);
    });

    ctx.drawImage(images.obor, enemy.x, enemy.y, enemy.width, enemy.height);

    let activePenyu = player.frame === 1 ? images.penyu : images.penyu2;
    let offsetY = Math.sin(floatTimer) * 3;
    ctx.drawImage(activePenyu, player.x, player.y + offsetY, player.width, player.height);

    // UI Skor & Health
    ctx.drawImage(images.scoreboard, 10, 10, 180, 50);
    ctx.fillStyle = "white";
    ctx.font = "bold 15px Arial";
    ctx.fillText("Skor: " + score, 50, 40);

    ctx.fillStyle = "#ef4444";
    ctx.fillRect(210, 20, 170, 18);
    ctx.fillStyle = "#22c55e";
    ctx.fillRect(210, 20, Math.max(0, (health / 100) * 170), 18);
    ctx.strokeStyle = "white";
    ctx.lineWidth = 2;
    ctx.strokeRect(210, 20, 170, 18);
}

function gameLoop() {
    update();
    render();
    requestAnimationFrame(gameLoop);
}

// --- 6. POPUP TAMAT GAME & LOGIK HANTAR DATA KE GOOGLE SHEET ---
function endGame(isWin) {
    gameRunning = false;
    
    const endScreen = document.getElementById('end-screen');
    const endTitle = document.getElementById('endTitle');
    const endMessage = document.getElementById('endMessage');
    const finalScoreText = document.getElementById('finalScoreText');

    if (isWin) {
        endTitle.innerText = "TAHNIAH! 🎉";
        endTitle.style.color = "#38bdf8";
        endMessage.innerText = "Anda berjaya capai 100 markah!";
    } else {
        endTitle.innerText = "GAME OVER 🐢";
        endTitle.style.color = "#ef4444";
        endMessage.innerText = "Penyu anda telah kecundang!";
    }

    finalScoreText.innerText = "Skor Akhir: " + score;
    endScreen.classList.remove('hide');
}

// Butang Hantar Skor
document.getElementById('submitBtn').addEventListener('click', () => {
    const nameInput = document.getElementById('playerName').value;
    const statusMsg = document.getElementById('statusMsg');
    const submitBtn = document.getElementById('submitBtn');
    const restartBtn = document.getElementById('restartBtn');

    if (nameInput.trim() === "") {
        alert("Sila masukkan nama anda terlebih dahulu!");
        return;
    }

    statusMsg.innerText = "Sedang menghantar skor ke Google Sheet...";
    submitBtn.disabled = true;

    // Format Tarikh Hari Ini
    const today = new Date().toLocaleDateString('ms-MY');

    // Hantar data menggunakan Fetch API
    fetch(GOOGLE_SCRIPT_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            nama: nameInput,
            skor: score,
            tarikh: today
        })
    })
    .then(() => {
        statusMsg.innerText = "✅ Skor berjaya disimpan ke Google Sheet!";
        submitBtn.classList.add('hide');
        restartBtn.classList.remove('hide');
    })
    .catch(error => {
        statusMsg.innerText = "❌ Ralat menghantar data.";
        console.error("Error:", error);
        submitBtn.disabled = false;
    });
});

// Butang Main Semula
document.getElementById('restartBtn').addEventListener('click', () => {
    document.getElementById('end-screen').classList.add('hide');
    document.getElementById('playerName').value = "";
    document.getElementById('submitBtn').classList.remove('hide');
    document.getElementById('submitBtn').disabled = false;
    document.getElementById('restartBtn').classList.add('hide');
    document.getElementById('statusMsg').innerText = "";

    player.x = 160;
    player.y = 480;
    enemy.y = -200;
    score = 0;
    health = 100;
    gameRunning = true;
});