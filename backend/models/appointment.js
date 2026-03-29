const mongoose = require("mongoose");

const appointmentSchema = new mongoose.Schema({
  patient: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Patient",
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
  },
  patientId: {
    type: String,
    default: ""
  },
  doctorId: {
    type: String,
    default: ""
  },
  patientName: {
    type: String,
    default: ""
  },
  doctorName: {
    type: String,
    default: ""
  },
  date: {
    type: String,
    required: true
  },
  time: {
    type: String,
    required: true
  },
  notes: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["scheduled", "completed", "cancelled", "Booked"],
    default: "scheduled"
  }
}, { timestamps: true });

module.exports = mongoose.model("Appointment", appointmentSchema);