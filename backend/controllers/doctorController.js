const Doctor = require("../models/doctor");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

// Register Doctor
exports.registerDoctor = async (req, res) => {
  try {
    const { name, email, password, phone, hospital, hospitalAddress, district, specialties, specialization, experience, fees } = req.body;

    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ message: "Doctor with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const doctor = new Doctor({
      name,
      email,
      password: hashedPassword,
      phone,
      hospital,
      hospitalAddress,
      district,
      specialties,
      specialization,
      experience,
      fees
    });

    await doctor.save();

    const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET || "secretkey", { expiresIn: "1d" });

    res.json({
      message: "Doctor registered successfully",
      token,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        hospital: doctor.hospital,
        hospitalAddress: doctor.hospitalAddress,
        district: doctor.district,
        specialties: doctor.specialties
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Login Doctor
exports.loginDoctor = async (req, res) => {
  try {
    const { email, password } = req.body;

    const doctor = await Doctor.findOne({ email });
    if (!doctor) {
      return res.status(400).json({ message: "Doctor not found" });
    }

    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Invalid password" });
    }

    const token = jwt.sign({ id: doctor._id }, process.env.JWT_SECRET || "secretkey", { expiresIn: "1d" });

    res.json({
      message: "Login successful",
      token,
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email,
        phone: doctor.phone,
        hospital: doctor.hospital,
        hospitalAddress: doctor.hospitalAddress,
        district: doctor.district,
        specialties: doctor.specialties
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get Doctor Profile
exports.getDoctorProfile = async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.user.id).select("-password");
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    res.json(doctor);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Add Doctor (admin-style, no auth)
exports.addDoctor = async (req, res) => {
  try {
    const hashedPassword = await bcrypt.hash(req.body.password || "default123", 10);
    const doctor = new Doctor({ ...req.body, password: hashedPassword });
    await doctor.save();

    res.json({
      message: "Doctor added successfully",
      doctor: {
        id: doctor._id,
        name: doctor.name,
        email: doctor.email
      }
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

// Get All Doctors
exports.getDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().select("-password");
    res.json(doctors);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};