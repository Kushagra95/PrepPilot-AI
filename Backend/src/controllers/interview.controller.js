
const pdfParse = require("pdf-parse")
const {
    generateInterviewReport,
    generateResumePdf
} = require("../services/ai.service")

const interviewReportModel = require("../models/interviewReport.model")


/**
 * @description Controller to generate interview report based on user resume and job description.
 */
async function generateInterViewReportController(req, res) {

    const totalStartTime = Date.now()

    try {

        // Step 1: Validate uploaded resume
        if (!req.file) {
            return res.status(400).json({
                message: "Please upload your PDF resume."
            })
        }

        const { selfDescription, jobDescription } = req.body

        if (!jobDescription || !jobDescription.trim()) {
            return res.status(400).json({
                message: "Job description is required."
            })
        }


        // Step 2: Extract text from PDF
        const pdfStartTime = Date.now()

        const resumeContent = await (
            new pdfParse.PDFParse(
                Uint8Array.from(req.file.buffer)
            )
        ).getText()

        const resumeText = resumeContent.text

        console.log(
            `[Performance] PDF extraction: ${Date.now() - pdfStartTime} ms`
        )


        // Step 3: Generate interview report using Gemini AI
        const aiStartTime = Date.now()

        const interviewReportByAi = await generateInterviewReport({
            resume: resumeText,
            selfDescription,
            jobDescription
        })

        console.log(
            `[Performance] Gemini AI generation: ${Date.now() - aiStartTime} ms`
        )


        // Step 4: Save interview report in MongoDB
        const databaseStartTime = Date.now()

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            selfDescription,
            jobDescription,
            ...interviewReportByAi
        })

        console.log(
            `[Performance] MongoDB saving: ${Date.now() - databaseStartTime} ms`
        )


        // Step 5: Send response
        console.log(
            `[Performance] Total generation time: ${Date.now() - totalStartTime} ms`
        )

        return res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        })

    } catch (error) {

        console.error("Interview Report Generation Error:", error)

        console.log(
            `[Performance] Failed after: ${Date.now() - totalStartTime} ms`
        )

        return res.status(500).json({
            message: "Failed to generate interview report. Please try again."
        })

    }

}


/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({
        _id: interviewId,
        user: req.user.id
    })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })

}


/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {

    const interviewReports = await interviewReportModel
        .find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })

}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {

    const { interviewReportId } = req.params

    const interviewReport = await interviewReportModel.findById(interviewReportId)

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    const { resume, jobDescription, selfDescription } = interviewReport

    const pdfBuffer = await generateResumePdf({
        resume,
        jobDescription,
        selfDescription
    })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)

}


module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController
}
