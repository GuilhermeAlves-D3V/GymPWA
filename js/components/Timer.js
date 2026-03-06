export function setupTimer(container) {
  const display = container.querySelector('#time-display');
  const startBtn = container.querySelector('#start-timer-btn');
  const resetBtn = container.querySelector('#reset-timer-btn');

  // 1. Vai buscar o tempo às definições (Se não houver, assume 60)
  const savedTime = parseInt(localStorage.getItem('restTime')) || 60;

  let timeLeft = savedTime;
  let timerId = null;

  function updateDisplay() {
    const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const secs = String(timeLeft % 60).padStart(2, '0');
    display.textContent = `${mins}:${secs}`;
  }

  // Atualizar imediatamente a interface com o tempo correto
  updateDisplay();
  startBtn.textContent = `Start (${savedTime}s)`;

  // Função para tocar som/vibrar quando acaba
  function onRestComplete() {
    // Vibra durante 500ms (funciona em Androids)
    if (localStorage.getItem('vibrate') !== 'no' && navigator.vibrate) {
      navigator.vibrate(500);
    }
    alert("Rest over! Back to work.");
  }

  // Lógica Start/Pause
  startBtn.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      startBtn.textContent = "Resume";
    } else {
      if (timeLeft === 0) timeLeft = savedTime;
      startBtn.textContent = "Pause";

      timerId = setInterval(() => {
        timeLeft--;
        updateDisplay();

        if (timeLeft <= 0) {
          clearInterval(timerId);
          timerId = null;
          startBtn.textContent = `Start (${savedTime}s)`;
          onRestComplete();
        }
      }, 1000);
    }
  });

  // Lógica Reset
  resetBtn.addEventListener('click', () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
    timeLeft = savedTime;
    updateDisplay();
    startBtn.textContent = `Start (${savedTime}s)`;
  });
}
