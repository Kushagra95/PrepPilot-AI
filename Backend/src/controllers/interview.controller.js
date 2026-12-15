
const mongoose = require("mongoose")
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

        if (jobDescription.trim().length > 5000) {
            return res.status(400).json({
                message: "Job description must not exceed 5000 characters."
            })
        }


        // Step 2: Extract text from PDF
        const pdfStartTime = Date.now()

        let resumeText = ""
        let extractedPageText = ""
        try {
            const resumeContent = await (
                new pdfParse.PDFParse(
                    Uint8Array.from(req.file.buffer)
                )
            ).getText()
            resumeText = resumeContent?.text || ""
            extractedPageText = Array.isArray(resumeContent?.pages)
                ? resumeContent.pages.map((page) => page?.text || "").join("")
                : resumeText.replace(/--\s*\d+\s+of\s+\d+\s*--/g, "")
        } catch (pdfError) {
            console.error("PDF Parsing Error:", pdfError)
            return res.status(400).json({
                message: "Unable to read the uploaded PDF file. Please upload a valid PDF."
            })
        }

        if (!extractedPageText.trim()) {
            return res.status(400).json({
                message: "Could not extract readable text from the uploaded PDF. Please upload a text-based PDF resume."
            })
        }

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
    try {
        const { interviewId } = req.params

        if (!mongoose.isValidObjectId(interviewId)) {
            return res.status(400).json({
                message: "Invalid interview report ID."
            })
        }

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        })

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        return res.status(200).json({
            message: "Interview report fetched successfully.",
            interviewReport
        })
    } catch (error) {
        console.error("Get Interview Report Error:", error)
        return res.status(500).json({
            message: "Failed to fetch interview report. Please try again."
        })
    }
}


/**
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    try {
        const interviewReports = await interviewReportModel
            .find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

        return res.status(200).json({
            message: "Interview reports fetched successfully.",
            interviewReports
        })
    } catch (error) {
        console.error("Get All Interview Reports Error:", error)
        return res.status(500).json({
            message: "Failed to fetch interview reports. Please try again."
        })
    }
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params

        if (!mongoose.isValidObjectId(interviewReportId)) {
            return res.status(400).json({
                message: "Invalid interview report ID."
            })
        }

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewReportId,
            user: req.user.id
        })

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

        return res.send(pdfBuffer)
    } catch (error) {
        console.error("Generate Resume PDF Error:", error)
        return res.status(500).json({
            message: "Failed to generate resume PDF. Please try again."
        })
    }
}


module.exports = {
    generateInterViewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
    generateResumePdfController
}
