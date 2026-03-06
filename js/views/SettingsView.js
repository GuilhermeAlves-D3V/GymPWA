import { navigateTo } from '../app.js';

export default function SettingsView() {
  const container = document.createElement('div');

  const currentTheme = localStorage.getItem('theme') || 'dark';
  const currentRestTime = localStorage.getItem('restTime') || '60';

  let timerOptionsHTML = '';
  for (let i = 15; i <= 300; i += 15) {
    const isSelected = (i.toString() === currentRestTime) ? 'selected' : '';
    timerOptionsHTML += `<option value="${i}" ${isSelected}>${i} segundos</option>`;
  }

  let notifStatus = 'Pedir Permissão';
  if ("Notification" in window) {
    if (Notification.permission === "granted") notifStatus = 'Ativadas';
    else if (Notification.permission === "denied") notifStatus = 'Bloqueadas';
  } else {
    notifStatus = 'Não suportadas';
  }

  container.innerHTML = `
        <div class="active-workout-header">
            <button class="btn-back" id="back-btn">← Voltar</button>
            <h2>Definições</h2>
            <div></div>
        </div>

        <div class="settings-group">
            <label>Tema da Aplicação</label>
            <select id="theme-select">
                <option value="dark" ${currentTheme === 'dark' ? 'selected' : ''}>Escuro (Padrão)</option>
                <option value="light" ${currentTheme === 'light' ? 'selected' : ''}>Claro</option>
            </select>
        </div>

        <div class="settings-group">
            <label>Tempo de Descanso Padrão</label>
            <select id="timer-select">
                ${timerOptionsHTML}
            </select>
        </div>

        <div class="settings-group">
            <label>Som de Aviso (Beep)</label>
            <select id="sound-select">
                <option value="yes" ${localStorage.getItem('sound') !== 'no' ? 'selected' : ''}>Ativado</option>
                <option value="no" ${localStorage.getItem('sound') === 'no' ? 'selected' : ''}>Desativado</option>
            </select>
        </div>

        <div class="settings-group">
            <label>Vibração</label>
            <select id="vibrate-select">
                <option value="yes" ${localStorage.getItem('vibrate') !== 'no' ? 'selected' : ''}>Ativada</option>
                <option value="no" ${localStorage.getItem('vibrate') === 'no' ? 'selected' : ''}>Desativada</option>
            </select>
        </div>

        <div class="settings-group">
            <label>Notificações no Ecrã</label>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 10px;">
                Estado: <strong id="notif-status-text">${notifStatus}</strong>
            </p>
            <button class="btn btn-secondary" id="enable-notif-btn" style="width: 100%;">
                Ativar Notificações
            </button>
        </div>

        <div class="footer-credits">
            criado por power_will
        </div>
    `;

  // Eventos
  container.querySelector('#back-btn').addEventListener('click', () => navigateTo('home'));

  container.querySelector('#theme-select').addEventListener('change', (e) => {
    const newTheme = e.target.value;
    localStorage.setItem('theme', newTheme);
    if (newTheme === 'light') document.body.classList.add('light-theme');
    else document.body.classList.remove('light-theme');
  });

  container.querySelector('#timer-select').addEventListener('change', (e) => {
    localStorage.setItem('restTime', e.target.value);
  });

  container.querySelector('#sound-select').addEventListener('change', (e) => {
    localStorage.setItem('sound', e.target.value);
  });

  container.querySelector('#vibrate-select').addEventListener('change', (e) => {
    localStorage.setItem('vibrate', e.target.value);
  });

  const notifBtn = container.querySelector('#enable-notif-btn');
  const notifStatusText = container.querySelector('#notif-status-text');

  notifBtn.addEventListener('click', () => {
    if (!("Notification" in window)) {
      alert("O teu browser não suporta notificações web.");
      return;
    }

    Notification.requestPermission().then(permission => {
      if (permission === "granted") {
        notifStatusText.textContent = 'Ativadas';
        new Notification("Iron App", { body: "Notificações ativadas! 💪", icon: "img/icon-192.png" });
      } else if (permission === "denied") {
        notifStatusText.textContent = 'Bloqueadas';
        alert("Bloqueaste as notificações.");
      }
    });
  });

  return container;
}
