import { navigateTo } from '../app.js';
import { setupTimer } from '../components/Timer.js';

// Base de dados local com links diretos online para os GIFs
const workoutPlans = {
  "Back + Biceps": [
    { name: "Lat pulldown", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Lat-Pulldown.gif" },
    { name: "Cable seated rows", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Seated-Cable-Row.gif" },
    { name: "Half-kneeling one-arm cable row", sets: "3x12", gif: "https://i.ytimg.com/vi/4K5iIZJqUlk/maxresdefault.jpg" }, //ALTERAR
    { name: "Face pulls", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Face-Pull.gif" },
    { name: "Dumbbell curls", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Curl.gif" },
    { name: "EZ bar curls", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Z-Bar-Preacher-Curl.gif" }
  ],
  "Chest + Triceps": [
    { name: "Incline dumbbell chest press", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Incline-Dumbbell-Press.gif" },
    { name: "Dumbbell chest press flat", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Press.gif" },
    { name: "Pec deck fly", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Fly.gif" },
    { name: "Overhead triceps extension", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/06/Seated-Dumbbell-Triceps-Extension.gif" },
    { name: "Cable triceps pushdown", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Pushdown.gif" }
  ],
  "Core + Shoulders": [
    { name: "Dumbbell overhead-press", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Shoulder-Press.gif" },
    { name: "Dumbbell lateral raise", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Lateral-Raise.gif" },
    { name: "Shoulder shrugs", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/04/Dumbbell-Shrug.gif" },
    { name: "Pallof press", sets: "2x30s", gif: "https://fitnessprogramer.com/wp-content/uploads/2022/02/Cable-Half-Kneeling-Pallof-Press.gif" },
    { name: "Leg raises", sets: "2x30s", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/08/Hanging-Leg-Raises.gif" },
    { name: "Weighted decline bench sit-up", sets: "2x15", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/05/Decline-Sit-up.gif" }
  ],
  "Push Day": [
    { name: "Dips em barra paralela", sets: "3x8-12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Triceps-Dips.gif" },
    { name: "Barbell bench press", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Bench-Press.gif" },
    { name: "Dumbbell shoulder press", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Shoulder-Press.gif" },
    { name: "Incline dumbbell fly", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Incline-dumbbell-Fly.gif" },
    { name: "Overhead cable triceps", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/04/Cable-Rope-Overhead-Triceps-Extension.gif" },
    { name: "Lateral raise em cabo", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Cable-Lateral-Raise.gif" }
  ],
  "Pull Day": [
    { name: "Pull-ups", sets: "3x8-12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Pull-up.gif" },
    { name: "Barbell bent-over row", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Bent-Over-Row.gif" },
    { name: "Dumbbell row", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Row.gif" },
    { name: "Reverse pec deck fly", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Reverse-Fly.gif" },
    { name: "Incline dumbbell curl", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Seated-Incline-Dumbbell-Curl.gif" },
    { name: "Dumbbell hammer curl", sets: "3x12", gif: "https://fitnessprogramer.com/wp-content/uploads/2021/02/Hammer-Curl.gif" }
  ]
};

export default function WorkoutView(workoutData) {
  const container = document.createElement('div');
  const exercises = workoutPlans[workoutData.name] || [];

  // Gerar o HTML da lista de exercícios
  const exerciseListHTML = exercises.map(ex => `
        <li class="exercise-item" data-name="${ex.name}">
            <span class="exercise-name">${ex.name}</span>
            <span class="exercise-sets">${ex.sets}</span>
        </li>
    `).join('');

  container.innerHTML = `
        <div class="active-workout-header">
            <button class="btn-back" id="back-btn">← Cancel</button>
            <h2>${workoutData.name}</h2>
            <div></div> </div>

        <div class="timer-container">
            <div class="text-muted">Rest Timer</div>
            <div class="timer-display" id="time-display">01:00</div>
            <div style="display: flex; gap: 10px;">
                <button class="btn" id="start-timer-btn" style="flex: 2; margin-bottom: 0;">Start (60s)</button>
                <button class="btn btn-secondary" id="reset-timer-btn" style="flex: 1; margin-bottom: 0;">Reset</button>
            </div>
        </div>

        <div>
            <h3 style="margin-bottom: 15px;">Exercises</h3>
            <ul class="exercise-list">
                ${exerciseListHTML}
            </ul>
        </div>

        <button class="btn btn-secondary" style="margin-top: 20px; margin-bottom: 40px;" id="finish-btn">Complete Workout</button>

        <div class="modal-overlay" id="exercise-modal">
            <div class="modal-content">
                <button class="close-modal" id="close-modal-btn">&times;</button>
                <h3 id="modal-title" style="margin-bottom: 15px;">Exercise Name</h3>
                <div class="modal-image-container" id="modal-image-box">
                    </div>
            </div>
        </div>
    `;

  // Lógica dos Botões Base
  container.querySelector('#back-btn').addEventListener('click', () => navigateTo('home'));
  container.querySelector('#finish-btn').addEventListener('click', () => {
    alert("Workout Complete! Great job.");
    navigateTo('home');
  });

  // Iniciar o Temporizador
  setupTimer(container);

  // Lógica do Modal e das Imagens (Sem API, 100% Direto)
  const modal = container.querySelector('#exercise-modal');
  const closeModalBtn = container.querySelector('#close-modal-btn');
  const modalTitle = container.querySelector('#modal-title');
  const modalImageBox = container.querySelector('#modal-image-box');

  // Fechar modal
  closeModalBtn.addEventListener('click', () => {
    modal.classList.remove('active');
  });

  // Abrir modal e mostrar GIF instantaneamente
  const exerciseItems = container.querySelectorAll('.exercise-item');
  exerciseItems.forEach(item => {
    item.addEventListener('click', () => {
      const exName = item.getAttribute('data-name');

      // Procurar o exercício na lista para ir buscar o link do GIF
      const currentExercise = exercises.find(ex => ex.name === exName);

      // Atualizar título
      modalTitle.textContent = exName;

      // Injetar o HTML da imagem imediatamente usando o link
      if (currentExercise && currentExercise.gif) {
        modalImageBox.innerHTML = `<img src="${currentExercise.gif}" alt="${exName} demonstration" style="max-width: 100%; border-radius: 8px;">`;
      } else {
        modalImageBox.innerHTML = `<p class="text-muted">Imagem não disponível.</p>`;
      }

      // Mostrar a janela
      modal.classList.add('active');
    });
  });

  return container;
}
