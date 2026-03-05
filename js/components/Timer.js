export function setupTimer(container) {
  const display = container.querySelector('#time-display');
  const startBtn = container.querySelector('#start-timer-btn');

  let timeLeft = 60; // 60 seconds default rest
  let timerId = null;

  function updateDisplay() {
    const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const secs = String(timeLeft % 60).padStart(2, '0');
    display.textContent = `${mins}:${secs}`;
  }

  startBtn.addEventListener('click', () => {
    if (timerId) {
      // Stop timer
      clearInterval(timerId);
      timerId = null;
      startBtn.textContent = "Resume Rest";
    } else {
      // Start timer
      if (timeLeft === 0) timeLeft = 60; // Reset if at 0
      startBtn.textContent = "Pause Timer";
      timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();
        if (timeLeft <= 0) {
          clearInterval(timerId);
          timerId = null;
          startBtn.textContent = "Start Rest (60s)";
          alert("Rest over! Back to work.");
        }
      }, 1000);
    }
  });
}
