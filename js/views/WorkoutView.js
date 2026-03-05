import { navigateTo } from '../app.js';
import { setupTimer } from '../components/Timer.js';

export default function WorkoutView(workoutData) {
  const container = document.createElement('div');

  container.innerHTML = `
        <div class="active-workout-header">
            <button class="btn-back" id="back-btn">← Cancel</button>
            <h2>${workoutData.name}</h2>
            <div></div> </div>

        <div class="timer-container">
            <div class="text-muted">Rest Timer</div>
            <div class="timer-display" id="time-display">01:00</div>
            <button class="btn" id="start-timer-btn">Start Rest (60s)</button>
        </div>

        <div>
            <h3 style="margin-bottom: 15px;">Current Exercise</h3>
            <p class="text-muted">Exercise list goes here...</p>
        </div>

        <button class="btn btn-secondary" style="margin-top: 40px;" id="finish-btn">Complete Workout</button>
    `;

  // Event Listeners
  container.querySelector('#back-btn').addEventListener('click', () => navigateTo('home'));
  container.querySelector('#finish-btn').addEventListener('click', () => {
    alert("Workout Complete! Great job.");
    navigateTo('home');
  });

  // Initialize Timer Logic
  setupTimer(container);

  return container;
}
