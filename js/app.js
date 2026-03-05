import HomeView from './views/HomeView.js';
import WorkoutView from './views/WorkoutView.js';

const appContainer = document.getElementById('app-container');

// Simple Router
export function navigateTo(view, data = null) {
  appContainer.innerHTML = ''; // Clear current view

  if (view === 'home') {
    appContainer.appendChild(HomeView());
  } else if (view === 'workout') {
    appContainer.appendChild(WorkoutView(data));
  }
}

// Start the app
document.addEventListener('DOMContentLoaded', () => {
  navigateTo('home');
});
