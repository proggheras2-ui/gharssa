// كل أرقام التحفيز في مكان واحد ليسهل تعديلها
export const CONFIG = {
  storeKey: 'ghars-journey-v1',
  version: 1,
  lessonSize: 12,
  testSize: 15,
  testPass: 0.8,
  practiceSize: 10,
  newShare: 0.7,            // نسبة تمارين الحروف الجديدة في الدرس
  drops: { lesson: 10, accurate: 5, accurateAt: 0.9, practice: 5, test: 20, firstOfDay: 5 },
  dailyGoals: { 5: 10, 10: 20, 15: 30, 20: 50 },
  leavesMax: 5,
  chestFruits: 10,
  comboGros: [5, 10],
  // مراحل غروس السبع بالقطرات (أسماؤها من assets/gros.js)
  stages: [0, 100, 250, 450, 700, 1000, 1500],
  mastery: { right: 10, rightListen: 20, wrong: 15 },
  optionsEarly: 3,
  optionsLater: 4,
  vibrate: { ok: 30, no: [40, 60, 40] }
};
