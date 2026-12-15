
import React, { useState, useRef } from 'react'
import "../style/home.scss"
import { useInterview } from '../hooks/useInterview.js'
import { useAuth } from '../../auth/hooks/useAuth.js'
import { useNavigate } from 'react-router'

const Home = () => {

    const { loading, reportsLoading, generateReport, reports } = useInterview()
    const { user, handleLogout } = useAuth()

    const [ jobDescription, setJobDescription ] = useState("")
    const [ selfDescription, setSelfDescription ] = useState("")
    const [ selectedFile, setSelectedFile ] = useState(null)
    const [ fileError, setFileError ] = useState("")
    const [ generationError, setGenerationError ] = useState("")
    const [ isDragging, setIsDragging ] = useState(false)

    const resumeInputRef = useRef()

    const navigate = useNavigate()

    const validateAndSetResumeFile = (file) => {
        setFileError("")
        setGenerationError("")

        if (!file) {
            setSelectedFile(null)
            return false
        }

        const isPdf =
            file.type === "application/pdf" ||
            file.name.toLowerCase().endsWith(".pdf")

        if (!isPdf) {
            setFileError("Please select a PDF file only.")
            setSelectedFile(null)
            return false
        }

        if (file.size > 3 * 1024 * 1024) {
            setFileError("Resume size must not exceed 3MB.")
            setSelectedFile(null)
            return false
        }

        setSelectedFile(file)
        return true
    }

    // Handle resume selection and validation
    const handleResumeChange = (e) => {
        const file = e.target.files[0]
        const isValid = validateAndSetResumeFile(file)
        if (!isValid) {
            e.target.value = ""
        }
    }

    // Handle drag-and-drop events
    const handleDragOver = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(true)
    }

    const handleDragLeave = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)
    }

    const handleDrop = (e) => {
        e.preventDefault()
        e.stopPropagation()
        setIsDragging(false)

        const file = e.dataTransfer?.files?.[0]
        if (file) {
            validateAndSetResumeFile(file)
        }
    }

    const onLogoutClick = async () => {
        await handleLogout()
        navigate('/login')
    }

    // Remove selected resume
    const handleRemoveFile = () => {

        setSelectedFile(null)
        setFileError("")

        if (resumeInputRef.current) {
            resumeInputRef.current.value = ""
        }
    }

    // Generate interview report
    const handleGenerateReport = async () => {

        setGenerationError("")

        // Backend currently requires a PDF resume
        if (!selectedFile) {
            setFileError("Please upload your PDF resume to continue.")
            return
        }

        if (!jobDescription.trim()) {
            setGenerationError("Please enter the target job description.")
            return
        }

        try {

            const data = await generateReport({
                jobDescription,
                selfDescription,
                resumeFile: selectedFile
            })

            if (data?._id) {
                navigate(`/interview/${data._id}`)
            } else {
                setGenerationError(
                    "Unable to generate your interview plan. Please try again."
                )
            }

        } catch (error) {

            console.error("Interview report generation error:", error)

            setGenerationError(
                error.response?.data?.message ||
                "Something went wrong. Please try again."
            )
        }
    }

    if (loading) {
        return (
            <main className='loading-screen'>
                <h1>Analyzing your resume and generating your interview plan...</h1>
                <p>Please wait. This may take a little time.</p>
            </main>
        )
    }

    return (
        <div className='home-page'>

            {/* Top Bar */}
            <nav className='home-topbar'>
                <span className='home-topbar__brand'>
                    PrepPilot <span className='highlight'>AI</span>
                </span>
                <div className='home-topbar__actions'>
                    {user?.username && (
                        <span className='home-topbar__user'>Hi, {user.username}</span>
                    )}
                    <button
                        type='button'
                        className='logout-btn'
                        onClick={onLogoutClick}
                    >
                        Logout
                    </button>
                </div>
            </nav>

            {/* Page Header */}
            <header className='page-header'>
                <h1>
                    Create Your Custom <span className='highlight'>Interview Plan</span>
                </h1>
                <p>
                    Let our AI analyze the job requirements and your unique profile to build a winning strategy.
                </p>
            </header>

            {/* Main Card */}
            <div className='interview-card'>

                <div className='interview-card__body'>

                    {/* Left Panel - Job Description */}
                    <div className='panel panel--left'>

                        <div className='panel__header'>

                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                            </span>

                            <h2>Target Job Description</h2>

                            <span className='badge badge--required'>Required</span>

                        </div>

                        <textarea
                            value={jobDescription}
                            onChange={(e) => {
                                setJobDescription(e.target.value)
                            }}
                            className='panel__textarea'
                            placeholder={`Paste the full job description here...\ne.g. 'Senior Frontend Engineer at Google requires proficiency in React, TypeScript, and large-scale system design...'`}
                            maxLength={5000}
                        />

                        <div className='char-counter'>
                            {jobDescription.length} / 5000 chars
                        </div>

                    </div>

                    {/* Vertical Divider */}
                    <div className='panel-divider' />

                    {/* Right Panel - Profile */}
                    <div className='panel panel--right'>

                        <div className='panel__header'>

                            <span className='panel__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                    <circle cx="12" cy="7" r="4" />
                                </svg>
                            </span>

                            <h2>Your Profile</h2>

                        </div>

                        {/* Upload Resume */}
                        <div className='upload-section'>

                            <label className='section-label'>
                                Upload Resume
                                <span className='badge badge--required'>Required</span>
                            </label>

                            <label
                                className={`dropzone ${isDragging ? 'dropzone--active' : ''}`}
                                htmlFor='resume'
                                onDragOver={handleDragOver}
                                onDragLeave={handleDragLeave}
                                onDrop={handleDrop}
                            >

                                <span className='dropzone__icon'>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="16 16 12 12 8 16" />
                                        <line x1="12" y1="12" x2="12" y2="21" />
                                        <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                                    </svg>
                                </span>

                                <p className='dropzone__title'>
                                    {selectedFile
                                        ? selectedFile.name
                                        : "Click to upload or drag & drop"}
                                </p>

                                <p className='dropzone__subtitle'>
                                    {selectedFile
                                        ? `${(selectedFile.size / (1024 * 1024)).toFixed(2)} MB`
                                        : "PDF only (Max 3MB)"}
                                </p>

                                <input
                                    ref={resumeInputRef}
                                    hidden
                                    type='file'
                                    id='resume'
                                    name='resume'
                                    accept='.pdf,application/pdf'
                                    onChange={handleResumeChange}
                                />

                            </label>

                            {/* File Validation Error */}
                            {fileError && (
                                <p className='file-error'>
                                    {fileError}
                                </p>
                            )}

                            {/* Remove Selected Resume */}
                            {selectedFile && (
                                <button
                                    type='button'
                                    className='remove-file-btn'
                                    onClick={handleRemoveFile}
                                >
                                    Remove selected resume
                                </button>
                            )}

                        </div>

                        {/* Optional Divider */}
                        <div className='or-divider'>
                            <span>OPTIONAL</span>
                        </div>

                        {/* Quick Self-Description */}
                        <div className='self-description'>

                            <label className='section-label' htmlFor='selfDescription'>
                                Quick Self-Description
                            </label>

                            <textarea
                                value={selfDescription}
                                onChange={(e) => {
                                    setSelfDescription(e.target.value)
                                }}
                                id='selfDescription'
                                name='selfDescription'
                                className='panel__textarea panel__textarea--short'
                                placeholder="Optionally add extra context about your experience, key skills, or target role..."
                            />

                        </div>

                        {/* Info Box */}
                        <div className='info-box'>

                            <span className='info-box__icon'>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="12" y1="8" x2="12" y2="12" stroke="#1a1f27" strokeWidth="2" />
                                    <line x1="12" y1="16" x2="12.01" y2="16" stroke="#1a1f27" strokeWidth="2" />
                                </svg>
                            </span>

                            <p>
                                Upload a <strong>PDF Resume</strong> and optionally add a <strong>Self Description</strong> to generate your personalized plan.
                            </p>

                        </div>

                    </div>

                </div>

                {/* Generation Error */}
                {generationError && (
                    <p className='file-error'>
                        {generationError}
                    </p>
                )}

                {/* Card Footer */}
                <div className='interview-card__footer'>

                    <span className='footer-info'>
                        AI-Powered Strategy Generation &bull; Approx 30s
                    </span>

                    <button
                        onClick={handleGenerateReport}
                        className='generate-btn'
                        disabled={loading}
                    >

                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6z" />
                        </svg>

                        Generate My Interview Strategy

                    </button>

                </div>

            </div>

            {/* Recent Reports List */}
            {(reportsLoading || reports.length > 0) && (

                <section className='recent-reports'>

                    <h2>My Recent Interview Plans</h2>

                    {reportsLoading ? (
                        <p className='reports-loading'>Loading recent interview plans...</p>
                    ) : (
                        <ul className='reports-list'>

                            {reports.map(report => (

                                <li
                                    key={report._id}
                                    className='report-item'
                                    onClick={() => navigate(`/interview/${report._id}`)}
                                >

                                    <h3>{report.title || 'Untitled Position'}</h3>

                                    <p className='report-meta'>
                                        Generated on {new Date(report.createdAt).toLocaleDateString()}
                                    </p>

                                    <p className={`match-score ${report.matchScore >= 80 ? 'score--high' : report.matchScore >= 60 ? 'score--mid' : 'score--low'}`}>
                                        Match Score: {report.matchScore}%
                                    </p>

                                </li>

                            ))}

                        </ul>
                    )}

                </section>

            )}

            {/* Page Footer */}
            <footer className='page-footer'>
                <span>PrepPilot AI &bull; AI-Powered Interview Preparation</span>
            </footer>

        </div>
    )
}

export default Home
