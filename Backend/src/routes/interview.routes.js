
const express = require("express")

const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.middleware")
const { handleFileUploadError } = require("../middlewares/file.middleware")
const { aiLimiter } = require("../middlewares/rateLimit.middleware")

const interviewRouter = express.Router()


// ==========================================
// GENERATE INTERVIEW REPORT
// ==========================================

/**
 * @route POST /api/interview/
 * @description Generate an interview report using resume, self-description and job description.
 * @access Private
 */

interviewRouter.post(
    "/",
    aiLimiter,
    authMiddleware.authUser,
    upload.single("resume"),
    handleFileUploadError,
    interviewController.generateInterViewReportController
)


// ==========================================
// GET INTERVIEW REPORT BY ID
// ==========================================

/**
 * @route GET /api/interview/report/:interviewId
 * @description Get a specific interview report.
 * @access Private
 */

interviewRouter.get(
    "/report/:interviewId",
    authMiddleware.authUser,
    interviewController.getInterviewReportByIdController
)


// ==========================================
// GET ALL INTERVIEW REPORTS
// ==========================================

/**
 * @route GET /api/interview/
 * @description Get all interview reports of the logged-in user.
 * @access Private
 */

interviewRouter.get(
    "/",
    authMiddleware.authUser,
    interviewController.getAllInterviewReportsController
)


// ==========================================
// GENERATE RESUME PDF
// ==========================================

/**
 * @route POST /api/interview/resume/pdf/:interviewReportId
 * @description Generate a resume PDF using the selected interview report.
 * @access Private
 */

interviewRouter.post(
    "/resume/pdf/:interviewReportId",
    aiLimiter,
    authMiddleware.authUser,
    interviewController.generateResumePdfController
)


// ==========================================
// EXPORT ROUTER
// ==========================================

module.exports = interviewRouter
