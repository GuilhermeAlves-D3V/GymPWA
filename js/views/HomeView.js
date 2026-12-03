import { navigateTo } from '../app.js';
import { getHistory, getWorkoutStats } from '../services/ProgressStore.js';

function createProgressBar(stats) {
  const progress = document.createElement('div');
  progress.className = 'progress-bar';
  progress.innerHTML = `<span style="width: ${stats.percent}%"></span>`;
  return progress;
}

function formatDate(value) {
  if (!value) return '';
  return new Intl.DateTimeFormat('pt-PT', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  }).format(new Date(value));
}

export default async function HomeView(data) {
  const container = document.createElement('div');
  const history = await getHistory(3);

  const title = document.createElement('h2');
  title.textContent = 'Escolher treino';
  title.className = 'section-title';
  container.appendChild(title);

  const grid = document.createElement('div');
  grid.className = 'workout-grid';

  for (const treino of data.treinos) {
    const stats = await getWorkoutStats(treino);
    const card = document.createElement('button');
    card.className = 'workout-card';
    card.type = 'button';

    if (treino.imagem) {
      const zoneBox = document.createElement('div');
      zoneBox.className = 'workout-card-zone';
      const img = document.createElement('img');
      img.src = treino.imagem;
      img.alt = `Zonas musculares: ${treino.nome}`;
      zoneBox.appendChild(img);
      card.appendChild(zoneBox);
    }

    const body = document.createElement('div');
    body.className = 'workout-card-body';

    const name = document.createElement('span');
    name.className = 'workout-card-name';
    name.textContent = treino.nome;
    body.appendChild(name);

    if (treino.zonas) {
      const zones = document.createElement('span');
      zones.className = 'workout-card-zones';
      zones.textContent = treino.zonas;
      body.appendChild(zones);
    }

    const meta = document.createElement('span');
    meta.className = 'workout-card-meta';
    meta.textContent = `${treino.exercicios.length} exercícios · ${stats.done}/${stats.total} séries`;
    body.appendChild(meta);

    body.appendChild(createProgressBar(stats));
    card.appendChild(body);

    card.addEventListener('click', () => {
      navigateTo('workout', { id: treino.id });
    });
    grid.appendChild(card);
  }

  container.appendChild(grid);

  const recentSection = document.createElement('section');
  recentSection.className = 'home-summary-section';
  recentSection.innerHTML = `
    <h3 class="schedule-title">Histórico recente</h3>
    <div class="recent-list">
      ${
        history.length
          ? history.map((entry) => `
              <div class="recent-item">
                <strong>${entry.nome}</strong>
                <span>${formatDate(entry.completedAt)}</span>
              </div>
            `).join('')
          : '<p class="settings-help">Ainda não há treinos concluídos.</p>'
      }
    </div>
  `;

  container.appendChild(recentSection);

  return container;
}
