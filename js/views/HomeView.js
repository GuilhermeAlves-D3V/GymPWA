import { navigateTo } from '../app.js';

export default function HomeView() {
  const container = document.createElement('div');

  // ÍCONE DE DEFINIÇÕES
  const gearBtn = document.createElement('button');
  gearBtn.innerHTML = '⚙️';
  gearBtn.className = 'home-settings-btn';
  gearBtn.addEventListener('click', () => navigateTo('settings'));
  container.appendChild(gearBtn);
  // --- PARTE 1: GRELHA DE TREINOS ---
  const splits = [
    "Back + Biceps",
    "Chest + Triceps",
    "Core + Shoulders",
    "Push Day",
    "Pull Day"
  ];

  const title = document.createElement('h2');
  title.textContent = "Select Workout";
  title.style.marginBottom = "20px";
  container.appendChild(title);

  const grid = document.createElement('div');
  grid.className = 'workout-grid';

  splits.forEach(split => {
    const card = document.createElement('div');
    card.className = 'workout-card';
    card.textContent = split;
    card.addEventListener('click', () => {
      navigateTo('workout', { name: split });
    });
    grid.appendChild(card);
  });

  container.appendChild(grid);

  // --- PARTE 2: PLANEAMENTO SEMANAL ---
  const scheduleData = [
    { day: "Segunda", workout: "" },
    { day: "Terça", workout: "Push" },
    { day: "Quarta", workout: "Pull" },
    { day: "Quinta", workout: "" },
    { day: "Sexta", workout: "Back + Biceps" },
    { day: "Sábado", workout: "Chest + Triceps" },
    { day: "Domingo", workout: "Core + Shoulders" }
  ];

  const scheduleSection = document.createElement('div');
  scheduleSection.className = 'schedule-section';

  const scheduleTitle = document.createElement('h3');
  scheduleTitle.className = 'schedule-title';
  scheduleTitle.textContent = "Weekly Plan";
  scheduleSection.appendChild(scheduleTitle);

  const scheduleContainer = document.createElement('div');
  scheduleContainer.className = 'schedule-container';

  scheduleData.forEach(item => {
    const dayWrapper = document.createElement('div');
    dayWrapper.className = 'schedule-day';

    const dayBox = document.createElement('div');
    dayBox.className = 'day-box';
    dayBox.textContent = item.day;

    const dayLabel = document.createElement('div');
    dayLabel.className = 'day-label';
    // Se estiver vazio, escreve "Rest", senão mete o treino
    dayLabel.textContent = item.workout === "" ? "Rest" : item.workout;
    if(item.workout === "") dayLabel.style.color = "var(--text-muted)"; // Fica cinzento se for dia de descanso

    // Bónus: se clicares no dia, ele abre esse treino (se não for dia de descanso)
    if(item.workout !== "") {
      dayWrapper.style.cursor = "pointer";
      dayWrapper.addEventListener('click', () => {
        // Mapeia o nome curto para o nome completo da grelha se necessário, ou passa direto
        let workoutName = item.workout;
        if(workoutName === "Push") workoutName = "Push Day";
        if(workoutName === "Pull") workoutName = "Pull Day";
        navigateTo('workout', { name: workoutName });
      });
    }

    dayWrapper.appendChild(dayBox);
    dayWrapper.appendChild(dayLabel);
    scheduleContainer.appendChild(dayWrapper);
  });

  scheduleSection.appendChild(scheduleContainer);
  container.appendChild(scheduleSection);

  return container;
}
