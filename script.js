/* ===================================
   VALENTINE'S CLAW MACHINE
   Fixed Flow: Grab → Message → Remove Plushy
   =================================== */

// =====================================
// STATE VARIABLES
// =====================================

let unlockedCount = 0;
const totalPlushies = 5;
let claw = null;
let clawPosition = 50;
let isGrabbing = false;
let currentGrabbedPlushy = null;

// Movement settings
const MOVE_SPEED = 10;
const MIN_POSITION = 8;
const MAX_POSITION = 92;

// Grab detection
const GRAB_RANGE_X = 50;
const GRAB_RANGE_Y = 70;

// =====================================
// INITIALIZATION
// =====================================

document.addEventListener('DOMContentLoaded', function() {
    console.log('🎮 Valentine\'s Claw Machine Starting...');
    initializeGame();
});

function initializeGame() {
    createClaw();
    setupControls();
    setupKeyboard();
    console.log('✅ Game ready!');
}

// =====================================
// CREATE CLAW
// =====================================

function createClaw() {
    const machineArea = document.getElementById('machineArea');
    
    const existingClaw = document.getElementById('claw');
    if (existingClaw) existingClaw.remove();
    
    const clawHTML = `
        <div id="claw">
            <div class="claw-cable"></div>
            <div class="claw-head">
                <div class="claw-bar"></div>
                <div class="claw-arm-left"></div>
                <div class="claw-arm-right"></div>
            </div>
        </div>
    `;
    
    machineArea.insertAdjacentHTML('afterbegin', clawHTML);
    claw = document.getElementById('claw');
    claw.style.left = clawPosition + '%';
}

// =====================================
// CONTROLS SETUP
// =====================================

function setupControls() {
    const leftBtn = document.getElementById('leftBtn');
    const rightBtn = document.getElementById('rightBtn');
    const grabBtn = document.getElementById('grabBtn');
    const restartBtn = document.getElementById('restartBtn');
    const closeBtn = document.getElementById('closeBtn');
    
    // Clone to remove old listeners
    const newLeftBtn = leftBtn.cloneNode(true);
    const newRightBtn = rightBtn.cloneNode(true);
    const newGrabBtn = grabBtn.cloneNode(true);
    const newRestartBtn = restartBtn.cloneNode(true);
    
    leftBtn.parentNode.replaceChild(newLeftBtn, leftBtn);
    rightBtn.parentNode.replaceChild(newRightBtn, rightBtn);
    grabBtn.parentNode.replaceChild(newGrabBtn, grabBtn);
    restartBtn.parentNode.replaceChild(newRestartBtn, restartBtn);
    
    newLeftBtn.addEventListener('click', () => moveClaw('left'));
    newRightBtn.addEventListener('click', () => moveClaw('right'));
    newGrabBtn.addEventListener('click', () => grabPlushy());
    newRestartBtn.addEventListener('click', () => restartGame());
    closeBtn.addEventListener('click', () => closeMessage());
    
    [newLeftBtn, newRightBtn, newGrabBtn].forEach(btn => {
        btn.addEventListener('click', function() {
            this.style.transform = 'translate(4px, 4px)';
            this.style.boxShadow = 'none';
            setTimeout(() => {
                this.style.transform = '';
                this.style.boxShadow = '';
            }, 100);
        });
    });
}

function setupKeyboard() {
    document.addEventListener('keydown', function(e) {
        if (isGrabbing) return;
        const messageOpen = document.getElementById('messageContainer').style.display !== 'none';
        if (messageOpen) return;
        
        switch(e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                moveClaw('left');
                break;
            case 'ArrowRight':
                e.preventDefault();
                moveClaw('right');
                break;
            case 'ArrowDown':
            case ' ':
                e.preventDefault();
                grabPlushy();
                break;
            case 'r':
            case 'R':
                e.preventDefault();
                restartGame();
                break;
        }
    });
}

// =====================================
// MOVE CLAW
// =====================================

function moveClaw(direction) {
    if (isGrabbing) return;
    
    const machineWidth = document.getElementById('machineArea').offsetWidth;
    const moveAmount = (MOVE_SPEED / machineWidth) * 100;
    
    if (direction === 'left') {
        clawPosition = Math.max(MIN_POSITION, clawPosition - moveAmount);
    } else {
        clawPosition = Math.min(MAX_POSITION, clawPosition + moveAmount);
    }
    
    claw.style.left = clawPosition + '%';
}

// =====================================
// GRAB PLUSHY - FIXED FLOW
// =====================================

