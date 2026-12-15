import { useState } from "react";
import { InterviewContext } from "./interviewContext";

export const InterviewProvider = ({ children }) => {
    const [loading, setLoading] = useState(false);
    const [reportsLoading, setReportsLoading] = useState(false);
    const [pdfLoading, setPdfLoading] = useState(false);
    const [report, setReport] = useState(null);
    const [reports, setReports] = useState([]);
    const [error, setError] = useState(null);
    const [pdfError, setPdfError] = useState(null);

    return (
        <InterviewContext.Provider
            value={{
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
            }}
        >
            {children}
        </InterviewContext.Provider>
    );
};
