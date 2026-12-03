import HomeView from './views/HomeView.js';
import WorkoutView from './views/WorkoutView.js';
import SettingsView from './views/SettingsView.js';
import { loadTrainingData } from './services/DataStore.js';
import { getSetting } from './services/ProgressStore.js';
import { mountGAIntroSplash } from './components/GAIntroSplash.js';

const appContainer = document.getElementById('app-container');

function showLoading(message = 'A carregar...') {
  appContainer.innerHTML = `<div class="loading-state">${message}</div>`;
}

function showError(error) {
  appContainer.innerHTML = `
    <div class="error-state">
      <h2>Algo correu mal</h2>
      <p>${error.message}</p>
      <button class="btn" id="retry-btn">Tentar novamente</button>
    </div>
  `;

  appContainer.querySelector('#retry-btn').addEventListener('click', () => navigateTo('home'));
}

export async function navigateTo(view, data = null) {
  const settingsBtn = document.getElementById('header-settings-btn');
  settingsBtn?.classList.toggle('is-active', view === 'settings');

  showLoading();

  try {
    const trainingData = await loadTrainingData();
    appContainer.innerHTML = '';

    if (view === 'home') {
      appContainer.appendChild(await HomeView(trainingData));
    } else if (view === 'workout') {
      appContainer.appendChild(await WorkoutView(data, trainingData));
    } else if (view === 'settings') {
      appContainer.appendChild(await SettingsView());
    }
  } catch (error) {
    showError(error);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  mountGAIntroSplash({ brandLabel: 'MYHOME', appName: 'GYM' });

  document.getElementById('header-brand-btn')?.addEventListener('click', () => {
    navigateTo('home');
  });

  document.getElementById('header-settings-btn')?.addEventListener('click', () => {
    navigateTo('settings');
  });

  getSetting('theme', 'dark')
    .then((theme) => {
      document.body.classList.toggle('light-theme', theme === 'light');
    })
    .finally(() => navigateTo('home'));
});
