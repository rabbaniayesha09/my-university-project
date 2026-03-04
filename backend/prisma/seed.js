const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding initial LMS data...");

    // ---- USERS ----
    const admin = await prisma.user.upsert({
        where: { email: "admin@example.com" },
        update: {},
        create: {
            name: "Admin",
            email: "admin@example.com",
            password: "admin123",
            role: "ADMIN",
        },
    });


    const teacher1 = await prisma.user.upsert({
        where: { email: "ali@example.com" },
        update: {},
        create: {
            name: "Mr. Ali",
            email: "ali@example.com",
            password: "123",
            role: "TEACHER",
        },
    });

    const teacher2 = await prisma.user.upsert({
        where: { email: "sara@example.com" },
        update: {},
        create: {
            name: "Ms. Sara",
            email: "sara@example.com",
            password: "123",
            role: "TEACHER",
        },
    });
    const student = await prisma.user.upsert({
        where: { email: "student@example.com" },
        update: {},
        create: {
            name: "John Doe",
            email: "student@example.com",
            password: "student123",
            role: "STUDENT",
        },
    });


    const studentprofile = await prisma.studentProfile.upsert({
        where: { userId: student.id },
        update: {},
        create: {
            userId: student.id,
            enrollmentNo: "ENR-001",
            program: "Computer Science",
            semester: 3,
        },
    });



    // ---- PROFILES ----
    // ---- TEACHER PROFILES ----
    const teacherProfile1 = await prisma.teacherProfile.upsert({
        where: { userId: 2 },
        update: {},
        create: {
            userId: 2,
            employeeNo: "EMP-001",     // ✅ REQUIRED
            department: "Mathematics", // optional field
        },
    });

    const teacherProfile2 = await prisma.teacherProfile.upsert({
        where: { userId: 3 },
        update: {},
        create: {
            userId: 3,
            employeeNo: "EMP-002",
            department: "Computer Science",
        },
    });



    const studentProfile = await prisma.studentProfile.upsert({
        where: { userId: student.id },
        update: {},
        create: {
            userId: student.id,
            rollNo: "STU-001",
            department: "Computer Science",
            semester: 3,
        },
    });

    // ---- COURSES ----
    const course1 = await prisma.course.upsert({
        where: { code: "MATH101" },
        update: {},
        create: {
            code: "MATH101",
            title: "Mathematics 101",
            creditHours: 3,
            teacherId: teacherProfile1.id,
        },
    });

    const course2 = await prisma.course.upsert({
        where: { code: "CS102" },
        update: {},
        create: {
            code: "CS102",
            title: "Introduction to Programming",
            creditHours: 4,
            teacherId: teacherProfile2.id,
        },
    });

    // ---- ANNOUNCEMENT ----
    await prisma.announcement.upsert({
        where: { title: "Midterm Exam Announcement" },
        update: {},
        create: {
            title: "Midterm Exam Announcement",
            content: "Midterm exams will start next week. Prepare accordingly!",
        },
    });

    // ---- ATTENDANCE (STUDENT + TEACHER) ----
    await prisma.attendance.createMany({
        data: [
            // Student attendance
            { studentId: studentProfile.id, courseId: course1.id, status: "PRESENT" },
            { studentId: studentProfile.id, courseId: course2.id, status: "ABSENT" },

            // Teacher attendance
            { teacherId: teacherProfile1.id, courseId: course1.id, status: "PRESENT" },
            { teacherId: teacherProfile2.id, courseId: course2.id, status: "PRESENT" },
        ],
    });

    // ---- RESULT ----
    await prisma.result.createMany({
        data: [
            { studentId: studentProfile.id, courseId: course1.id, marks: 85, grade: "A" },
            { studentId: studentProfile.id, courseId: course2.id, marks: 72, grade: "B+" },
        ],
    });

    console.log("✅ Seeding completed successfully!");
}

main()
    .then(() => prisma.$disconnect())
    .catch((e) => {
        console.error(e);
        prisma.$disconnect();
        process.exit(1);
    });
