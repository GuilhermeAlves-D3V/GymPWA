import { navigateTo } from '../app.js';
import { findWorkout } from '../services/DataStore.js';
import {
  completeWorkout,
  getLastExerciseWeights,
  getTotalSets,
  getWorkoutHistory,
  getWorkoutProgress,
  getWorkoutStats,
  removeLastExerciseSet,
  resetWorkout,
  saveExerciseSet
} from '../services/ProgressStore.js';

function formatDate(value) {
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    year: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

function formatWeights(weights, totalSets = weights.length) {
  const padded = [...weights];

  while (padded.length < totalSets) {
    padded.push(0);
  }

  return padded.slice(0, totalSets).join('-');
}

function renderSetDots(totalSets, completedSets) {
  return Array.from({ length: totalSets }, (_, index) => {
    const isDone = index < completedSets ? ' is-done' : '';
    return `<span class="set-dot${isDone}"></span>`;
  }).join('');
}

async function updateWorkoutSummary(container, workout) {
  const stats = await getWorkoutStats(workout);
  const summary = container.querySelector('#workout-summary');
  const progressFill = container.querySelector('#workout-progress-fill');

  summary.textContent = `${stats.done}/${stats.total} séries concluídas`;
  progressFill.style.width = `${stats.percent}%`;
}

function openWeightPrompt(container, exercise, setNumber) {
  return new Promise((resolve) => {
    const modal = container.querySelector('#weight-modal');
    const title = container.querySelector('#weight-modal-title');
    const input = container.querySelector('#weight-input');
    const cancelBtn = container.querySelector('#cancel-weight-btn');
    const saveBtn = container.querySelector('#save-weight-btn');

    title.textContent = `${exercise.nome} - série ${setNumber}`;
    input.value = '0';
    modal.classList.add('active');
    input.focus();
    input.select();

    const cleanup = () => {
      modal.classList.remove('active');
      cancelBtn.removeEventListener('click', onCancel);
      saveBtn.removeEventListener('click', onSave);
      input.removeEventListener('keydown', onKeydown);
    };

    const onCancel = () => {
      cleanup();
      resolve(null);
    };

    const onSave = () => {
      const value = Number(String(input.value).replace(',', '.'));
      cleanup();
      resolve(Number.isFinite(value) ? value : 0);
    };

    const onKeydown = (event) => {
      if (event.key === 'Enter') onSave();
      if (event.key === 'Escape') onCancel();
    };

    cancelBtn.addEventListener('click', onCancel);
    saveBtn.addEventListener('click', onSave);
    input.addEventListener('keydown', onKeydown);
  });
}

async function renderWorkoutHistoryTable(container, workout) {
  const target = container.querySelector('#workout-history-table');
  const history = await getWorkoutHistory(workout.id, 3);

  if (!history.length) {
    target.innerHTML = '<p class="settings-help">Ainda não há histórico concluído para este treino.</p>';
    return;
  }

  target.innerHTML = `
    <table class="history-table">
      <thead>
        <tr>
          <th>Exercício</th>
          ${history.map((entry) => `<th>${formatDate(entry.completedAt)}</th>`).join('')}
        </tr>
      </thead>
      <tbody>
        ${workout.exercicios.map((exercise) => {
          const totalSets = getTotalSets(exercise.series);
          return `
            <tr>
              <td>${exercise.nome}</td>
              ${history.map((entry) => {
                const weights = entry.exercises?.[exercise.id]?.pesos || [];
                return `<td>${formatWeights(weights, totalSets)}</td>`;
              }).join('')}
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
  `;
}

async function renderExerciseItem(container, workout, exercise, modalElements) {
  const progress = await getWorkoutProgress(workout.id);
  const totalSets = getTotalSets(exercise.series);
  const currentWeights = progress.setsByExercise[exercise.id]?.map((set) => set.weight) || [];
  const completedSets = Math.min(currentWeights.length, totalSets);
  const previousWeights = await getLastExerciseWeights(exercise.id, totalSets);

  const item = document.createElement('li');
  item.className = `exercise-item${completedSets >= totalSets ? ' is-complete' : ''}`;
  item.dataset.exerciseId = exercise.id;

  item.innerHTML = `
    <div class="exercise-main">
      <span class="exercise-name">${exercise.nome}</span>
      <span class="exercise-sets">${exercise.series}</span>
      <span class="previous-weights">Anterior: ${formatWeights(previousWeights, totalSets)} kg</span>
      <span class="current-weights">Hoje: ${formatWeights(currentWeights, totalSets)} kg</span>
      <div class="set-progress" aria-label="${completedSets} de ${totalSets} séries concluídas">
        ${renderSetDots(totalSets, completedSets)}
      </div>
    </div>
    <div class="exercise-actions">
      <button class="icon-btn show-gif-btn" type="button" aria-label="Ver demonstração">Ver</button>
      <div class="set-action-row">
        <button class="set-btn" type="button" ${completedSets >= totalSets ? 'disabled' : ''}>+ Série</button>
        ${
          completedSets > 0
            ? '<button class="remove-set-btn" type="button" aria-label="Remover último peso">−</button>'
            : ''
        }
      </div>
    </div>
  `;

  const setBtn = item.querySelector('.set-btn');
  const removeSetBtn = item.querySelector('.remove-set-btn');
  const gifBtn = item.querySelector('.show-gif-btn');

  setBtn.addEventListener('click', async () => {
    const latestProgress = await getWorkoutProgress(workout.id);
    const nextSetNumber = (latestProgress.setsByExercise[exercise.id]?.length || 0) + 1;
    const weight = await openWeightPrompt(container, exercise, nextSetNumber);

    if (weight === null) return;

    await saveExerciseSet(workout.id, exercise.id, weight);
    item.replaceWith(await renderExerciseItem(container, workout, exercise, modalElements));
    await updateWorkoutSummary(container, workout);
  });

  removeSetBtn?.addEventListener('click', async () => {
    await removeLastExerciseSet(workout.id, exercise.id);
    item.replaceWith(await renderExerciseItem(container, workout, exercise, modalElements));
    await updateWorkoutSummary(container, workout);
  });

  gifBtn.addEventListener('click', () => {
    modalElements.title.textContent = exercise.nome;

    if (exercise.gif) {
      modalElements.imageBox.innerHTML = `
        <img src="${exercise.gif}" alt="Demonstração de ${exercise.nome}">
      `;
    } else {
      modalElements.imageBox.innerHTML = '<p class="settings-help">GIF ainda não definido para este exercício.</p>';
    }

    modalElements.modal.classList.add('active');
  });

  return item;
}

export default async function WorkoutView(workoutData, data) {
  const container = document.createElement('div');
  const workout = findWorkout(data, workoutData?.id);

  if (!workout) {
    container.innerHTML = `
      <div class="active-workout-header">
        <button class="btn-back" id="back-btn">← Voltar</button>
        <h2>Treino não encontrado</h2>
        <div></div>
      </div>
      <p class="text-muted">Confirma o id do treino em data/treinos.json.</p>
    `;
    container.querySelector('#back-btn').addEventListener('click', () => navigateTo('home'));
    return container;
  }

  const stats = await getWorkoutStats(workout);

  container.innerHTML = `
    <div class="active-workout-header">
      <button class="btn-back" id="back-btn">← Voltar</button>
      <h2>${workout.nome}</h2>
      <div></div>
    </div>

    <div class="workout-summary-card">
      <div>
        <span class="text-muted">Progresso</span>
        <strong id="workout-summary">${stats.done}/${stats.total} séries concluídas</strong>
      </div>
      <div class="progress-bar large">
        <span id="workout-progress-fill" style="width: ${stats.percent}%"></span>
      </div>
    </div>

    <div>
      <h3 class="section-title small">Exercícios</h3>
      <ul class="exercise-list" id="exercise-list"></ul>
    </div>

    <div class="workout-footer-actions">
      <button class="btn" id="finish-btn" type="button">Concluir treino</button>
      <button class="btn btn-secondary" id="reset-workout-btn" type="button">Limpar progresso de hoje</button>
    </div>

    <section class="history-section">
      <h3 class="section-title small">Últimos 3 treinos deste plano</h3>
      <div id="workout-history-table"></div>
    </section>

    <div class="modal-overlay" id="exercise-modal">
      <div class="modal-content">
        <button class="close-modal" id="close-modal-btn" type="button" aria-label="Fechar">&times;</button>
        <h3 id="modal-title">Exercício</h3>
        <div class="modal-image-container" id="modal-image-box"></div>
      </div>
    </div>

    <div class="modal-overlay" id="weight-modal">
      <div class="modal-content weight-modal-content">
        <h3 id="weight-modal-title">Peso da série</h3>
        <label class="weight-label" for="weight-input">Quilos usados</label>
        <input id="weight-input" class="weight-input" type="number" min="0" step="0.5" inputmode="decimal">
        <div class="modal-actions">
          <button class="btn btn-secondary" id="cancel-weight-btn" type="button">Cancelar</button>
          <button class="btn" id="save-weight-btn" type="button">Guardar série</button>
        </div>
      </div>
    </div>

  `;

  container.querySelector('#back-btn').addEventListener('click', () => navigateTo('home'));

  const modalElements = {
    modal: container.querySelector('#exercise-modal'),
    title: container.querySelector('#modal-title'),
    imageBox: container.querySelector('#modal-image-box')
  };

  container.querySelector('#close-modal-btn').addEventListener('click', () => {
    modalElements.modal.classList.remove('active');
  });

  modalElements.modal.addEventListener('click', (event) => {
    if (event.target === modalElements.modal) {
      modalElements.modal.classList.remove('active');
    }
  });

  const exerciseList = container.querySelector('#exercise-list');
  for (const exercise of workout.exercicios) {
    exerciseList.appendChild(await renderExerciseItem(container, workout, exercise, modalElements));
  }

  await renderWorkoutHistoryTable(container, workout);

  container.querySelector('#finish-btn').addEventListener('click', async () => {
    await completeWorkout(workout);
    navigateTo('home');
  });

  container.querySelector('#reset-workout-btn').addEventListener('click', async () => {
    await resetWorkout(workout.id);
    navigateTo('workout', { id: workout.id });
  });

  return container;
}
