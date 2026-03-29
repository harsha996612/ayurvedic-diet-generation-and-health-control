const Report = require("../models/report");
const Notification = require("../models/notification");
const path = require("path");

// Upload Report (patient uploads)
exports.uploadReport = async (req, res) => {
  try {
    const { title, description, doctorId } = req.body;

    const report = new Report({
      patientId: req.user.id,
      doctorId: doctorId,
      title,
      description,
      filePath: req.file ? req.file.path : "",
      fileName: req.file ? req.file.originalname : "",
      fileType: req.file ? req.file.mimetype : "",
      status: "uploaded"
    });

    await report.save();

    // Notify doctor
    if (doctorId) {
      await Notification.create({
        userId: doctorId,
        userType: "doctor",
        message: `A new report "${title}" has been uploaded`,
        type: "report_uploaded"
      });
    }

    res.json({ message: "Report uploaded successfully", report });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Reports by Patient
exports.getReportsByPatient = async (req, res) => {
  try {
    const reports = await Report.find({ patientId: req.params.patientId })
      .populate("doctorId", "name email hospital")
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get Reports by Doctor
exports.getReportsByDoctor = async (req, res) => {
  try {
    const reports = await Report.find({ doctorId: req.user.id })
      .populate("patientId", "name email disease")
      .sort({ createdAt: -1 });
    res.json(reports);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update Report Status (doctor marks as reviewed)
exports.updateReportStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const report = await Report.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    res.json({ message: "Report status updated", report });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Download Report
exports.downloadReport = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id);

    if (!report) {
      return res.status(404).json({ message: "Report not found" });
    }

    if (!report.filePath) {
      return res.status(404).json({ message: "No file attached to this report" });
    }

    res.download(path.resolve(report.filePath), report.fileName);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};
