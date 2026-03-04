// src/controllers/timetableController.js
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { sendNotification } = require('../services/notificationService');

// Create timetable entry
exports.createTimetable = async (req, res) => {
    try {
        const { courseId, teacherId, dayOfWeek, startTime, endTime, room, semester, batch,
            recurrence, recurrenceRule } = req.body;
        if (!courseId || !teacherId || !dayOfWeek === undefined || !startTime || !endTime) {
            return res.status(400).json({ error: 'Missing required fields' });
        }

        const t = await prisma.timetable.create({
            data: {
                courseId: Number(courseId),
                teacherId: Number(teacherId),
                dayOfWeek,
                startTime,
                endTime,
                room,
                semester,
                batch,
                recurrence: !!recurrence,
                recurrenceRule,
                createdById: req.user?.id || null,
            },
            include: { course: true, teacher: true, createdBy: true },
        });
        // 🔔 Send notification to the teacher
        try {
            await sendNotification(
                t.teacherId,
                'Timetable Created',
                `A new class was added: ${t.course?.name || 'Course'} on day ${t.dayOfWeek} (${t.startTime}-${t.endTime}).`
            );
            console.log(`Notification sent to teacher ${t.teacherId}`);
        } catch (err) {
            console.error('Failed to send notification (non-blocking):', err.message);
        }
        res.status(201).json(t);
    } catch (err) {
        console.error('createTimetable error:', err);
        res.status(500).json({ error: err.message });
    }
};

// Get all (admin)
exports.getAllTimetables = async (req, res) => {
    try {
        const items = await prisma.timetable.findMany({ include: { course: true, teacher: true }, orderBy: { dayOfWeek: 'asc' } });
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get by teacher id (teacher view)
exports.getTimetableByTeacher = async (req, res) => {
    try {
        const { id } = req.params; // teacher id
        const items = await prisma.timetable.findMany({
            where: { teacherId: Number(id) },
            include: { course: true },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        });
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Get by student id (student view) — return timetable for student's program courses
exports.getTimetableByStudent = async (req, res) => {
    try {
        const { id } = req.params; // student profile id
        // load student profile to get program / courses
        const student = await prisma.studentProfile.findUnique({ where: { id: Number(id) } });
        if (!student) return res.status(404).json({ error: 'Student not found' });

        // Fetch timetables where course's department matches student's program
        const items = await prisma.timetable.findMany({
            where: { course: { department: student.program } },
            include: { course: true, teacher: true },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
        });
        res.json(items);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Update
exports.updateTimetable = async (req, res) => {
    try {
        const { id } = req.params;
        const data = req.body;
        // whitelist fields
        const allowed = (({ courseId, teacherId, dayOfWeek, startTime, endTime, room, semester }) =>
            ({ courseId, teacherId, dayOfWeek, startTime, endTime, room, semester }))(data);

        const updated = await prisma.timetable.update({
            where: { id: Number(id) },
            data: {
                ...allowed,
                courseId: allowed.courseId ? Number(allowed.courseId) : undefined,
                teacherId: allowed.teacherId ? Number(allowed.teacherId) : undefined,
            },
            include: { course: true, teacher: true },
        });
        // send update notification
        try {
            await sendNotification(
                updated.teacherId,
                'Timetable Updated',
                `Your class schedule was updated: ${updated.course?.name || 'Course'} ${updated.startTime}-${updated.endTime}.`
            );
        } catch (err) { console.error('notif err', err.message); }

        // optionally send notification here (see instructions)
        res.json(updated);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

// Delete
//exports.deleteTimetable = async (req, res) => {
// try {
//const { id } = req.params;
//await prisma.timetable.delete({ where: { id: Number(id) } });
//res.json({ message: 'Timetable entry deleted' });
// } catch (err) {
//    res.status(500).json({ error: err.message });
// }
//};


// Soft-delete timetable entry
exports.deleteTimetable = async (req, res) => {
    try {
        const { id } = req.params;
        const deleted = await prisma.timetable.update({
            where: { id: Number(id) },
            data: { deletedAt: new Date() },
        });

        // notify teacher
        try {
            await sendNotification(
                deleted.teacherId,
                'Timetable Removed',
                `A class was removed from your timetable (id: ${deleted.id}).`
            );
        } catch (err) { console.error('notif err', err.message); }

        res.json({ message: 'Timetable soft-deleted', deleted });
    } catch (err) {
        console.error('deleteTimetable error', err);
        res.status(500).json({ error: err.message });
    }
};

// GET calendar entries between dates (for frontend calendar)
exports.getCalendar = async (req, res) => {
    try {
        const { teacherId, from, to, semester, batch } = req.query;
        const where = {
            deletedAt: null
        };
        if (teacherId) where.teacherId = Number(teacherId);
        if (semester) where.semester = semester;
        if (batch) where.batch = batch;
        // NOTE: timetable uses dayOfWeek + startTime so 'from/to' filtering typically handled client-side by mapping dates -> dayOfWeek
        const items = await prisma.timetable.findMany({
            where,
            include: { course: true, teacher: true },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
        });
        res.json(items);
    } catch (err) {
        console.error('getCalendar error', err);
        res.status(500).json({ error: err.message });
    }
};

// GET teacher grid view (Excel-like / weekly table)
exports.getTeacherGrid = async (req, res) => {
    try {
        const { teacherId, semester, batch } = req.query;
        if (!teacherId) return res.status(400).json({ error: 'teacherId is required' });

        const where = { teacherId: Number(teacherId), deletedAt: null };
        if (semester) where.semester = semester;
        if (batch) where.batch = batch;

        const slots = await prisma.timetable.findMany({
            where,
            include: { course: true },
            orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }]
        });

        // Build a simple grid object: days -> array of slots
        const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
        const grid = days.map((d, idx) => ({
            day: d,
            dayOfWeek: idx,
            slots: slots.filter(s => s.dayOfWeek === idx)
        }));

        res.json({ teacherId: Number(teacherId), semester: semester || null, batch: batch || null, grid });
    } catch (err) {
        console.error('getTeacherGrid error', err);
        res.status(500).json({ error: err.message });
    }
};
