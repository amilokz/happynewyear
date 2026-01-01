// ========== GLOBAL VARIABLES ==========
let countdownInterval = null;
let celebrationInterval = null;
let totalSeconds = 60;
let currentSeconds = 60;
let isCountdownRunning = false;
let celebrationSeconds = 0;
let fireworksCount = 0;
let confettiCount = 0;

// Audio Elements - Preloaded
const audioElements = {
  tick: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-unlock-game-notification-253.mp3'),
  fanfare: new Audio('https://assets.mixkit.co/music/preview/mixkit-happy-new-year-983.mp3'),
  fireworks: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-fireworks-show-audio-3102.mp3'),
  cheer: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-happy-crowd-laugh-464.mp3'),
  horn: new Audio('https://assets.mixkit.co/sfx/preview/mixkit-party-horn-sound-2927.mp3')
};

// Set audio volume
Object.values(audioElements).forEach(audio => {
  audio.volume = 0.5;
  audio.preload = 'auto';
});

// ========== SNOW SYSTEM ==========
class SnowSystem {
  constructor() {
    this.snowflakes = [];
    this.snowContainer = document.getElementById('snow-container');
    this.snowCount = 0;
    this.maxSnowflakes = 150;
    this.isActive = true;
    
    this.init();
  }
  
  init() {
    this.createSnowflakes();
    this.animate();
  }
  
  createSnowflakes() {
    for (let i = 0; i < 80; i++) {
      this.createSnowflake(true);
    }
    
    setInterval(() => {
      if (this.snowCount < this.maxSnowflakes && this.isActive) {
        this.createSnowflake(false);
      }
    }, 150);
  }
  
