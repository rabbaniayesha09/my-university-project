// src/controllers/resultController.js
const prisma = require('../prismaclient');
const { createActivity } = require('./activityController');
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');




// Create Result (teacher or admin)
exports.createResult = async (req, res) => {
    try {
        const { role, id: userId } = req.user;
        const { studentId, courseId, marks, grade, remarks } = req.body;

        if (!studentId || !courseId || marks == null || !grade) {
            return res.status(400).json({ error: 'All fields are required' });
        }

        if (role !== 'teacher' && role !== 'admin') {
            return res.status(403).json({ error: 'Only teachers or admin can post results' });
        }

        // If teacher, verify teacher profile + that teacher teaches the course
        if (role === 'teacher') {
            const teacherProfile = await prisma.teacherProfile.findUnique({ where: { userId } });
            if (!teacherProfile) return res.status(404).json({ error: 'Teacher profile not found' });

            const teachesCourse = await prisma.course.findFirst({
                where: { id: courseId, teacherId: teacherProfile.id }
            });
            if (!teachesCourse) return res.status(403).json({ error: 'You are not assigned to this course' });
        }

        // Optional: check student exists (StudentProfile must exist)
        const stu = await prisma.studentProfile.findUnique({ where: { id: studentId } });
        if (!stu) return res.status(404).json({ error: 'Student profile not found' });

        // Optional: prevent duplicate result for same student+course
        const existing = await prisma.result.findFirst({
            where: { studentId, courseId }
        });
        if (existing) return res.status(400).json({ error: 'Result already exists for this student and course' });

        const result = await prisma.result.create({
            data: { studentId, courseId, marks, grade, remarks }
        });
        await createActivity({
            userId,
            action: 'create_result',
            entity: 'Result',
            entityId: result.id,
            details: `Result created for studentId=${studentId}, courseId=${courseId}, marks=${marks}, grade=${grade}`,
            ip: req.ip
        });


        return res.status(201).json({ message: '✅ Result created successfully', result });
    } catch (err) {
        console.error('Error creating result:', err);
        return res.status(500).json({ error: 'Server error while creating result' });
    }
};

// Get all results (admin/teacher/student permissioned inside)
exports.getAllResults = async (req, res) => {
    try {
        const { role, id: userId } = req.user;
        let results;

        if (role === 'admin') {
            results = await prisma.result.findMany({
                include: {
                    // result.student is a User in your schema, so select fields directly
                    student: { select: { id: true, name: true, email: true } },
                    course: { select: { id: true, title: true, code: true } }
                },
                orderBy: { id: 'desc' }
            });
        } else if (role === 'teacher') {
            const teacherProfile = await prisma.teacherProfile.findUnique({ where: { userId } });
            if (!teacherProfile) return res.status(404).json({ error: 'Teacher profile not found' });

            results = await prisma.result.findMany({
                where: { course: { teacherId: teacherProfile.id } },
                include: {
                    student: { select: { id: true, name: true, email: true } },
                    course: { select: { id: true, title: true, code: true } }
                },
                orderBy: { id: 'desc' }
            });
        } else if (role === 'student') {
            // student user id maps to Result.studentId (your Result.student is User)
            results = await prisma.result.findMany({
                where: { studentId: userId },
                include: {
                    course: { select: { id: true, title: true, code: true } }
                },
                orderBy: { id: 'desc' }
            });
        } else {
            return res.status(403).json({ error: 'Unauthorized role' });
        }

        return res.json({ results });
    } catch (err) {
        console.error('Error fetching results:', err);
        return res.status(500).json({ error: 'Server error while fetching results' });
    }
};

// Get single result by id (with authorization)
exports.getResultById = async (req, res) => {
    try {
        const { id } = req.params;
        const { role, id: userId } = req.user;

        const result = await prisma.result.findUnique({
            where: { id: Number(id) },
            include: {
                student: { select: { id: true, name: true, email: true } },
                course: { select: { id: true, title: true, code: true } }
            }
        });

        if (!result) return res.status(404).json({ error: 'Result not found' });

        if (role === 'student') {
            if (result.studentId !== userId) return res.status(403).json({ error: 'Access denied' });
        }

        if (role === 'teacher') {
            const tp = await prisma.teacherProfile.findUnique({ where: { userId } });
            if (!tp || result.course.teacherId !== tp.id) return res.status(403).json({ error: 'Access denied' });
        }

        return res.json({ result });
    } catch (err) {
        console.error('Error fetching result by ID:', err);
        return res.status(500).json({ error: 'Server error' });
    }
};