function grabPlushy() {
    if (isGrabbing) return;
    
    // Check if any plushies remain
    const plushies = document.querySelectorAll('.plushy:not(.removed)');
    if (plushies.length === 0) {
        alert('🎉 No more plushies! Click ⟳ to restart! 🎉');
        return;
    }
    
    isGrabbing = true;
    
    const grabBtn = document.getElementById('grabBtn');
    grabBtn.disabled = true;
    grabBtn.style.opacity = '0.5';
    
    claw.classList.add('grabbing');
    
    console.log('🎯 Grab at ' + clawPosition.toFixed(1) + '%');
    
    // Phase 1: Drop claw
    setTimeout(() => {
        const caughtPlushy = detectPlushy();
        
        if (caughtPlushy) {
            console.log('✅ Caught: ' + caughtPlushy.dataset.name);
            
            currentGrabbedPlushy = caughtPlushy;
            claw.classList.add('grabbed');
            caughtPlushy.classList.add('being-grabbed');
            
            // Phase 2: Wait for shake
            setTimeout(() => {
                claw.classList.remove('grabbing');
                
                // Phase 3: Rise to top
                setTimeout(() => {
                    // Show message IMMEDIATELY
                    showMessage(caughtPlushy);
                    triggerConfetti();
                    
                    // Reset claw
                    claw.classList.remove('grabbed');
                    caughtPlushy.classList.remove('being-grabbed');
                    
                    // Re-enable controls
                    isGrabbing = false;
                    grabBtn.disabled = false;
                    grabBtn.style.opacity = '1';
                    
                }, 600);
            }, 400);
            
        } else {
            console.log('❌ Missed!');
            
            setTimeout(() => {
                claw.classList.remove('grabbing');
                
                setTimeout(() => {
                    isGrabbing = false;
                    grabBtn.disabled = false;
                    grabBtn.style.opacity = '1';
                }, 600);
            }, 400);
        }
    }, 500);
}

// =====================================
// DETECT PLUSHY
// =====================================

function detectPlushy() {
    const clawRect = claw.getBoundingClientRect();
    const clawX = clawRect.left + (clawRect.width / 2);
    const clawY = clawRect.bottom - 20;
    
    const plushies = document.querySelectorAll('.plushy:not(.removed)');
    
    for (let plushy of plushies) {
        const plushyRect = plushy.getBoundingClientRect();
        const plushyX = plushyRect.left + (plushyRect.width / 2);
        const plushyY = plushyRect.top + (plushyRect.height / 2);
        
        const distanceX = Math.abs(clawX - plushyX);
        const distanceY = Math.abs(clawY - plushyY);
        
        if (distanceX < GRAB_RANGE_X && distanceY < GRAB_RANGE_Y) {
            return plushy;
        }
    }
    
    return null;
}

// =====================================
// SHOW MESSAGE
// =====================================

function showMessage(plushy) {
    const messageContainer = document.getElementById('messageContainer');
    const messagePlushyImg = document.getElementById('messagePlushyImg');
    const messageText = document.getElementById('messageText');
    
    // Clone plushy image
    const plushySquare = plushy.querySelector('.plushy-square').cloneNode(true);
    messagePlushyImg.innerHTML = '';
    messagePlushyImg.appendChild(plushySquare);
    
    // Set message
    const name = plushy.dataset.name;
    const message = plushy.dataset.message;
    messageText.innerHTML = `<strong>${name}</strong><br><br>${message}`;
    
    // Show message
    messageContainer.style.display = 'flex';
    
    console.log('💌 Message shown for: ' + name);
}

// =====================================
// CLOSE MESSAGE - REMOVES PLUSHY
// =====================================

function closeMessage() {
    const messageContainer = document.getElementById('messageContainer');
    
    // Hide message
    messageContainer.style.display = 'none';
    
    // REMOVE THE PLUSHY IMMEDIATELY
    if (currentGrabbedPlushy) {
        currentGrabbedPlushy.classList.add('removed');
        
        unlockedCount++;
        console.log('✅ Plushy removed! Total: ' + unlockedCount + '/' + totalPlushies);
        
        // Check if all collected
        if (unlockedCount === totalPlushies) {
            setTimeout(() => {
                alert('🎉💕 You collected all plushies! Click ⟳ to play again! 💕🎉');
            }, 500);
        }
        
        currentGrabbedPlushy = null;
    }
}

// =====================================
// RESTART GAME - BRINGS BACK ALL PLUSHIES
// =====================================

function restartGame() {
    console.log('🔄 Restarting game...');
    
    // Reset state
    clawPosition = 50;
    isGrabbing = false;
    unlockedCount = 0;
    currentGrabbedPlushy = null;
    
    // Restore all plushies
    const plushies = document.querySelectorAll('.plushy');
    plushies.forEach(plushy => {
        plushy.classList.remove('removed', 'being-grabbed');
        plushy.style.opacity = '1';
        plushy.style.pointerEvents = 'auto';
        plushy.style.display = ''; // Reset display
    });
    
    // Reset claw
    createClaw();
    
    // Close message
    document.getElementById('messageContainer').style.display = 'none';
    
    console.log('✅ Game restarted! All plushies restored!');
}

// =====================================
// CONFETTI
// =====================================

function triggerConfetti() {
    confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#FF69B4', '#FFB3D9', '#FF1F5A', '#FFEB3B', '#B39DDB']
    });
}

// =====================================
// DEBUG (Press 'D')
// =====================================

document.addEventListener('keydown', function(e) {
    if (e.key === 'd' || e.key === 'D') {
        console.log('=== DEBUG ===');
        console.log('Claw: ' + clawPosition.toFixed(1) + '%');
        console.log('Collected: ' + unlockedCount + '/' + totalPlushies);
        console.log('Remaining: ' + document.querySelectorAll('.plushy:not(.removed)').length);
    }
});
