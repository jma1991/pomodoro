// Wait for DOM to load
window.addEventListener('DOMContentLoaded', function() {
    console.log('Script loaded');
    
    // Get all elements
    const focusTimer = document.getElementById('focus-timer');
    const restTimer = document.getElementById('rest-timer');
    const focusZone = document.getElementById('focus-zone');
    const restZone = document.getElementById('rest-zone');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resetBtn = document.getElementById('reset-btn');
    const focusDial = document.getElementById('focus-dial');
    const restDial = document.getElementById('rest-dial');
    const focusValue = document.getElementById('focus-value');
    const restValue = document.getElementById('rest-value');
    const sessionsCount = document.getElementById('sessions-count');
    const longBreakNote = document.getElementById('long-break-note');
    const presetButtons = document.querySelectorAll('.preset-btn');
    
    console.log('Elements found:', {
        startBtn: !!startBtn,
        focusDial: !!focusDial,
        presetButtons: presetButtons.length
    });
    
    // Timer state
    let focusTime = 25 * 60;
    let restTime = 5 * 60;
    let currentTime = focusTime;
    let isFocusMode = true;
    let isRunning = false;
    let intervalId = null;
    let sessionsCompleted = 0;
    
    // Update display function
    function updateDisplay() {
        const minutes = Math.floor(Math.abs(currentTime) / 60);
        const seconds = Math.abs(currentTime) % 60;
        const timeString = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        const focusMinutes = Math.floor(focusTime / 60);
        const focusSeconds = focusTime % 60;
        const restMinutes = Math.floor(restTime / 60);
        const restSeconds = restTime % 60;
        
        if (isFocusMode) {
            focusTimer.textContent = timeString;
            restTimer.textContent = `${restMinutes.toString().padStart(2, '0')}:${restSeconds.toString().padStart(2, '0')}`;
        } else {
            focusTimer.textContent = `${focusMinutes.toString().padStart(2, '0')}:${focusSeconds.toString().padStart(2, '0')}`;
            restTimer.textContent = timeString;
        }
    }
    
    // Update mode function
    function updateMode() {
        if (isFocusMode) {
            focusZone.classList.add('active');
            restZone.classList.remove('active');
        } else {
            focusZone.classList.remove('active');
            restZone.classList.add('active');
        }
    }
    
    // Start button
    startBtn.addEventListener('click', function() {
        console.log('Start clicked');
        if (!isRunning) {
            isRunning = true;
            startBtn.disabled = true;
            pauseBtn.disabled = false;
            intervalId = setInterval(tick, 1000);
        }
    });
    
    // Pause button
    pauseBtn.addEventListener('click', function() {
        console.log('Pause clicked');
        if (isRunning) {
            isRunning = false;
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            clearInterval(intervalId);
        }
    });
    
    // Reset button
    resetBtn.addEventListener('click', function() {
        console.log('Reset clicked');
        if (isRunning) {
            isRunning = false;
            startBtn.disabled = false;
            pauseBtn.disabled = true;
            clearInterval(intervalId);
        }
        currentTime = isFocusMode ? focusTime : restTime;
        updateDisplay();
    });
    
    // Focus dial
    focusDial.addEventListener('input', function(e) {
        console.log('Focus dial changed to:', e.target.value);
        const minutes = parseInt(e.target.value);
        focusValue.textContent = minutes;
        focusTime = minutes * 60;
        if (isFocusMode && !isRunning) {
            currentTime = focusTime;
        }
        updateDisplay();
    });
    
    // Rest dial
    restDial.addEventListener('input', function(e) {
        console.log('Rest dial changed to:', e.target.value);
        const minutes = parseInt(e.target.value);
        restValue.textContent = minutes;
        restTime = minutes * 60;
        if (!isFocusMode && !isRunning) {
            currentTime = restTime;
        }
        updateDisplay();
    });
    
    // Preset buttons
    presetButtons.forEach(function(btn) {
        btn.addEventListener('click', function() {
            const focusMinutes = btn.dataset.focus === 'user' ? parseInt(focusDial.value) : parseInt(btn.dataset.focus);
            const restMinutes = btn.dataset.rest === 'user' ? parseInt(restDial.value) : parseInt(btn.dataset.rest);
            console.log('Preset clicked:', focusMinutes, restMinutes);
            
            if (Number.isNaN(focusMinutes) || Number.isNaN(restMinutes)) {
                console.warn('Invalid preset values');
                return;
            }
            
            if (isRunning) {
                isRunning = false;
                startBtn.disabled = false;
                pauseBtn.disabled = true;
                clearInterval(intervalId);
            }
            
            focusTime = focusMinutes * 60;
            restTime = restMinutes * 60;
            focusDial.value = focusMinutes;
            restDial.value = restMinutes;
            focusValue.textContent = focusMinutes;
            restValue.textContent = restMinutes;
            currentTime = isFocusMode ? focusTime : restTime;
            updateDisplay();
        });
    });
    
    // Tick function
    function tick() {
        currentTime--;
        
        if (currentTime < 0) {
            timerComplete();
        } else {
            updateDisplay();
        }
    }
    
    // Timer complete
    function timerComplete() {
        playNotification();
        switchMode();
    }
    
    // Switch mode
    function switchMode() {
        if (isFocusMode) {
            sessionsCompleted++;
            sessionsCount.textContent = sessionsCompleted;
            
            if (sessionsCompleted % 4 === 0) {
                longBreakNote.style.display = 'block';
            }
            
            isFocusMode = false;
            currentTime = restTime;
        } else {
            isFocusMode = true;
            currentTime = focusTime;
            longBreakNote.style.display = 'none';
        }
        
        updateMode();
        updateDisplay();
    }
    
    // Play notification
    function playNotification() {
        if ('Notification' in window && Notification.permission === 'granted') {
            const title = isFocusMode ? 'Focus Session Complete!' : 'Rest Time Complete!';
            const body = isFocusMode ? 'Time for a break!' : 'Ready to focus again!';
            new Notification(title, { body: body });
        }
        
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.5);
        } catch (error) {
            console.log('Audio notification failed:', error);
        }
    }
    
    // Initialize
    updateDisplay();
    updateMode();
    
    // Request notification permission
    if ('Notification' in window && Notification.permission === 'default') {
        Notification.requestPermission();
    }
    
    console.log('Timer initialized');
});
