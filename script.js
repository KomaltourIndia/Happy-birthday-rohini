// ===== GLOBAL STATE =====
let currentPage = 0;
let musicPlaying = false;
let countdownInterval = null;
let birthdaySongAudio = null;
let bgMusicAudio = null;

// ===== AUDIO SETUP =====
// We'll use the Web Audio API to generate birthday tunes
const AudioContext = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function initAudio() {
    if (!audioCtx) {
        audioCtx = new AudioContext();
    }
}

// Play a note
function playNote(frequency, startTime, duration, type = 'sine', volume = 0.15) {
    if (!audioCtx) return;
    
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, startTime);
    
    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
    
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    
    osc.start(startTime);
    osc.stop(startTime + duration);
}

// Birthday background melody (soft chime)
function playBirthdayBgLoop() {
    if (!audioCtx) return;
    
    const notes = [
        // Soft birthday-like melody
        { freq: 523.25, dur: 0.3 }, // C5
        { freq: 523.25, dur: 0.3 }, // C5
        { freq: 587.33, dur: 0.6 }, // D5
        { freq: 523.25, dur: 0.6 }, // C5
        { freq: 698.46, dur: 0.6 }, // F5
        { freq: 659.25, dur: 1.0 }, // E5
        
        { freq: 523.25, dur: 0.3 }, // C5
        { freq: 523.25, dur: 0.3 }, // C5
        { freq: 587.33, dur: 0.6 }, // D5
        { freq: 523.25, dur: 0.6 }, // C5
        { freq: 783.99, dur: 0.6 }, // G5
        { freq: 698.46, dur: 1.0 }, // F5
    ];
    
    let time = audioCtx.currentTime + 0.1;
    
    notes.forEach(note => {
        playNote(note.freq, time, note.dur, 'sine', 0.08);
        // Add harmony
        playNote(note.freq / 2, time, note.dur, 'triangle', 0.04);
        time += note.dur + 0.05;
    });
    
    // Schedule next loop
    const totalDuration = notes.reduce((sum, n) => sum + n.dur + 0.05, 0);
    
    if (musicPlaying) {
        setTimeout(() => {
            if (musicPlaying) playBirthdayBgLoop();
        }, totalDuration * 1000 + 500);
    }
}

// Happy Birthday Song (full melody)
function playHappyBirthdaySong() {
    if (!audioCtx) return;
    
    // Happy Birthday melody notes
    const melody = [
        // "Happy Birthday to you"
        { freq: 262, dur: 0.25 }, // C4
        { freq: 262, dur: 0.25 }, // C4
        { freq: 294, dur: 0.5 },  // D4
        { freq: 262, dur: 0.5 },  // C4
        { freq: 349, dur: 0.5 },  // F4
        { freq: 330, dur: 1.0 },  // E4

        // "Happy Birthday to you"
        { freq: 262, dur: 0.25 }, // C4
        { freq: 262, dur: 0.25 }, // C4
        { freq: 294, dur: 0.5 },  // D4
        { freq: 262, dur: 0.5 },  // C4
        { freq: 392, dur: 0.5 },  // G4
        { freq: 349, dur: 1.0 },  // F4

        // "Happy Birthday dear Rohini"
        { freq: 262, dur: 0.25 }, // C4
        { freq: 262, dur: 0.25 }, // C4
        { freq: 523, dur: 0.5 },  // C5
        { freq: 440, dur: 0.5 },  // A4
        { freq: 349, dur: 0.5 },  // F4
        { freq: 330, dur: 0.5 },  // E4
        { freq: 294, dur: 1.0 },  // D4

        // "Happy Birthday to you"
        { freq: 466, dur: 0.25 }, // Bb4
        { freq: 466, dur: 0.25 }, // Bb4
        { freq: 440, dur: 0.5 },  // A4
        { freq: 349, dur: 0.5 },  // F4
        { freq: 392, dur: 0.5 },  // G4
        { freq: 349, dur: 1.0 },  // F4
    ];
    
    let time = audioCtx.currentTime + 0.2;
    
    melody.forEach(note => {
        // Main melody
        playNote(note.freq, time, note.dur, 'sine', 0.15);
        // Harmony (octave lower)
        playNote(note.freq / 2, time, note.dur, 'triangle', 0.06);
        // Sparkle (octave higher, very soft)
        playNote(note.freq * 2, time, note.dur * 0.5, 'sine', 0.03);
        time += note.dur + 0.05;
    });
    
    // Repeat after finishing
    const totalDuration = melody.reduce((sum, n) => sum + n.dur + 0.05, 0);
    setTimeout(() => {
        if (document.getElementById('finalMessage').style.display !== 'none') {
            playHappyBirthdaySong();
        }
    }, totalDuration * 1000 + 1000);
}

