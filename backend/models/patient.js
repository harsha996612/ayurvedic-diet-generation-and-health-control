const mongoose = require("mongoose");

const patientSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, default: "" },
  age: { type: Number, default: 0 },
  gender: { type: String, default: "" },
  bloodGroup: { type: String, default: "" },
  address: { type: String, default: "" },
  disease: { type: String, default: "" },
  symptoms: { type: String, default: "" },
  medicalHistory: { type: String, default: "" },
  hospitalName: { type: String, default: "" },
  doctorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    default: null
  },
  healthDetails: {
    currentMedications: { type: String, default: "" },
    allergies: { type: String, default: "" },
    sleepPatterns: { type: String, default: "" },
    stressLevels: { type: String, default: "" },
    physicalActivity: { type: String, default: "" },
    dietaryHabits: { type: String, default: "" },
    familyHistory: { type: String, default: "" }
  }
}, { timestamps: true });

module.exports = mongoose.model("Patient", patientSchema);