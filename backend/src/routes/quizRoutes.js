const express = require("express");
const router = express.Router();
const quizController = require("../controllers/quizController");
router.put('/:quizId/extend', quizController.extendDueDate);



router.get("/:quizId/analytics/questions", quizController.getQuestionAnalytics);

// CREATE QUIZ
router.post("/", quizController.createQuiz);

// ADD QUESTIONS
router.post("/:quizId/questions", quizController.addQuestions);

// STUDENT SUBMIT QUIZ
router.post("/:quizId/submit", quizController.submitQuiz);

// TEACHER GRADE SUBMISSION
router.post("/submission/:submissionId/grade", quizController.gradeSubmission);
router.get("/:quizId/details", quizController.getQuizDetails);
router.get("/:quizId/analytics", quizController.getQuizAnalytics);

module.exports = router;
