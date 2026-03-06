import { navigateTo } from '../app.js';

export default function SettingsView() {
  const container = document.createElement('div');

  // Ir buscar as definições atuais à memória do telemóvel (ou definir os padrões)
  const currentTheme = localStorage.getItem('theme') || 'dark';
  const currentRestTime = localStorage.getItem('restTime') || '60';

  // Gerar as opções de tempo (De 15s até 300s, de 15 em 15)
  let timerOptionsHTML = '';
  for (let i = 15; i <= 300; i += 15) {
    const isSelected = (i.toString() === currentRestTime) ? 'selected' : '';
    timerOptionsHTML += `<option value="${i}" ${isSelected}>${i} segundos</option>`;
  }

  container.innerHTML = `
        <div class="active-workout-header">
            <button class="btn-back" id="back-btn">← Voltar</button>
            <h2>Definições</h2>
            <div></div> </div>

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
            <label>Vibração no fim do descanso</label>
            <select id="vibrate-select">
                <option value="yes" ${localStorage.getItem('vibrate') !== 'no' ? 'selected' : ''}>Ativado</option>
                <option value="no" ${localStorage.getItem('vibrate') === 'no' ? 'selected' : ''}>Desativado</option>
            </select>
            <small style="display:block; margin-top:6px; color:var(--text-muted); font-size:0.8rem;">
                (Se o telemóvel permitir, vibra quando o tempo chega a zero)
            </small>
        </div>

        <div class="footer-credits">
            criado por power_will
        </div>
    `;

  // Eventos
  container.querySelector('#back-btn').addEventListener('click', () => navigateTo('home'));

  // Mudar Tema
  container.querySelector('#theme-select').addEventListener('change', (e) => {
    const newTheme = e.target.value;
    localStorage.setItem('theme', newTheme);

    if (newTheme === 'light') {
      document.body.classList.add('light-theme');
    } else {
      document.body.classList.remove('light-theme');
    }
  });

  // Mudar Tempo de Descanso
  container.querySelector('#timer-select').addEventListener('change', (e) => {
    localStorage.setItem('restTime', e.target.value);
  });

  // Mudar Vibração
  container.querySelector('#vibrate-select').addEventListener('change', (e) => {
    localStorage.setItem('vibrate', e.target.value);
  });

  return container;
}
