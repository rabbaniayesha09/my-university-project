// backend/controllers/quizController.js

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();



/**
 * 1️⃣ Teacher creates a quiz
 */
async function createQuiz(req, res) {
    try {
        const { title, description, type, courseId, dueDate, teacherId } = req.body;

        const quiz = await prisma.quiz.create({
            data: {
                title,
                description,
                type,
                courseId,
                createdById: teacherId,
                dueDate: dueDate ? new Date(dueDate) : null,
            },
        });

        res.json({ success: true, quiz });
    } catch (err) {
        console.error("Error creating quiz:", err);
        res.status(500).json({ success: false, message: err.message });
    }
}

/**
 * 2️⃣ Teacher adds questions
 */
async function addQuestions(req, res) {
    try {
        const { quizId } = req.params;
        const { questions } = req.body;

        if (!questions || !Array.isArray(questions) || questions.length === 0) {
            return res.status(400).json({
                success: false,
                message: "Questions array is required",
            });
        }

        const createdQuestions = [];

        for (const q of questions) {
            if (!q.text || !q.kind) {
                return res.status(400).json({
                    success: false,
                    message: "Each question must include 'text' and 'kind'",
                });
            }

            let options = null;
            if (q.kind === "mcq" || q.kind === "truefalse") {
                if (!q.options || !Array.isArray(q.options) || q.options.length === 0) {
                    return res.status(400).json({
                        success: false,
                        message: `Question "${q.text}" must include 'options' for MCQ or True/False type.`,
                    });
                }
                options = JSON.stringify(q.options);
            }

            const question = await prisma.question.create({
                data: {
                    quizId: parseInt(quizId),
                    text: q.text,
                    kind: q.kind,
                    options,
                    correctAnswer: q.correctAnswer || null,
                    points: q.points || 1,
                },
            });

            createdQuestions.push(question);
        }

        res.json({
            success: true,
            message: `${createdQuestions.length} question(s) added successfully.`,
            questions: createdQuestions,
        });
    } catch (err) {
        console.error("❌ Error adding questions:", err);
        res.status(500).json({ success: false, message: err.message });
    }
}

/**
 * 3️⃣ Student submits quiz (auto-grading supported)
 */
async function submitQuiz(req, res) {
    try {
        const { quizId } = req.params;
        const { studentId, attachments, answers } = req.body;

        const quiz = await prisma.quiz.findUnique({
            where: { id: parseInt(quizId) },
            include: { questions: true },
        });

        if (!quiz) {
            return res.status(404).json({ success: false, message: "Quiz not found" });
        }

        // Check due date
        if (quiz.dueDate && new Date() > new Date(quiz.dueDate)) {
            return res.status(400).json({ success: false, message: "Deadline passed. Cannot submit." });
        }

        // Save submission
        const submission = await prisma.quizSubmission.create({
            data: {
                quizId: parseInt(quizId),
                studentId,
                attachments: attachments ? JSON.stringify(attachments) : null,
                submittedAt: new Date(),
                status: "submitted",
            },
        });

        // ✅ Auto-grade MCQs
        let totalScore = 0;
        if (answers && quiz.questions.length > 0) {
            for (const q of quiz.questions) {
                console.log("Checking Question ID:", q.id);
                console.log("Correct Answer:", q.correctAnswer);
                console.log("Student Answer:", answers[q.id]);

                if ((q.kind === "mcq" || q.kind === "truefalse") && answers[q.id]) {
                    if (answers[q.id] === q.correctAnswer) {
                        totalScore += q.points;
                        console.log(`✅ Correct! +${q.points} marks`);
                    } else {
                        console.log("❌ Wrong answer");
                    }
                }
            }

            // Update submission grade
            await prisma.quizSubmission.update({
                where: { id: submission.id },
                data: { grade: totalScore, status: "graded" },
            });
            const quizQuestions = await prisma.question.findMany({ where: { quizId: quiz.id } });


            // ✅ Calculate percentage and grade
            const totalPossibleMarks = quiz.questions.reduce((sum, q) => sum + q.points, 0);
            const percentage = totalPossibleMarks > 0 ? (totalScore / totalPossibleMarks) * 100 : 0;
            console.log(`📊 totalScore: ${totalScore}, totalPossible: ${totalPossibleMarks}, percentage: ${percentage}`);


            let letterGrade = "F";
            if (percentage >= 90) letterGrade = "A+";
            else if (percentage >= 80) letterGrade = "A";
            else if (percentage >= 70) letterGrade = "B";
            else if (percentage >= 60) letterGrade = "C";
            else if (percentage >= 50) letterGrade = "D";
            else letterGrade = "F";


            // Update or create Result
            await prisma.result.upsert({
                where: {
                    studentId_courseId: {
                        studentId,
                        courseId: quiz.courseId,
                    },
                },
                update: { marks: totalScore, grade: letterGrade }, // ✅ added grade here too
                create: {
                    studentId,
                    courseId: quiz.courseId,
                    marks: totalScore,
                    grade: letterGrade,
                },
            });
            console.log(`✅ Result saved: ${totalScore} marks, Grade: ${letterGrade}`);

        }

        res.json({ success: true, submission });
    } catch (err) {
        console.error("Error submitting quiz:", err);
        res.status(500).json({ success: false, message: err.message });
    }
}