  createSnowflake(initial = false) {
    const snowflake = document.createElement('div');
    snowflake.className = 'snowflake';
    
    const size = Math.random() * 3 + 1;
    const opacity = Math.random() * 0.5 + 0.3;
    const speed = Math.random() * 0.8 + 0.3;
    
    let x, y;
    if (initial) {
      x = Math.random() * window.innerWidth;
      y = Math.random() * window.innerHeight;
    } else {
      x = Math.random() * window.innerWidth;
      y = -20;
    }
    
    snowflake.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: white;
      border-radius: 50%;
      filter: blur(${size * 0.3}px);
      left: ${x}px;
      top: ${y}px;
      pointer-events: none;
      z-index: 1;
      opacity: ${opacity};
    `;
    
    snowflake.snowData = {
      x,
      y,
      size,
      speed,
      drift: (Math.random() - 0.5) * 0.8
    };
    
    this.snowContainer.appendChild(snowflake);
    this.snowflakes.push(snowflake);
    this.snowCount++;
  }
  
  animate() {
    const animateFrame = () => {
      if (this.isActive) {
        this.updateSnowflakes();
      }
      requestAnimationFrame(animateFrame);
    };
    animateFrame();
  }
  
  updateSnowflakes() {
    this.snowflakes.forEach((flake) => {
      const data = flake.snowData;
      
      data.y += data.speed;
      data.x += data.drift;
      
      // Reset if off screen
      if (data.y > window.innerHeight + 50) {
        data.y = -20;
        data.x = Math.random() * window.innerWidth;
      }
      
      if (data.x > window.innerWidth + 50) {
        data.x = -20;
      } else if (data.x < -50) {
        data.x = window.innerWidth + 20;
      }
      
      flake.style.transform = `translate(${data.x}px, ${data.y}px)`;
    });
  }
  
  stop() {
    this.isActive = false;
    this.snowflakes.forEach(flake => {
      if (flake.parentNode) {
        flake.parentNode.removeChild(flake);
      }
    });
    this.snowflakes = [];
    this.snowCount = 0;
  }
}

// ========== COUNTDOWN SYSTEM ==========
function initializeCountdown() {
  const snowSystem = new SnowSystem();
  
  // Set initial display
  updateCountdownDisplay();
  
  // Setup control buttons
  document.getElementById('start-countdown').addEventListener('click', startCountdown);
  document.getElementById('pause-countdown').addEventListener('click', pauseCountdown);
  document.getElementById('reset-countdown').addEventListener('click', resetCountdown);
  
  // Auto-start countdown after 1 second
  setTimeout(() => {
    if (!isCountdownRunning) {
      startCountdown();
    }
  }, 1000);
}

function startCountdown() {
  if (isCountdownRunning) return;
  
  isCountdownRunning = true;
  document.getElementById('countdown-status').textContent = 'Running';
  
  // Reset if completed
  if (currentSeconds <= 0) {
    currentSeconds = totalSeconds;
    updateCountdownDisplay();
  }
  
  countdownInterval = setInterval(() => {
    currentSeconds--;
    updateCountdownDisplay();
    
    // Update progress bar
    const progress = ((totalSeconds - currentSeconds) / totalSeconds) * 100;
    document.getElementById('countdown-progress').style.width = `${progress}%`;
    
    // Play tick sound in last 10 seconds
    if (currentSeconds > 0 && currentSeconds <= 10) {
      playSound('tick');
    }
    
    // Add visual effects in last 5 seconds
    if (currentSeconds <= 5) {
      addCountdownEffects();
    }
    
    // Check if countdown completed
    if (currentSeconds <= 0) {
      completeCountdown();
    }
  }, 1000);
}

function pauseCountdown() {
  if (!isCountdownRunning) return;
  
  isCountdownRunning = false;
  clearInterval(countdownInterval);
  document.getElementById('countdown-status').textContent = 'Paused';
}

function resetCountdown() {
  pauseCountdown();
  currentSeconds = totalSeconds;
  updateCountdownDisplay();
  document.getElementById('countdown-progress').style.width = '0%';
  document.getElementById('countdown-status').textContent = 'Ready';
  removeCountdownEffects();
}

function updateCountdownDisplay() {
  const minutes = Math.floor(currentSeconds / 60);
  const seconds = currentSeconds % 60;
  
  const minuteTens = Math.floor(minutes / 10);
  const minuteOnes = minutes % 10;
  const secondTens = Math.floor(seconds / 10);
  const secondOnes = seconds % 10;
  
  document.getElementById('minute-tens').textContent = minuteTens;
  document.getElementById('minute-ones').textContent = minuteOnes;
  document.getElementById('second-tens').textContent = secondTens;
  document.getElementById('second-ones').textContent = secondOnes;
}

function addCountdownEffects() {
  const digits = document.querySelectorAll('.timer-digit');
  digits.forEach(digit => {
    digit.style.animation = 'pulse 0.5s infinite';
    digit.style.borderColor = 'rgba(255, 107, 107, 0.8)';
  });
}

function removeCountdownEffects() {
  const digits = document.querySelectorAll('.timer-digit');
  digits.forEach(digit => {
    digit.style.animation = '';
    digit.style.borderColor = 'rgba(78, 205, 196, 0.5)';
  });
}

function completeCountdown() {
  clearInterval(countdownInterval);
  isCountdownRunning = false;
  
  // Play celebration sounds
  playSound('fanfare');
  playSound('cheer');
  playSound('horn');
  
  // Update UI
  document.getElementById('countdown-status').textContent = 'Complete!';
  
  // Show celebration page
  setTimeout(() => {
    showCelebrationPage();
  }, 500);
}

function showCelebrationPage() {
  // Hide countdown page
  const countdownPage = document.getElementById('countdown-page');
  countdownPage.classList.remove('active-page');
  countdownPage.classList.add('hidden-page');
  
  // Show celebration page
  const celebrationPage = document.getElementById('celebration-page');
  celebrationPage.classList.remove('hidden-page');
  celebrationPage.classList.add('active-page');
  
  // Start celebration
  setTimeout(() => {
    initializeCelebration();
  }, 100);
}

// ========== CELEBRATION SYSTEM ==========
function initializeCelebration() {
  // Start celebration timer
  startCelebrationTimer();
  
  // Create celebration effects
  createFireworksBackground();
  createConfettiBackground();
  createGlitterBackground();
  createSpotlightBackground();
  
  // Initialize interactive controls
  setupCelebrationControls();
  
  // Start celebration music
  audioElements.fanfare.volume = 0.6;
  audioElements.fanfare.loop = true;
  audioElements.fanfare.play().catch(e => console.log("Audio play prevented"));
}

function startCelebrationTimer() {
  celebrationInterval = setInterval(() => {
    celebrationSeconds++;
    updateCelebrationTimer();
  }, 1000);
}

function updateCelebrationTimer() {
  const minutes = Math.floor(celebrationSeconds / 60);
  const seconds = celebrationSeconds % 60;
  
  const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  document.getElementById('celebration-time').textContent = timeString;
}

function createFireworksBackground() {
  const container = document.querySelector('.fireworks-bg');
  
  function createFirework() {
    const firework = document.createElement('div');
    firework.className = 'firework-particle';
    
    const colors = ['#FF6B6B', '#FFD166', '#06D6A0', '#118AB2', '#9D4EDD', '#FF6B9D'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    const size = Math.random() * 6 + 3;
    const x = Math.random() * 100;
    const y = Math.random() * 100;
    const duration = Math.random() * 2 + 1;
    
    firework.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: 50%;
      left: ${x}%;
      top: ${y}%;
      filter: blur(2px);
      box-shadow: 0 0 ${size * 2}px ${size}px ${color};
      animation: fireworkExplode ${duration}s ease-out infinite;
      animation-delay: ${Math.random() * 2}s;
    `;
    
    container.appendChild(firework);
    
    // Remove after animation
    setTimeout(() => {
      if (firework.parentNode) {
        firework.parentNode.removeChild(firework);
      }
    }, (duration + 2) * 1000);
    
    // Update count
    fireworksCount++;
    document.getElementById('fireworks-count').textContent = fireworksCount;
    
    // Play sound occasionally
    if (Math.random() > 0.8) {
      playSound('fireworks');
    }
  }
  
