const mongoose = require("mongoose");

const reportSchema = new mongoose.Schema({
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
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    default: ""
  },
  filePath: {
    type: String,
    default: ""
  },
  fileName: {
    type: String,
    default: ""
  },
  fileType: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["pending", "uploaded", "reviewed"],
    default: "pending"
  }
}, { timestamps: true });

module.exports = mongoose.model("Report", reportSchema);