/**
 * 4️⃣ Teacher grades submission (manual grading)
 */
async function gradeSubmission(req, res) {
    try {
        const { submissionId } = req.params;
        const { grade, feedback, teacherId } = req.body;

        const submission = await prisma.quizSubmission.findUnique({
            where: { id: parseInt(submissionId) },
        });

        if (!submission) return res.status(404).json({ success: false, message: "Submission not found" });

        const finalGrade = (submission.grade || 0) + grade; // combine auto + manual

        // Update submission
        const updatedSubmission = await prisma.quizSubmission.update({
            where: { id: submission.id },
            data: {
                grade: finalGrade,
                feedback,
                gradedById: teacherId,
                status: "graded",
            },
        });

        // Update Result table
        const quiz = await prisma.quiz.findUnique({ where: { id: submission.quizId } });

        await prisma.result.upsert({
            where: {
                studentId_courseId: {
                    studentId: submission.studentId,
                    courseId: quiz.courseId,
                },
            },
            update: { marks: finalGrade, grade: "" },
            create: {
                studentId: submission.studentId,
                courseId: quiz.courseId,
                marks: finalGrade,
                grade: "",
            },
        });

        res.json({ success: true, submission: updatedSubmission });
    } catch (err) {
        console.error("Error grading submission:", err);
        res.status(500).json({ success: false, message: err.message });
    }
}

/**
 * 5️⃣ Extend due date
 */
async function extendDueDate(req, res) {
    try {
        const { quizId } = req.params;
        const { newDueDate } = req.body;

        const quiz = await prisma.quiz.findUnique({ where: { id: parseInt(quizId) } });
        if (!quiz) return res.status(404).json({ success: false, message: "Quiz not found" });

        if (quiz.dueDate && new Date(newDueDate) <= new Date(quiz.dueDate)) {
            return res.status(400).json({ success: false, message: "New due date must be later than current due date" });
        }

        const updated = await prisma.quiz.update({
            where: { id: parseInt(quizId) },
            data: { dueDate: new Date(newDueDate) },
        });

        res.json({ success: true, message: "Due date extended", updated });
    } catch (err) {
        console.error("Error extending due date:", err);
        res.status(500).json({ success: false, message: err.message });
    }
}

/**
 * 6️⃣ Fetch quiz details including submissions
 */
async function getQuizDetails(req, res) {
    try {
        const { quizId } = req.params;

        const quiz = await prisma.quiz.findUnique({
            where: { id: parseInt(quizId) },
            include: {
                questions: true,
                submissions: {
                    include: {
                        student: true,
                        gradedBy: true,
                    },
                },
                createdBy: true,
                course: true,
            },
        });

        res.json({ success: true, quiz });
    } catch (err) {
        console.error("Error fetching quiz details:", err);
        res.status(500).json({ success: false, message: err.message });
    }
}

// 7.5️⃣ Quiz Analytics
async function getQuizAnalytics(req, res) {
    try {
        const { quizId } = req.params;

        // Get all submissions for this quiz
        const submissions = await prisma.quizSubmission.findMany({
            where: { quizId: parseInt(quizId) },
        });

        if (!submissions || submissions.length === 0) {
            return res.json({ success: true, message: "No submissions yet", analytics: {} });
        }

        // Calculate analytics
        const totalSubmissions = submissions.length;
        const totalMarks = submissions.reduce((acc, s) => acc + (s.grade || 0), 0);
        const maxMarks = Math.max(...submissions.map(s => s.grade || 0));
        const minMarks = Math.min(...submissions.map(s => s.grade || 0));
        const averageMarks = totalMarks / totalSubmissions;

        res.json({
            success: true,
            analytics: {
                totalSubmissions,
                totalMarks,
                averageMarks,
                maxMarks,
                minMarks,
            },
        });
    } catch (err) {
        console.error("Error fetching quiz analytics:", err);
        res.status(500).json({ success: false, message: err.message });
    }
}
// 7.3️⃣ Per-question analytics
async function getQuestionAnalytics(req, res) {
    try {
        const { quizId } = req.params;

        // Fetch all questions and submissions for the quiz
        const quiz = await prisma.quiz.findUnique({
            where: { id: parseInt(quizId) },
            include: {
                questions: true,
                submissions: {
                    include: {
                        student: true,
                    },
                },
            },
        });

        if (!quiz) {
            return res.status(404).json({ success: false, message: "Quiz not found" });
        }

        // Placeholder logic — adapt if you store per-question answers separately
        const questionStats = quiz.questions.map(q => ({
            id: q.id,
            text: q.text,
            correctCount: 0,   // (update if you store answer details)
            incorrectCount: 0, // (update if you store answer details)
        }));

        res.json({ success: true, questions: questionStats });
    } catch (err) {
        console.error("Error fetching question analytics:", err);
        res.status(500).json({ success: false, message: err.message });
    }
}


module.exports = {
    createQuiz,
    addQuestions,
    submitQuiz,
    gradeSubmission,
    extendDueDate,
    getQuizDetails,
    getQuizAnalytics,
    getQuestionAnalytics,
};
