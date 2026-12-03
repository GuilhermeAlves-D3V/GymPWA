import { navigateTo } from '../app.js';
import { getHistory, getSetting, resetAllProgress, setSetting } from '../services/ProgressStore.js';

export default async function SettingsView() {
  const container = document.createElement('div');

  const currentTheme = await getSetting('theme', 'dark');
  const sound = await getSetting('sound', 'yes');
  const vibrate = await getSetting('vibrate', 'yes');
  const history = await getHistory();

  let notifStatus = 'Pedir permissão';
  if ('Notification' in window) {
    if (Notification.permission === 'granted') notifStatus = 'Ativadas';
    else if (Notification.permission === 'denied') notifStatus = 'Bloqueadas';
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
      <label for="theme-select">Tema da aplicação</label>
      <select id="theme-select">
        <option value="dark" ${currentTheme === 'dark' ? 'selected' : ''}>Escuro</option>
        <option value="light" ${currentTheme === 'light' ? 'selected' : ''}>Claro</option>
      </select>
    </div>

    <div class="settings-group">
      <label for="sound-select">Som de aviso</label>
      <select id="sound-select">
        <option value="yes" ${sound !== 'no' ? 'selected' : ''}>Ativado</option>
        <option value="no" ${sound === 'no' ? 'selected' : ''}>Desativado</option>
      </select>
    </div>

    <div class="settings-group">
      <label for="vibrate-select">Vibração</label>
      <select id="vibrate-select">
        <option value="yes" ${vibrate !== 'no' ? 'selected' : ''}>Ativada</option>
        <option value="no" ${vibrate === 'no' ? 'selected' : ''}>Desativada</option>
      </select>
    </div>

    <div class="settings-group">
      <label>Notificações no ecrã</label>
      <p class="settings-help">Estado: <strong id="notif-status-text">${notifStatus}</strong></p>
      <button class="btn btn-secondary" id="enable-notif-btn" type="button">Ativar notificações</button>
    </div>

    <div class="settings-group">
      <label>Progresso guardado</label>
      <p class="settings-help">${history.length} treinos concluídos no histórico.</p>
      <button class="btn btn-secondary danger" id="clear-progress-btn" type="button">Limpar todo o progresso</button>
    </div>

    <div class="settings-group">
      <label>Planos de treino</label>
      <p class="settings-help">Edita o ficheiro data/treinos.json para alterar treinos, exercícios e GIFs.</p>
    </div>

    <div class="footer-credits">GA · Guilherme Alves · MyHome</div>
  `;

  container.querySelector('#back-btn').addEventListener('click', () => navigateTo('home'));

  container.querySelector('#theme-select').addEventListener('change', async (event) => {
    const newTheme = event.target.value;
    await setSetting('theme', newTheme);
    document.body.classList.toggle('light-theme', newTheme === 'light');
  });

  container.querySelector('#sound-select').addEventListener('change', (event) => {
    setSetting('sound', event.target.value);
  });

  container.querySelector('#vibrate-select').addEventListener('change', (event) => {
    setSetting('vibrate', event.target.value);
  });

  const notifBtn = container.querySelector('#enable-notif-btn');
  const notifStatusText = container.querySelector('#notif-status-text');

  notifBtn.addEventListener('click', () => {
    if (!('Notification' in window)) {
      alert('O teu browser não suporta notificações web.');
      return;
    }

    Notification.requestPermission().then((permission) => {
      if (permission === 'granted') {
        notifStatusText.textContent = 'Ativadas';
        new Notification('Gym · MyHome', {
          body: 'Notificações ativadas.',
          icon: 'img/icon-192.png'
        });
      } else if (permission === 'denied') {
        notifStatusText.textContent = 'Bloqueadas';
        alert('Bloqueaste as notificações.');
      }
    });
  });

  container.querySelector('#clear-progress-btn').addEventListener('click', async () => {
    await resetAllProgress();
    navigateTo('settings');
  });

  return container;
}
