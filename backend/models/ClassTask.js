const mongoose = require('mongoose');
const { examSteps } = require('../learning/writingTask.mjs');

// Une seule consigne active par groupe. Les résultats restent attachés à
// l’élève et au chapitre quand la consigne est remplacée ou retirée.
const steps = ['course', 'figure', 'critique', 'guide', 'reading', 'cards', 'quiz', 'retry'];
const schema = new mongoose.Schema({
  group: { type: String, required: true, unique: true, maxlength: 40 },
  lesson: { type: String, required: true },
  // Numéros tels qu’ils figurent dans les cours. Absents pour le chapitre entier.
  part: { type: Number, min: 1 },
  activity: { type: Number, min: 1 },
  steps: [{ type: String, enum: [...steps, ...examSteps] }],
  due: { type: String, default: '' },
  version: { type: String, required: true, unique: true },
}, { timestamps: true });

schema.statics.stepOrder = steps;
module.exports = mongoose.model('ClassTask', schema);