// Play a single celebratory chime
function playChime() {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    playNote(880, t, 0.3, 'sine', 0.1);
    playNote(1108.73, t + 0.1, 0.3, 'sine', 0.08);
    playNote(1318.51, t + 0.2, 0.5, 'sine', 0.1);
}

// Play countdown tick
function playTick() {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    playNote(800, t, 0.1, 'square', 0.05);
}

// Play blow sound  
function playBlowSound() {
    if (!audioCtx) return;
    const t = audioCtx.currentTime;
    
    // White noise burst for "blow"
    const bufferSize = audioCtx.sampleRate * 0.5;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    
    for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (audioCtx.sampleRate * 0.1));
    }
    
    const source = audioCtx.createBufferSource();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();
    
    source.buffer = buffer;
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2000, t);
    filter.frequency.exponentialRampToValueAtTime(200, t + 0.5);
    
    gain.gain.setValueAtTime(0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.5);
    
    source.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);
    
    source.start(t);
    source.stop(t + 0.5);
}

// ===== START EXPERIENCE =====
function startExperience() {
    initAudio();
    
    const startScreen = document.getElementById('startScreen');
    startScreen.classList.add('hidden');
    
    // Start music
    musicPlaying = true;
    playBirthdayBgLoop();
    
    // Show music toggle
    document.getElementById('musicToggle').classList.add('visible', 'playing');
    
    // Show page indicator
    document.getElementById('pageIndicator').classList.add('visible');
    
    // Go to first page after transition
    setTimeout(() => {
        startScreen.style.display = 'none';
        goToPage(1);
    }, 1000);
}

// ===== TOGGLE MUSIC =====
function toggleMusic() {
    musicPlaying = !musicPlaying;
    const btn = document.getElementById('musicToggle');
    
    if (musicPlaying) {
        btn.classList.add('playing');
        btn.textContent = '🎵';
        playBirthdayBgLoop();
    } else {
        btn.classList.remove('playing');
        btn.textContent = '🔇';
    }
}

// ===== PAGE NAVIGATION =====
function goToPage(pageNum) {
    if (pageNum === currentPage) return;
    
    // Play chime on navigation
    playChime();
    
    // Hide current page
    const currentPageEl = document.getElementById(`page${currentPage}`);
    if (currentPageEl) {
        currentPageEl.style.opacity = '0';
        setTimeout(() => {
            currentPageEl.classList.remove('active');
        }, 400);
    }
    
    // Show new page
    setTimeout(() => {
        const newPageEl = document.getElementById(`page${pageNum}`);
        if (newPageEl) {
            newPageEl.classList.add('active');
            setTimeout(() => {
                newPageEl.style.opacity = '1';
            }, 50);
        }
        
        currentPage = pageNum;
        
        // Update dots
        updateDots();
        
        // Trigger page-specific animations
        triggerPageAnimations(pageNum);
    }, 400);
}

function updateDots() {
    const dots = document.querySelectorAll('.dot');
    dots.forEach((dot, i) => {
        dot.classList.toggle('active', i + 1 === currentPage);
    });
}

// ===== PAGE SPECIFIC ANIMATIONS =====
function triggerPageAnimations(pageNum) {
    switch(pageNum) {
        case 1:
            createEmojiRain('emojiRain1', ['🎂', '🎉', '🎊', '🎈', '🌟', '✨', '💖', '🎁']);
            createFloatingHearts('hearts1');
            break;
        case 4:
            createPetals();
            break;
        case 6:
            // Reset candle page state
            resetCandlePage();
            break;
    }
}

