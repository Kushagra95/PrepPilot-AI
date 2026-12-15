import {
    getAllInterviewReports,
    generateInterviewReport,
    getInterviewReportById,
    generateResumePdf
} from "../services/interview.api"

import { useCallback, useContext, useEffect } from "react"
import { InterviewContext } from "../interviewContext"
import { useParams } from "react-router"


export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const {
        loading,
        setLoading,
        reportsLoading,
        setReportsLoading,
        pdfLoading,
        setPdfLoading,
        report,
        setReport,
        reports,
        setReports,
        error,
        setError,
        pdfError,
        setPdfError
    } = context


    // Generate Interview Report
    const generateReport = useCallback(async ({
        jobDescription,
        selfDescription,
        resumeFile
    }) => {

        setLoading(true)
        setError(null)

        try {

            const response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile
            })

            if (!response?.interviewReport) {
                throw new Error("Interview report was not generated successfully.")
            }

            setReport(response.interviewReport)

            return response.interviewReport

        } catch (err) {

            console.error("Generate Interview Report Error:", err)
            setError(err?.response?.data?.message || err?.message || "Failed to generate interview report.")

            throw err

        } finally {

            setLoading(false)

        }
    }, [setError, setLoading, setReport])


    // Get Interview Report By ID
    const getReportById = useCallback(async (id) => {

        setLoading(true)
        setError(null)

        try {

            const response = await getInterviewReportById(id)

            if (!response?.interviewReport) {
                throw new Error("Interview report not found.")
            }

            setReport(response.interviewReport)

            return response.interviewReport

        } catch (err) {

            console.error("Get Interview Report Error:", err)
            setReport(null)
            setError(
                err?.response?.data?.message ||
                err?.message ||
                "Unable to load interview report."
            )

            return null

        } finally {

            setLoading(false)

        }
    }, [setError, setLoading, setReport])


    // Get All Interview Reports
    const getReports = useCallback(async () => {

        setReportsLoading(true)

        try {

            const response = await getAllInterviewReports()

            const interviewReports = response?.interviewReports || []

            setReports(interviewReports)

            return interviewReports

        } catch (err) {

            console.error("Get All Interview Reports Error:", err)

            setReports([])

            return []

        } finally {

            setReportsLoading(false)

        }
    }, [setReports, setReportsLoading])


    // Generate and Download Resume PDF
    const getResumePdf = useCallback(async (interviewReportId) => {

        setPdfLoading(true)
        setPdfError(null)

        try {

            const response = await generateResumePdf({
                interviewReportId
            })

            const url = window.URL.createObjectURL(
                new Blob([response], {
                    type: "application/pdf"
                })
            )

            const link = document.createElement("a")

            link.href = url

            link.setAttribute(
                "download",
                `resume_${interviewReportId}.pdf`
            )

            document.body.appendChild(link)

            link.click()

            document.body.removeChild(link)

            window.URL.revokeObjectURL(url)

        } catch (err) {

            console.error("Generate Resume PDF Error:", err)
            let message = err?.response?.data?.message || "Failed to generate resume PDF. Please try again."

            if (err?.response?.data instanceof Blob) {
                try {
                    const text = await err.response.data.text()
                    const parsed = JSON.parse(text)
                    if (parsed?.message) {
                        message = parsed.message
                    }
                } catch {
                    // Fallback to default message
                }
            }

            setPdfError(message)

        } finally {

            setPdfLoading(false)

        }
    }, [setPdfError, setPdfLoading])


    // Fetch Reports When Component Loads
    useEffect(() => {

        if (interviewId) {

            if (report?._id === interviewId) {
                return
            }

            getReportById(interviewId)

        } else {

            getReports()

        }

    }, [interviewId, report?._id, getReportById, getReports])


    return {
        loading,
        reportsLoading,
        pdfLoading,
        report,
        reports,
        error,
        pdfError,
        generateReport,
        getReportById,
        getReports,
        getResumePdf
    }

}
