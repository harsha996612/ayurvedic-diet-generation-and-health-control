const mongoose = require("mongoose");

const doctorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    unique: true
  },
  password: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    default: ""
  },
  specialization: {
    type: String,
    default: ""
  },
  experience: {
    type: Number,
    default: 0
  },
  hospital: {
    type: String,
    default: ""
  },
  hospitalAddress: {
    type: String,
    default: ""
  },
  district: {
    type: String,
    default: ""
  },
  specialties: {
    type: String,
    default: ""
  },
  fees: {
    type: Number,
    default: 0
  }
}, { timestamps: true });

module.exports = mongoose.model("Doctor", doctorSchema);