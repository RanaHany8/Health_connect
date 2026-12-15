import 'dotenv/config';
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import User from './Databases/models/User.js';
import Doctor from './Databases/models/Doctor.js';
import Specialty from './Databases/models/Specialty.js';
import Availability from './Databases/models/Availability.js';
import Patient from './Databases/models/Patient.js';
import Appointment from './Databases/models/Appointment.js';

const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/Medical_db';
const demoPassword = 'DemoPatient2026!';

const specialtiesData = [
  { name: 'Cardiology', description: 'Heart and cardiovascular system' },
  { name: 'Dermatology', description: 'Skin conditions' },
  { name: 'Neurology', description: 'Brain and nervous system' },
  { name: 'Orthopedics', description: 'Bones and joints' },
  { name: 'Pediatrics', description: 'Children healthcare' },
  { name: 'Ophthalmology', description: 'Eye care' },
];

const doctorsData = [
  { name: 'Dr. Ahmed Hassan', email: 'ahmed@clinic.com', specialty: 'Cardiology', bio: 'Cardiologist focused on preventive heart care.', phone: '+20 100 123 4567' },
  { name: 'Dr. Sara Mohamed', email: 'sara@clinic.com', specialty: 'Dermatology', bio: 'Board-certified dermatologist providing patient-centered care.', phone: '+20 100 234 5678' },
  { name: 'Dr. Omar Khalil', email: 'omar@clinic.com', specialty: 'Neurology', bio: 'Neurologist focused on headaches and neurological health.', phone: '+20 100 345 6789' },
  { name: 'Dr. Mona Ali', email: 'mona@clinic.com', specialty: 'Orthopedics', bio: 'Orthopedic physician specializing in mobility and sports injuries.', phone: '+20 100 456 7890' },
  { name: 'Dr. Youssef Nabil', email: 'youssef@clinic.com', specialty: 'Pediatrics', bio: 'Compassionate pediatrician supporting healthy childhoods.', phone: '+20 100 567 8901' },
  { name: 'Dr. Layla Farouk', email: 'layla@clinic.com', specialty: 'Ophthalmology', bio: 'Ophthalmologist specializing in comprehensive eye care.', phone: '+20 100 678 9012' },
];

async function ensureUser({ name, email, password, role }) {
  const hashedPassword = await bcrypt.hash(password, 10);
  return User.findOneAndUpdate(
    { email },
    { $set: { name, email, password: hashedPassword, role, isApproved: true, isBlocked: false } },
    { upsert: true, new: true, setDefaultsOnInsert: true },
  );
}

function dateOffset(days) {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
}

async function seed() {
  try {
    await mongoose.connect(uri);

    const specialties = await Promise.all(specialtiesData.map(({ name, description }) =>
      Specialty.findOneAndUpdate(
        { name },
        { $setOnInsert: { name, description } },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      ),
    ));
    const specialtyByName = new Map(specialties.map((specialty) => [specialty.name, specialty]));

    const demoDoctor = await ensureUser({
      name: 'Dr. Demo Provider',
      email: 'demo.doctor@healthconnect.test',
      password: demoPassword,
      role: 'doctor',
    });
    const doctorRecords = [];

    for (const [index, doctorData] of doctorsData.entries()) {
      const user = await ensureUser({ ...doctorData, password: 'doctor123', role: 'doctor' });
      const doctor = await Doctor.findOneAndUpdate(
        { userId: user._id },
        {
          $set: {
            specialtyId: specialtyByName.get(doctorData.specialty)._id,
            bio: doctorData.bio,
            phone: doctorData.phone,
            ...(index === 0 ? { experience: 15 } : {}),
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
      doctorRecords.push(doctor);

      for (const availability of [
        { day: 'Monday', startTime: '09:00', endTime: '13:00' },
        { day: 'Wednesday', startTime: '10:00', endTime: '14:00' },
        { day: 'Friday', startTime: '09:00', endTime: '12:00' },
      ]) {
        await Availability.findOneAndUpdate(
          { doctorId: doctor._id, day: availability.day },
          { $setOnInsert: { doctorId: doctor._id, ...availability } },
          { upsert: true, new: true, setDefaultsOnInsert: true },
        );
      }
    }

    const demoDoctorProfile = await Doctor.findOneAndUpdate(
      { userId: demoDoctor._id },
      {
        $set: {
          specialtyId: specialtyByName.get('Cardiology')._id,
          bio: 'Demo clinician account for exploring the doctor dashboard.',
          phone: '+1 555 010 1010',
          experience: 12,
        },
      },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );
    doctorRecords.push(demoDoctorProfile);

    const patient = await ensureUser({
      name: 'Alex Morgan (Demo Patient)',
      email: 'demo.patient@healthconnect.test',
      password: demoPassword,
      role: 'patient',
    });
    await Patient.findOneAndUpdate(
      { userId: patient._id },
      { $set: { phone: '+1 555 010 2026', dateOfBirth: new Date('1992-06-15'), gender: 'Female', bloodType: 'O+' } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const secondPatient = await ensureUser({
      name: 'Jamie Chen (Sample Patient)',
      email: 'jamie.chen@healthconnect.test',
      password: demoPassword,
      role: 'patient',
    });
    await Patient.findOneAndUpdate(
      { userId: secondPatient._id },
      { $set: { phone: '+1 555 010 3030', dateOfBirth: new Date('1988-09-22'), gender: 'Male', bloodType: 'A+' } },
      { upsert: true, new: true, setDefaultsOnInsert: true },
    );

    const sampleAppointments = [
      { marker: 'Demo data: upcoming sample', doctor: doctorRecords[0], date: dateOffset(7), time: '10:00', status: 'pending' },
      { marker: 'Demo data: completed sample', doctor: doctorRecords[1], date: dateOffset(-14), time: '11:00', status: 'completed' },
      { marker: 'Demo data: doctor dashboard sample', doctor: demoDoctorProfile, date: dateOffset(3), time: '10:30', status: 'confirmed' },
      { marker: 'Demo data: second patient sample', doctor: doctorRecords[2], patient: secondPatient, date: dateOffset(10), time: '09:30', status: 'pending' },
    ];
    for (const sample of sampleAppointments) {
      await Appointment.findOneAndUpdate(
        { patientId: sample.patient?._id || patient._id, notes: sample.marker },
        {
          $set: {
            doctorId: sample.doctor._id,
            patientId: sample.patient?._id || patient._id,
            date: sample.date,
            time: sample.time,
            status: sample.status,
            notes: sample.marker,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
    }

    console.log('Demo data is ready: 7 doctors, 2 patients, specialties, availability, and 4 appointments.');
    console.log(`Demo patient: demo.patient@healthconnect.test / ${demoPassword}`);
    console.log(`Demo doctor: demo.doctor@healthconnect.test / ${demoPassword}`);
    console.log('Additional seeded clinician accounts use the password: doctor123');
  } catch (error) {
    console.error('Seed error:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();
