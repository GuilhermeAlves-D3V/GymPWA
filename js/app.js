import HomeView from './views/HomeView.js';
import WorkoutView from './views/WorkoutView.js';
import SettingsView from './views/SettingsView.js'; // Importar definições

const appContainer = document.getElementById('app-container');

// APLICAR O TEMA LOGO AO ABRIR A APP
const savedTheme = localStorage.getItem('theme') || 'dark';
if (savedTheme === 'light') {
  document.body.classList.add('light-theme');
}

// Router Simples
export function navigateTo(view, data = null) {
  appContainer.innerHTML = '';

  if (view === 'home') {
    appContainer.appendChild(HomeView());
  } else if (view === 'workout') {
    appContainer.appendChild(WorkoutView(data));
  } else if (view === 'settings') {
    appContainer.appendChild(SettingsView()); // Nova rota
  }
}

// Iniciar a app
document.addEventListener('DOMContentLoaded', () => {
  navigateTo('home');
});
