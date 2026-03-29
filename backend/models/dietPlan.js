const mongoose = require("mongoose");

const dietPlanSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
    required: true
  },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    required: true
  },
  disease: {
    type: String,
    required: true
  },
  recommendedFoods: {
    type: String,
    default: ""
  },
  preparation: {
    type: String,
    default: ""
  },
  ayurvedicHerbs: {
    type: String,
    default: ""
  },
  formulation: {
    type: String,
    default: ""
  },
  doshas: {
    type: String,
    default: ""
  },
  lifestyle: {
    type: String,
    default: ""
  },
  yoga: {
    type: String,
    default: ""
  }
}, { timestamps: true });

module.exports = mongoose.model("DietPlan", dietPlanSchema);