// ===== CREATE EMOJI RAIN =====
function createEmojiRain(containerId, emojis) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    
    for (let i = 0; i < 15; i++) {
        setTimeout(() => {
            const drop = document.createElement('span');
            drop.className = 'emoji-drop';
            drop.textContent = emojis[Math.floor(Math.random() * emojis.length)];
            drop.style.left = Math.random() * 100 + '%';
            drop.style.setProperty('--duration', (3 + Math.random() * 4) + 's');
            drop.style.animationDelay = Math.random() * 2 + 's';
            container.appendChild(drop);
            
            setTimeout(() => drop.remove(), 7000);
        }, i * 400);
    }
}

// ===== CREATE FLOATING HEARTS =====
function createFloatingHearts(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';
    
    const hearts = ['❤️', '💕', '💖', '💗', '💝', '💘'];
    
    for (let i = 0; i < 10; i++) {
        const heart = document.createElement('span');
        heart.className = 'floating-heart';
        heart.textContent = hearts[Math.floor(Math.random() * hearts.length)];
        heart.style.left = Math.random() * 100 + '%';
        heart.style.setProperty('--duration', (4 + Math.random() * 6) + 's');
        heart.style.setProperty('--delay', Math.random() * 5 + 's');
        heart.style.setProperty('--drift', (Math.random() * 100 - 50) + 'px');
        container.appendChild(heart);
    }
}

// ===== CREATE PETALS =====
function createPetals() {
    const container = document.getElementById('petals');
    if (!container) return;
    container.innerHTML = '';
    
    for (let i = 0; i < 12; i++) {
        const petal = document.createElement('div');
        petal.className = 'petal';
        petal.style.left = Math.random() * 100 + '%';
        petal.style.setProperty('--duration', (5 + Math.random() * 5) + 's');
        petal.style.setProperty('--delay', Math.random() * 5 + 's');
        petal.style.setProperty('--drift', (Math.random() * 80 - 40) + 'px');
        petal.style.background = `rgba(255, ${100 + Math.random() * 57}, ${150 + Math.random() * 50}, 0.3)`;
        container.appendChild(petal);
    }
}

// ===== RESET CANDLE PAGE =====
function resetCandlePage() {
    // Show candles as lit
    for (let i = 1; i <= 5; i++) {
        const flame = document.getElementById(`flame${i}`);
        if (flame) flame.classList.remove('blown');
    }
    
    // Show start countdown button
    document.getElementById('startCountdownBtn').style.display = 'inline-block';
    document.getElementById('countdownContainer').style.display = 'none';
    document.getElementById('finalMessage').style.display = 'none';
    document.getElementById('blowTitle').style.display = 'block';
    
    // Clear interval
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
}

// ===== COUNTDOWN =====
function startCountdown() {
    const startBtn = document.getElementById('startCountdownBtn');
    const countdownContainer = document.getElementById('countdownContainer');
    const countdownNumber = document.getElementById('countdownNumber');
    const countdownRing = document.getElementById('countdownRing');
    
    startBtn.style.display = 'none';
    countdownContainer.style.display = 'block';
    
    let count = 10;
    countdownNumber.textContent = count;
    
    const circumference = 2 * Math.PI * 45; // radius=45
    countdownRing.style.strokeDasharray = circumference;
    countdownRing.style.strokeDashoffset = 0;
    
    countdownInterval = setInterval(() => {
        count--;
        playTick();
        
        countdownNumber.textContent = count;
        
        // Update ring
        const offset = circumference * ((10 - count) / 10);
        countdownRing.style.strokeDashoffset = offset;
        
        // Change color as time decreases
        if (count <= 3) {
            countdownNumber.style.color = '#ff4d6d';
            countdownRing.style.stroke = '#ff4d6d';
        } else if (count <= 5) {
            countdownNumber.style.color = '#ff9a5c';
            countdownRing.style.stroke = '#ff9a5c';
        }
        
        if (count <= 0) {
            clearInterval(countdownInterval);
            blowCandles();
        }
    }, 1000);
}

