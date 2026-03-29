const Appointment = require("../models/appointment");
const Notification = require("../models/notification");

// Book Appointment
exports.bookAppointment = async (req, res) => {
  try {
    const { patientId, doctorId, patientName, doctorName, date, time, notes, status } = req.body;

    const appointment = new Appointment({
      patient: req.user.id,
      doctor: doctorId || req.body.doctor,
      patientId: patientId || req.user.id,
      doctorId: doctorId || req.body.doctor,
      patientName: patientName || "",
      doctorName: doctorName || "",
      date,
      time,
      notes: notes || "",
      status: status || "scheduled",
    });

    await appointment.save();

    // Notify patient about the appointment
    if (patientId && patientId !== req.user.id) {
      await Notification.create({
        userId: patientId,
        userType: "patient",
        message: `Appointment scheduled with Dr. ${doctorName || 'your doctor'} on ${date} at ${time}`,
        type: "appointment_scheduled",
      });
    }

    res.json({
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Get My Appointments (works for both doctors and patients)
exports.getMyAppointments = async (req, res) => {
  try {
    // Check if user is doctor or patient by looking at both fields
    const appointments = await Appointment.find({
      $or: [
        { patient: req.user.id },
        { doctor: req.user.id },
        { patientId: req.user.id },
        { doctorId: req.user.id },
      ]
    })
      .populate("patient", "name email disease")
      .populate("doctor", "name email hospital")
      .sort({ createdAt: -1 });

    res.json(appointments);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};

// Update Appointment Status
exports.updateAppointmentStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const appointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!appointment) {
      return res.status(404).json({ message: "Appointment not found" });
    }

    res.json({ message: "Appointment status updated", appointment });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Server error" });
  }
};