// Update result (teacher who owns course OR admin)
exports.updateResult = async (req, res) => {
    try {
        const { id } = req.params;
        const { marks, grade, remarks } = req.body;
        const { role, id: userId } = req.user;

        const existing = await prisma.result.findUnique({ where: { id: Number(id) }, include: { course: true } });
        if (!existing) return res.status(404).json({ error: 'Result not found' });

        if (role === 'teacher') {
            const tp = await prisma.teacherProfile.findUnique({ where: { userId } });
            if (!tp || existing.course.teacherId !== tp.id) return res.status(403).json({ error: 'You cannot update this result' });
        } else if (role !== 'admin') {
            return res.status(403).json({ error: 'Only teacher or admin can update result' });
        }

        const updated = await prisma.result.update({
            where: { id: Number(id) },
            data: { marks, grade, remarks }
        });
        await createActivity({
            userId,
            action: 'update_result',
            entity: 'Result',
            entityId: updated.id,
            details: `Updated result ID=${id}, new marks=${marks}, grade=${grade}`,
            ip: req.ip
        });


        return res.json({ message: '✅ Result updated successfully', updated });
    } catch (err) {
        console.error('Error updating result:', err);
        return res.status(500).json({ error: 'Server error' });
    }
};

// Delete result (admin only)
exports.deleteResult = async (req, res) => {
    try {
        const { role } = req.user;
        const { id } = req.params;

        if (role !== 'admin') return res.status(403).json({ error: 'Only admin can delete results' });

        await prisma.result.delete({ where: { id: Number(id) } });
        await createActivity({
            userId: req.user.id,
            action: 'delete_result',
            entity: 'Result',
            entityId: Number(id),
            details: `Deleted result ID=${id}`,
            ip: req.ip
        });

        return res.json({ message: '🗑️ Result deleted successfully' });
    } catch (err) {
        console.error('Error deleting result:', err);
        return res.status(500).json({ error: 'Server error' });
    }
};

// Student's own results shortcut
exports.myResults = async (req, res) => {
    try {
        const { id: userId, role } = req.user;
        if (role !== 'student') return res.status(403).json({ error: 'Only students can access this' });

        const results = await prisma.result.findMany({
            where: { studentId: userId },
            include: { course: { select: { id: true, title: true, code: true } } },
            orderBy: { id: 'desc' }
        });

        return res.json({ results });
    } catch (err) {
        console.error('Error fetching my results:', err);
        return res.status(500).json({ error: 'Server error' });
    }
};
// Get results by course (teacher only)
exports.getResultsByCourse = async (req, res) => {
    try {
        const { id: userId, role } = req.user;
        const { courseId } = req.params;

        if (role !== 'teacher') {
            return res.status(403).json({ error: 'Only teachers can view results by course' });
        }

        const teacherProfile = await prisma.teacherProfile.findUnique({ where: { userId } });
        if (!teacherProfile) return res.status(404).json({ error: 'Teacher profile not found' });

        // Verify this course belongs to this teacher
        const course = await prisma.course.findUnique({
            where: { id: Number(courseId) },
        });

        if (!course || course.teacherId !== teacherProfile.id) {
            return res.status(403).json({ error: 'You are not assigned to this course' });
        }

        const results = await prisma.result.findMany({
            where: { courseId: Number(courseId) },
            include: {
                student: { select: { id: true, name: true, email: true } },
                course: { select: { id: true, title: true, code: true } }
            },
            orderBy: { id: 'desc' },
        });

        return res.json({ course, results });
    } catch (err) {
        console.error('Error fetching results by course:', err);
        return res.status(500).json({ error: 'Server error while fetching course results' });
    }
};
// ======================
// 📄 Generate Result PDF
// ======================

