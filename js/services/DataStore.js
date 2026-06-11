const DATA_URL = './data/treinos.json';

let cachedData = null;

export async function loadTrainingData() {
  if (cachedData) return cachedData;

  const response = await fetch(DATA_URL);
  if (!response.ok) {
    throw new Error(`Não foi possível carregar ${DATA_URL}`);
  }

  cachedData = await response.json();
  return cachedData;
}

export function findWorkout(data, workoutId) {
  return data.treinos.find((treino) => treino.id === workoutId);
}