  // Create initial fireworks
  for (let i = 0; i < 15; i++) {
    setTimeout(() => createFirework(), i * 300);
  }
  
  // Continue creating fireworks
  setInterval(createFirework, 800);
}

function createConfettiBackground() {
  const container = document.querySelector('.confetti-bg');
  
  function createConfettiPiece() {
    const confetti = document.createElement('div');
    confetti.className = 'confetti-piece';
    
    const colors = ['#FF6B6B', '#FFD166', '#06D6A0', '#118AB2', '#9D4EDD', '#FFFFFF'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    const size = Math.random() * 8 + 4;
    const left = Math.random() * 100;
    const duration = Math.random() * 4 + 2;
    const shape = Math.random() > 0.5 ? '50%' : '0';
    
    confetti.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: ${color};
      border-radius: ${shape};
      left: ${left}%;
      top: -20px;
      animation: confettiFall linear infinite;
      animation-duration: ${duration}s;
      animation-delay: ${Math.random() * 2}s;
    `;
    
    container.appendChild(confetti);
    
    // Update count
    confettiCount++;
    document.getElementById('confetti-count').textContent = confettiCount;
  }
  
  // Create initial confetti
  for (let i = 0; i < 40; i++) {
    setTimeout(() => createConfettiPiece(), i * 100);
  }
  
  // Continue creating confetti
  setInterval(createConfettiPiece, 300);
}

function createGlitterBackground() {
  const container = document.querySelector('.glitter-bg');
  
  function createGlitter() {
    const glitter = document.createElement('div');
    glitter.className = 'glitter';
    
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const delay = Math.random() * 5;
    const duration = Math.random() * 1.5 + 0.5;
    
    glitter.style.cssText = `
      position: absolute;
      left: ${left}%;
      top: ${top}%;
      width: 2px;
      height: 2px;
      background: white;
      border-radius: 50%;
      box-shadow: 0 0 8px 2px white;
      animation: glitterSparkle ${duration}s ease-in-out infinite;
      animation-delay: ${delay}s;
    `;
    
    container.appendChild(glitter);
  }
  
  // Create glitter
  for (let i = 0; i < 25; i++) {
    createGlitter();
  }
}

function createSpotlightBackground() {
  const container = document.querySelector('.spotlight-bg');
  
  function createSpotlight() {
    const spotlight = document.createElement('div');
    spotlight.className = 'spotlight';
    
    const colors = ['rgba(255, 107, 107, 0.1)', 'rgba(255, 209, 102, 0.1)', 'rgba(6, 214, 160, 0.1)'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    const size = Math.random() * 150 + 80;
    const left = Math.random() * 100;
    const top = Math.random() * 100;
    const duration = Math.random() * 8 + 4;
    
    spotlight.style.cssText = `
      position: absolute;
      width: ${size}px;
      height: ${size}px;
      background: radial-gradient(circle, ${color} 0%, transparent 70%);
      left: ${left}%;
      top: ${top}%;
      border-radius: 50%;
      filter: blur(30px);
      animation: spotlightMove ${duration}s linear infinite;
    `;
    
    container.appendChild(spotlight);
  }
  
  // Create spotlights
  for (let i = 0; i < 4; i++) {
    createSpotlight();
  }
}

function setupCelebrationControls() {
  // More fireworks button
  document.getElementById('more-fireworks').addEventListener('click', () => {
    for (let i = 0; i < 10; i++) {
      setTimeout(() => {
        const container = document.querySelector('.fireworks-bg');
        if (container) {
          const firework = document.createElement('div');
          const colors = ['#FF6B6B', '#FFD166', '#06D6A0'];
          const color = colors[Math.floor(Math.random() * colors.length)];
          
          firework.style.cssText = `
            position: absolute;
            width: 8px;
            height: 8px;
            background: ${color};
            border-radius: 50%;
            left: ${Math.random() * 100}%;
            top: ${Math.random() * 100}%;
            filter: blur(2px);
            box-shadow: 0 0 16px 8px ${color};
            animation: fireworkExplode 1.5s ease-out;
          `;
          
          container.appendChild(firework);
          setTimeout(() => firework.remove(), 1500);
          
          fireworksCount++;
          document.getElementById('fireworks-count').textContent = fireworksCount;
        }
      }, i * 100);
    }
    playSound('fireworks');
  });
  
  // Add confetti button
  document.getElementById('add-confetti').addEventListener('click', () => {
    const container = document.querySelector('.confetti-bg');
    if (container) {
      for (let i = 0; i < 20; i++) {
        const confetti = document.createElement('div');
        const colors = ['#FF6B6B', '#FFD166', '#06D6A0'];
        const color = colors[Math.floor(Math.random() * colors.length)];
        
        confetti.style.cssText = `
          position: absolute;
          width: ${Math.random() * 8 + 4}px;
          height: ${Math.random() * 8 + 4}px;
          background: ${color};
          border-radius: ${Math.random() > 0.5 ? '50%' : '0'};
          left: ${Math.random() * 100}%;
          top: -20px;
          animation: confettiFall ${Math.random() * 3 + 2}s linear;
        `;
        
        container.appendChild(confetti);
        setTimeout(() => confetti.remove(), 5000);
        
        confettiCount++;
      }
      document.getElementById('confetti-count').textContent = confettiCount;
    }
    playSound('horn');
  });
  
  // Change music button
  document.getElementById('change-music').addEventListener('click', () => {
    audioElements.fanfare.pause();
    audioElements.fanfare.currentTime = 0;
    audioElements.fanfare.play().catch(e => console.log("Audio play prevented"));
  });
  
  // Dance mode button
  document.getElementById('dance-effect').addEventListener('click', () => {
    document.body.style.animation = 'dance 0.8s infinite';
    setTimeout(() => {
      document.body.style.animation = '';
    }, 4000);
    playSound('cheer');
  });
  
  // Back to countdown button
  document.getElementById('back-to-countdown').addEventListener('click', () => {
    // Hide celebration page
    const celebrationPage = document.getElementById('celebration-page');
    celebrationPage.classList.remove('active-page');
    celebrationPage.classList.add('hidden-page');
    
    // Show countdown page
    const countdownPage = document.getElementById('countdown-page');
    countdownPage.classList.remove('hidden-page');
    countdownPage.classList.add('active-page');
    
    // Reset celebration
    resetCelebration();
    resetCountdown();
  });
  
  // Replay celebration button
  document.getElementById('replay-celebration').addEventListener('click', () => {
    resetCelebration();
    setTimeout(initializeCelebration, 100);
  });
}

function resetCelebration() {
  clearInterval(celebrationInterval);
  celebrationSeconds = 0;
  fireworksCount = 0;
  confettiCount = 0;
  
  // Update displays
  document.getElementById('celebration-time').textContent = '00:00';
  document.getElementById('fireworks-count').textContent = '0';
  document.getElementById('confetti-count').textContent = '0';
  
  // Clear background elements
  const containers = [
    '.fireworks-bg',
    '.confetti-bg',
    '.glitter-bg',
    '.spotlight-bg'
  ];
  
  containers.forEach(selector => {
    const container = document.querySelector(selector);
    if (container) {
      container.innerHTML = '';
    }
  });
  
  // Stop audio
  audioElements.fanfare.pause();
  audioElements.fanfare.currentTime = 0;
}

// ========== UTILITY FUNCTIONS ==========
function playSound(soundName) {
  const audio = audioElements[soundName];
  if (audio) {
    audio.currentTime = 0;
    audio.volume = soundName === 'fanfare' ? 0.6 : 0.3;
    audio.play().catch(e => console.log("Audio play prevented:", e));
  }
}

// ========== INITIALIZATION ==========
document.addEventListener('DOMContentLoaded', function() {
  // Add celebration animations CSS
  const celebrationStyles = document.createElement('style');
  celebrationStyles.textContent = `
    @keyframes fireworkExplode {
      0% {
        transform: scale(0) translate(0, 0);
        opacity: 1;
      }
      100% {
        transform: scale(1) translate(${Math.random() * 80 - 40}px, ${Math.random() * 80 - 40}px);
        opacity: 0;
      }
    }
    
    @keyframes confettiFall {
      0% {
        transform: translateY(-20px) rotate(0deg);
        opacity: 1;
      }
      100% {
        transform: translateY(100vh) rotate(${Math.random() * 360}deg);
        opacity: 0;
      }
    }
    
    @keyframes glitterSparkle {
      0%, 100% {
        opacity: 0;
        transform: scale(0.5);
      }
      50% {
        opacity: 1;
        transform: scale(1.2);
      }
    }
    
    @keyframes spotlightMove {
      0% {
        transform: translate(0, 0);
      }
      25% {
        transform: translate(80px, 40px);
      }
      50% {
        transform: translate(40px, 80px);
      }
      75% {
        transform: translate(-40px, 40px);
      }
      100% {
        transform: translate(0, 0);
      }
    }
    
    @keyframes dance {
      0%, 100% { transform: translateX(0) rotate(0); }
      25% { transform: translateX(8px) rotate(1.5deg); }
      75% { transform: translateX(-8px) rotate(-1.5deg); }
    }
  `;
  document.head.appendChild(celebrationStyles);
  
  // Initialize countdown
  initializeCountdown();
});