exports.generateResultPDF = async (req, res) => {
    try {
        const { studentId } = req.params;

        // 1️⃣ Fetch student and their results
        // ✅ Fetch student info
        const student = await prisma.studentProfile.findUnique({
            where: { id: Number(studentId) },
            include: {
                user: { select: { name: true, email: true } },
            },
        });

        if (!student) return res.status(404).json({ error: 'Student not found' });

        // ✅ Fetch student's results separately
        const results = await prisma.result.findMany({
            where: { studentId: Number(studentId) },
            include: {
                course: { select: { title: true, code: true, creditHours: true } },
            },
        });

        if (!results || results.length === 0)
            return res.status(404).json({ error: 'No results found for this student' });

        // 2️⃣ Prepare output path and file name
        const safeName = student.user.name.replace(/\s+/g, '_');
        const pdfDir = path.join(__dirname, '../../public/results');
        if (!fs.existsSync(pdfDir)) fs.mkdirSync(pdfDir, { recursive: true });
        const filePath = path.join(pdfDir, `Result_${safeName}.pdf`);

        // 3️⃣ Create PDF document
        const doc = new PDFDocument({ margin: 50 });
        const logoPath = path.join(__dirname, '../../public/logo.png');
        const stream = fs.createWriteStream(filePath);
        doc.pipe(stream);

        // Header with logo + title
        if (fs.existsSync(logoPath)) {
            doc.image(logoPath, 50, 40, { width: 60 });
        }
        doc
            .fontSize(18)
            .text('University Learning Management System', 120, 50, { align: 'left' })
            .moveDown(1)
            .fontSize(16)
            .text('Student Result Report', { align: 'center', underline: true })
            .moveDown(1);

        // Student Info Section
        doc.fontSize(12).text(`Name: ${student.user.name}`);
        doc.text(`Email: ${student.user.email}`);
        doc.text(`Student ID: ${student.id}`);
        doc.moveDown(1);

        // Table Header
        doc.font('Helvetica-Bold').fontSize(12);
        doc.text('Course Code', 50, doc.y, { continued: true });
        doc.text('Course Title', 150, doc.y, { continued: true });
        doc.text('Marks', 350, doc.y, { continued: true });
        doc.text('Grade', 420, doc.y, { continued: true });
        doc.text('Remarks', 480, doc.y);
        doc.moveDown(0.5);
        doc.font('Helvetica').fontSize(12);

        let totalMarks = 0;
        let totalCourses = results.length;

        results.forEach((r) => {
            totalMarks += r.marks || 0;
            doc.text(r.course.code, 50, doc.y, { continued: true });
            doc.text(r.course.title, 150, doc.y, { continued: true });
            doc.text(r.marks?.toString() ?? '-', 350, doc.y, { continued: true });
            doc.text(r.grade ?? '-', 420, doc.y, { continued: true });
            doc.text(r.remarks ?? '-', 480, doc.y);
        });


        doc.moveDown(1);

        // Summary Section
        const avgMarks = (totalMarks / totalCourses).toFixed(2);
        doc
            .font('Helvetica-Bold')
            .text('Summary', { underline: true })
            .moveDown(0.5)
            .font('Helvetica')
            .text(`Total Courses: ${totalCourses}`)
            .text(`Total Marks: ${totalMarks}`)
            .text(`Average Marks: ${avgMarks}`)
            .text(`Overall Grade: ${avgMarks >= 85
                ? 'A'
                : avgMarks >= 70
                    ? 'B'
                    : avgMarks >= 55
                        ? 'C'
                        : avgMarks >= 40
                            ? 'D'
                            : 'F'
                }`);

        // Footer
        doc.moveDown(2);
        doc.fontSize(10).text('Generated automatically by LMS © 2025', {
            align: 'center',
        });

        doc.end();

        stream.on('finish', () => {
            res.download(filePath, `Result_${safeName}.pdf`);
        });
    } catch (err) {
        console.error('Error generating PDF:', err);
        return res.status(500).json({ error: 'Error generating result PDF' });
    }
};

// ===============================
// 📈 Get Student Result Summary
// ===============================
exports.getStudentResultSummary = async (req, res) => {
    try {
        const { studentId } = req.params;
        const { role } = req.user;

        if (role !== 'admin' && !(role === 'student' && req.user.id == studentId)) {
            return res.status(403).json({ error: 'Access denied' });
        }

        const results = await prisma.result.findMany({
            where: { studentId: Number(studentId) },
            select: { marks: true, grade: true, courseId: true },
        });

        if (!results.length) {
            return res.status(404).json({ message: 'No results found for this student' });
        }

        const totalCourses = results.length;
        const totalMarks = results.reduce((sum, r) => sum + r.marks, 0);
        const avgMarks = (totalMarks / totalCourses).toFixed(2);

        const gradeCounts = results.reduce((acc, r) => {
            acc[r.grade] = (acc[r.grade] || 0) + 1;
            return acc;
        }, {});

        return res.json({
            studentId: Number(studentId),
            totalCourses,
            totalMarks,
            avgMarks,
            gradeDistribution: gradeCounts,
        });
    } catch (err) {
        console.error('Error fetching student result summary:', err);
        return res.status(500).json({ error: 'Server error' });
    }
};
// ===============================
// 📊 Get Course Result Summary
// ===============================
exports.getCourseResultSummary = async (req, res) => {
    try {
        const { courseId } = req.params;
        const { role, id: userId } = req.user;

        if (role !== 'teacher' && role !== 'admin') {
            return res.status(403).json({ error: 'Access denied' });
        }

        if (role === 'teacher') {
            const teacherProfile = await prisma.teacherProfile.findUnique({ where: { userId } });
            const course = await prisma.course.findUnique({ where: { id: Number(courseId) } });
            if (!course || course.teacherId !== teacherProfile.id) {
                return res.status(403).json({ error: 'You are not assigned to this course' });
            }
        }

        const results = await prisma.result.findMany({
            where: { courseId: Number(courseId) },
            select: { marks: true, grade: true },
        });

        if (!results.length) return res.status(404).json({ message: 'No results found for this course' });

        const total = results.length;
        const avgMarks = (results.reduce((sum, r) => sum + r.marks, 0) / total).toFixed(2);
        const passCount = results.filter((r) => r.grade.toUpperCase() !== 'F').length;
        const failCount = total - passCount;
        const passRate = ((passCount / total) * 100).toFixed(2);

        return res.json({
            courseId: Number(courseId),
            totalResults: total,
            avgMarks,
            passRate,
            passCount,
            failCount,
        });
    } catch (err) {
        console.error('Error fetching course result summary:', err);
        return res.status(500).json({ error: 'Server error while fetching course summary' });
    }
};
