import User from "../../Databases/models/User.js";
import Appointment from "../../Databases/models/Appointment.js";
import Specialty from "../../Databases/models/Specialty.js";

// View All Users
export const getAllUsers = async (req, res) => {
  const users = await User.find().select("-password");
  res.json(users);
};

// Block / Unblock
export const blockUnblockUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  user.isBlocked = !user.isBlocked;
  await user.save();

  res.json({ message: "User status updated successfully" });
};

// Approve Doctor
export const approveDoctor = async (req, res) => {
  const doctor = await User.findById(req.params.id);
  if (!doctor || doctor.role !== "DOCTOR")
    return res.status(404).json({ message: "Doctor not found" });

  doctor.isApproved = true;
  await doctor.save();

  res.json({ message: "Doctor approved successfully" });
};

// Specialties CRUD
export const createSpecialty = async (req, res) => {
  const specialty = await Specialty.create(req.body);
  res.status(201).json(specialty);
};

export const getSpecialties = async (req, res) => {
  const specialties = await Specialty.find();
  res.json(specialties);
};

export const updateSpecialty = async (req, res) => {
  const specialty = await Specialty.findByIdAndUpdate(
    req.params.id,
    req.body,
    { new: true }
  );
  res.json(specialty);
};

export const deleteSpecialty = async (req, res) => {
  await Specialty.findByIdAndDelete(req.params.id);
  res.json({ message: "Specialty deleted successfully" });
};

// View All Appointments
export const getAllAppointments = async (req, res) => {
  const appointments = await Appointment.find()
    .populate("doctor")
    .populate("patient");

  res.json(appointments);
};