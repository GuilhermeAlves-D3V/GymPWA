const DB_NAME = 'GymAppDB';
const DB_VERSION = 1;

let dbPromise = null;

function openDatabase() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;

      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }

      if (!db.objectStoreNames.contains('activeWorkouts')) {
        db.createObjectStore('activeWorkouts', { keyPath: 'workoutId' });
      }

      if (!db.objectStoreNames.contains('history')) {
        const historyStore = db.createObjectStore('history', {
          keyPath: 'id',
          autoIncrement: true
        });
        historyStore.createIndex('workoutId', 'workoutId', { unique: false });
        historyStore.createIndex('completedAt', 'completedAt', { unique: false });
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });

  return dbPromise;
}

async function runStore(storeName, mode, callback) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction(storeName, mode);
    const store = transaction.objectStore(storeName);
    const result = callback(store);

    transaction.oncomplete = () => resolve(result);
    transaction.onerror = () => reject(transaction.error);
    transaction.onabort = () => reject(transaction.error);
  });
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function emptyWorkoutProgress(workoutId) {
  return {
    workoutId,
    setsByExercise: {},
    updatedAt: null
  };
}

export function getTotalSets(seriesText) {
  const match = String(seriesText).match(/^(\d+)/);
  return match ? Number(match[1]) : 1;
}

export async function getSetting(key, fallback = null) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction('settings', 'readonly');
    const request = transaction.objectStore('settings').get(key);

    request.onsuccess = () => {
      if (request.result) {
        resolve(request.result.value);
      } else {
        resolve(fallback);
      }
    };
    request.onerror = () => reject(request.error);
  });
}

export async function setSetting(key, value) {
  await runStore('settings', 'readwrite', (store) => {
    store.put({ key, value });
  });
}

export async function getWorkoutProgress(workoutId) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction('activeWorkouts', 'readonly');
    const request = transaction.objectStore('activeWorkouts').get(workoutId);

    request.onsuccess = () => resolve(request.result || emptyWorkoutProgress(workoutId));
    request.onerror = () => reject(request.error);
  });
}

export async function saveExerciseSet(workoutId, exerciseId, weight) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction('activeWorkouts', 'readwrite');
    const store = transaction.objectStore('activeWorkouts');
    const getRequest = store.get(workoutId);

    getRequest.onsuccess = () => {
      const progress = getRequest.result || emptyWorkoutProgress(workoutId);
      const currentSets = progress.setsByExercise[exerciseId] || [];

      currentSets.push({
        weight: Number.isFinite(weight) ? weight : 0,
        recordedAt: new Date().toISOString()
      });

      progress.setsByExercise[exerciseId] = currentSets;
      progress.updatedAt = new Date().toISOString();
      store.put(progress);
    };

    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error);
  });
}

export async function removeLastExerciseSet(workoutId, exerciseId) {
  const progress = await getWorkoutProgress(workoutId);
  const currentSets = progress.setsByExercise[exerciseId] || [];

  if (!currentSets.length) return;

  currentSets.pop();
  progress.setsByExercise[exerciseId] = currentSets;
  progress.updatedAt = new Date().toISOString();

  await runStore('activeWorkouts', 'readwrite', (store) => {
    store.put(progress);
  });
}

export async function resetWorkout(workoutId) {
  await runStore('activeWorkouts', 'readwrite', (store) => {
    store.delete(workoutId);
  });
}

export async function getWorkoutStats(workout) {
  const progress = await getWorkoutProgress(workout.id);
  const total = workout.exercicios.reduce((sum, exercicio) => sum + getTotalSets(exercicio.series), 0);
  const done = workout.exercicios.reduce((sum, exercicio) => {
    const totalSets = getTotalSets(exercicio.series);
    const completedSets = progress.setsByExercise[exercicio.id]?.length || 0;
    return sum + Math.min(completedSets, totalSets);
  }, 0);

  return {
    done,
    total,
    percent: total === 0 ? 0 : Math.round((done / total) * 100),
    complete: total > 0 && done >= total
  };
}

export async function completeWorkout(workout) {
  const progress = await getWorkoutProgress(workout.id);
  const completedAt = new Date().toISOString();

  const exercises = workout.exercicios.reduce((acc, exercicio) => {
    acc[exercicio.id] = {
      nome: exercicio.nome,
      series: exercicio.series,
      pesos: (progress.setsByExercise[exercicio.id] || []).map((set) => set.weight)
    };
    return acc;
  }, {});

  await runStore('history', 'readwrite', (store) => {
    store.add({
      workoutId: workout.id,
      nome: workout.nome,
      completedAt,
      exercises
    });
  });

  await resetWorkout(workout.id);
}

export async function getHistory(limit = 50) {
  const db = await openDatabase();

  return new Promise((resolve, reject) => {
    const transaction = db.transaction('history', 'readonly');
    const store = transaction.objectStore('history');
    const request = store.getAll();

    request.onsuccess = () => {
      resolve(
        request.result
          .sort((a, b) => new Date(b.completedAt) - new Date(a.completedAt))
          .slice(0, limit)
      );
    };
    request.onerror = () => reject(request.error);
  });
}

export async function getWorkoutHistory(workoutId, limit = 3) {
  const allHistory = await getHistory(200);
  return allHistory
    .filter((entry) => entry.workoutId === workoutId)
    .slice(0, limit);
}

export async function getExerciseHistory(exerciseId, limit = 3) {
  const allHistory = await getHistory(200);
  return allHistory
    .filter((entry) => entry.exercises?.[exerciseId])
    .slice(0, limit);
}

export async function getLastExerciseWeights(exerciseId, totalSets) {
  const history = await getExerciseHistory(exerciseId, 1);
  const weights = history[0]?.exercises?.[exerciseId]?.pesos || [];
  const padded = [...weights];

  while (padded.length < totalSets) {
    padded.push(0);
  }

  return padded.slice(0, totalSets);
}

export async function resetAllProgress() {
  const db = await openDatabase();
  const storeNames = ['activeWorkouts', 'history'];

  await Promise.all(
    storeNames.map((storeName) => (
      new Promise((resolve, reject) => {
        const transaction = db.transaction(storeName, 'readwrite');
        transaction.objectStore(storeName).clear();
        transaction.oncomplete = () => resolve();
        transaction.onerror = () => reject(transaction.error);
      })
    ))
  );
}