// ===== BLOW CANDLES =====
function blowCandles() {
    // Stop background music  
    musicPlaying = false;
    document.getElementById('musicToggle').classList.remove('playing');
    document.getElementById('musicToggle').textContent = '🔇';
    
    // Play blow sound
    playBlowSound();
    
    // Blow out each candle with slight delay
    for (let i = 1; i <= 5; i++) {
        setTimeout(() => {
            const flame = document.getElementById(`flame${i}`);
            if (flame) {
                flame.classList.add('blown');
                
                // Add smoke effect
                const candle = flame.parentElement;
                for (let s = 0; s < 3; s++) {
                    setTimeout(() => {
                        const smoke = document.createElement('div');
                        smoke.className = 'smoke';
                        smoke.style.left = `${40 + Math.random() * 20}%`;
                        candle.appendChild(smoke);
                        setTimeout(() => smoke.remove(), 1500);
                    }, s * 200);
                }
            }
        }, i * 200);
    }
    
    // After candles are blown, show celebration
    setTimeout(() => {
        showCelebration();
    }, 1800);
}

// ===== CELEBRATION =====
function showCelebration() {
    const blowTitle = document.getElementById('blowTitle');
    const countdownContainer = document.getElementById('countdownContainer');
    const finalMessage = document.getElementById('finalMessage');
    const cakeContainer = document.getElementById('cakeContainer');
    
    // Hide countdown and title
    blowTitle.style.display = 'none';
    countdownContainer.style.display = 'none';
    
    // Keep cake but make it smaller
    cakeContainer.style.transform = 'scale(0.7)';
    cakeContainer.style.transition = 'transform 0.5s ease';
    
    // Show final message
    finalMessage.style.display = 'block';
    
    // Play Happy Birthday song
    playHappyBirthdaySong();
    
    // Create confetti
    createConfetti();
    
    // Create balloons
    createBalloons();
    
    // Create fireworks
    launchFireworks();
    
    // Hide page 6 nav
    document.getElementById('page6Nav').style.display = 'none';
}

// ===== CONFETTI =====
function createConfetti() {
    const container = document.getElementById('confettiContainer');
    const colors = ['#ff6b9d', '#ffd700', '#c44dff', '#4dffff', '#ff9a5c', '#98fb98', '#ff69b4'];
    const shapes = ['square', 'circle'];
    
    for (let i = 0; i < 100; i++) {
        setTimeout(() => {
            const piece = document.createElement('div');
            piece.className = 'confetti-piece';
            
            const color = colors[Math.floor(Math.random() * colors.length)];
            const shape = shapes[Math.floor(Math.random() * shapes.length)];
            
            piece.style.left = Math.random() * 100 + '%';
            piece.style.background = color;
            piece.style.width = (5 + Math.random() * 10) + 'px';
            piece.style.height = shape === 'square' ? piece.style.width : (3 + Math.random() * 5) + 'px';
            piece.style.borderRadius = shape === 'circle' ? '50%' : '2px';
            piece.style.setProperty('--duration', (2 + Math.random() * 3) + 's');
            piece.style.setProperty('--drift', (Math.random() * 200 - 100) + 'px');
            piece.style.transform = `rotate(${Math.random() * 360}deg)`;
            
            container.appendChild(piece);
            
            setTimeout(() => piece.remove(), 5000);
        }, i * 50);
    }
    
    // Continue confetti for a while
    setTimeout(() => createConfetti(), 5000);
}

