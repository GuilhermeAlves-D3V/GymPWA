export function setupTimer(container) {
  const display = container.querySelector('#time-display');
  const startBtn = container.querySelector('#start-timer-btn');
  const resetBtn = container.querySelector('#reset-timer-btn');

  const savedTime = parseInt(localStorage.getItem('restTime')) || 60;

  let timeLeft = savedTime;
  let timerId = null;
  let audioCtx = null; // Variável para o sistema de som

  function updateDisplay() {
    const mins = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const secs = String(timeLeft % 60).padStart(2, '0');
    display.textContent = `${mins}:${secs}`;
  }

  updateDisplay();
  startBtn.textContent = `Start (${savedTime}s)`;

  // Função para gerar o Beep eletrónico
  function playBeep() {
    if (localStorage.getItem('sound') === 'no') return; // Verifica se o som está desativado

    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

    const oscillator = audioCtx.createOscillator();
    const gainNode = audioCtx.createGain();

    // Configurar o som (frequência 880Hz é uma nota alta e clara, tipo relógio digital)
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(880, audioCtx.currentTime);

    // Fazer o som desvanecer suavemente para não fazer um "estalo" nas colunas
    gainNode.gain.setValueAtTime(1, audioCtx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);

    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);

    oscillator.start(audioCtx.currentTime);
    oscillator.stop(audioCtx.currentTime + 0.5); // O beep dura meio segundo
  }

  function onRestComplete() {
    // 1. Som (Beep)
    playBeep();

    // 2. Vibração
    if (localStorage.getItem('vibrate') !== 'no' && navigator.vibrate) {
      navigator.vibrate([500, 200, 500]);
    }

    // 3. Notificação no Ecrã
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Tempo de Descanso Terminou!", {
        body: "Pega nos pesos, está na hora! 💪",
        icon: "img/icon-192.png",
        vibrate: [500, 200, 500],
        badge: "img/icon-192.png"
      });
    } else {
      // Fallback visual
      setTimeout(() => alert("Rest over! Back to work."), 100);
    }
  }

  // Lógica Start/Pause
  startBtn.addEventListener('click', () => {
    // Importante para o telemóvel: Desbloquear o sistema de som ao primeiro clique humano
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === 'suspended') audioCtx.resume();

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
