import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL,
  }),
});

const DOCTORS = [
  { clinicName: "General Medicine Clinic", doctorName: "Dr. Ayesha Khan" },
  { clinicName: "Dental Care Clinic", doctorName: "Dr. Bilal Ahmed" },
  { clinicName: "Eye Care Clinic", doctorName: "Dr. Sana Malik" },
  { clinicName: "Skin and Allergy Clinic", doctorName: "Dr. Omar Farooq" },
  { clinicName: "Physiotherapy Clinic", doctorName: "Dr. Hira Siddiqui" },
  { clinicName: "Student Counselling Clinic", doctorName: "Dr. Usman Tariq" },
];
const TIMES = [
  ["09:00", "09:30"],
  ["11:00", "11:30"],
  ["14:00", "14:30"],
];
const DAYS_AHEAD = 30;

async function main() {
  for (const { username, role } of [
    { username: "student1", role: "student" as const },
    { username: "staff1", role: "staff" as const },
  ]) {
    await db.user.upsert({
      where: { username },
      update: {},
      create: { username, role, passwordHash: await bcrypt.hash("pass1234", 12) },
    });
  }

  // Two doctors per day in rotation. Existing slots are left untouched, so the
  // seed can run on every deployment and only tops up future dates.
  const today = Date.parse(new Date().toISOString().slice(0, 10));
  const slots = Array.from({ length: DAYS_AHEAD }, (_, i) => {
    const day = today / 86_400_000 + i + 1;
    const date = new Date(day * 86_400_000);
    return [DOCTORS[(day * 2) % DOCTORS.length], DOCTORS[(day * 2 + 1) % DOCTORS.length]].flatMap(
      (doctor) => TIMES.map(([startTime, endTime]) => ({ ...doctor, date, startTime, endTime })),
    );
  }).flat();
  const { count } = await db.clinicSlot.createMany({ data: slots, skipDuplicates: true });
  console.log(`Seed complete: 2 accounts ready, ${count} clinic slots added.`);
}

main().finally(() => db.$disconnect());