// ===== BALLOONS =====
function createBalloons() {
    const container = document.getElementById('balloons');
    if (!container) return;
    
    const colors = [
        'radial-gradient(circle at 30% 30%, #ff9a9e, #ff6b9d)',
        'radial-gradient(circle at 30% 30%, #ffd700, #ffaa00)',
        'radial-gradient(circle at 30% 30%, #c44dff, #8a2be2)',
        'radial-gradient(circle at 30% 30%, #4dffff, #00bcd4)',
        'radial-gradient(circle at 30% 30%, #98fb98, #4caf50)',
        'radial-gradient(circle at 30% 30%, #ff85a2, #ff4d6d)',
    ];
    
    for (let i = 0; i < 15; i++) {
        const balloon = document.createElement('div');
        balloon.className = 'balloon';
        balloon.style.left = Math.random() * 100 + '%';
        balloon.style.background = colors[Math.floor(Math.random() * colors.length)];
        balloon.style.setProperty('--duration', (4 + Math.random() * 4) + 's');
        balloon.style.setProperty('--delay', Math.random() * 3 + 's');
        balloon.style.setProperty('--drift', (Math.random() * 100 - 50) + 'px');
        balloon.style.setProperty('--rotation', (Math.random() * 30 - 15) + 'deg');
        balloon.style.width = (35 + Math.random() * 20) + 'px';
        balloon.style.height = (45 + Math.random() * 20) + 'px';
        container.appendChild(balloon);
    }
    
    // Add more balloons periodically
    setTimeout(() => {
        if (document.getElementById('finalMessage').style.display !== 'none') {
            container.innerHTML = '';
            createBalloons();
        }
    }, 8000);
}

// ===== FIREWORKS =====
function launchFireworks() {
    const container = document.getElementById('fireworks');
    if (!container) return;
    
    function createFirework() {
        const x = 10 + Math.random() * 80;
        const y = 10 + Math.random() * 50;
        const colors = ['#ff6b9d', '#ffd700', '#c44dff', '#4dffff', '#ff9a5c', '#98fb98'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        for (let i = 0; i < 20; i++) {
            const particle = document.createElement('div');
            particle.className = 'firework-particle';
            particle.style.left = x + '%';
            particle.style.top = y + '%';
            particle.style.background = color;
            particle.style.boxShadow = `0 0 6px ${color}`;
            
            const angle = (i / 20) * Math.PI * 2;
            const distance = 50 + Math.random() * 80;
            particle.style.setProperty('--tx', Math.cos(angle) * distance + 'px');
            particle.style.setProperty('--ty', Math.sin(angle) * distance + 'px');
            
            container.appendChild(particle);
            
            setTimeout(() => particle.remove(), 1200);
        }
    }
    
    // Launch multiple fireworks
    for (let i = 0; i < 5; i++) {
        setTimeout(() => createFirework(), i * 600);
    }
    
    // Continue fireworks
    setTimeout(() => {
        if (document.getElementById('finalMessage').style.display !== 'none') {
            launchFireworks();
        }
    }, 4000);
}

// ===== INITIALIZE FLOATING PARTICLES =====
function initFloatingParticles() {
    const container = document.getElementById('floatingElements');
    const colors = ['rgba(255, 107, 157, 0.3)', 'rgba(196, 77, 255, 0.3)', 'rgba(77, 255, 255, 0.2)', 'rgba(255, 215, 0, 0.2)'];
    
    for (let i = 0; i < 25; i++) {
        const particle = document.createElement('div');
        particle.className = 'float-particle';
        particle.style.width = (3 + Math.random() * 8) + 'px';
        particle.style.height = particle.style.width;
        particle.style.background = colors[Math.floor(Math.random() * colors.length)];
        particle.style.left = Math.random() * 100 + '%';
        particle.style.top = Math.random() * 100 + '%';
        particle.style.animationDuration = (10 + Math.random() * 20) + 's';
        particle.style.animationDelay = Math.random() * 10 + 's';
        container.appendChild(particle);
    }
}

// ===== INITIALIZE STARS =====
function initStars() {
    const container = document.getElementById('startStars');
    
    for (let i = 0; i < 80; i++) {
        const star = document.createElement('div');
        star.className = 'star';
        star.style.width = (1 + Math.random() * 3) + 'px';
        star.style.height = star.style.width;
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.setProperty('--duration', (1 + Math.random() * 3) + 's');
        star.style.animationDelay = Math.random() * 3 + 's';
        container.appendChild(star);
    }
}

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
    initStars();
    initFloatingParticles();
});
