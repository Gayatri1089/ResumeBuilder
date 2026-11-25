const pdfParse = require("pdf-parse")
const { generateInterviewReport, generateResumePdf } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")


/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 */


// async function generateInterViewReportController(req, res, next) {
//     try {
//         // 1. Validate uploaded file
//         if (!req.file) {
//             return res.status(400).json({
//                 success: false,
//                 message: "Please upload a resume PDF."
//             });
//         }

//         const { selfDescription, jobDescription } = req.body;

//         // 2. Extract PDF content
//         let resumeContent;

//         try {
//             resumeContent = await new pdfParse.PDFParse(
//                 Uint8Array.from(req.file.buffer)
//             ).getText();

//         } catch (error) {
//             console.error("PDF parsing error:", error);

//             return res.status(422).json({
//                 success: false,
//                 message: "Unable to read the uploaded PDF. Please upload a valid PDF."
//             });
//         }

//         if (!resumeContent.text?.trim()) {
//             return res.status(422).json({
//                 success: false,
//                 message: "The uploaded PDF contains no readable text."
//             });
//         }

//         // 3. Generate interview report using Gemini
//         let interViewReportByAi;

//         try {
//             interViewReportByAi = await generateInterviewReport({
//                 resume: resumeContent.text,
//                 selfDescription,
//                 jobDescription
//             });

//         } catch (error) {
//             console.error("Gemini API error:", error);

//             const status = Number(
//                 error.status || error.code || error.response?.status
//             );

//             // Temporary Gemini failures
//             if ([408, 429, 500, 502, 503, 504].includes(status)) {
//                 return res.status(503).json({
//                     success: false,
//                     errorCode: "AI_SERVICE_UNAVAILABLE",
//                     message: "AI service is temporarily busy. Please try again shortly."
//                 });
//             }

//             // Invalid request
//             if (status === 400) {
//                 return res.status(400).json({
//                     success: false,
//                     message: "Invalid request sent to the AI service."
//                 });
//             }

//             // Authentication / permission errors
//             if ([401, 403].includes(status)) {
//                 return res.status(502).json({
//                     success: false,
//                     message: "AI service configuration error. Please contact support."
//                 });
//             }

//             return res.status(502).json({
//                 success: false,
//                 message: "Failed to generate the interview report."
//             });
//         }

//         // 4. Save generated report in MongoDB
//         const interviewReport = await interviewReportModel.create({
//             user: req.user.id,
//             resume: resumeContent.text,
//             selfDescription,
//             jobDescription,
//             ...interViewReportByAi
//         });

//         // 5. Return successful response
//         return res.status(201).json({
//             success: true,
//             message: "Interview report generated successfully.",
//             interviewReport
//         });

//     } catch (error) {
//         // Database errors and unexpected controller errors
//         next(error);
//     }
// }

async function generateInterViewReportController(req, res) {

    const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText()
    const { selfDescription, jobDescription } = req.body

    const interViewReportByAi = await generateInterviewReport({
        resume: resumeContent.text,
        selfDescription,
        jobDescription
    })

    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        resume: resumeContent.text,
        selfDescription,
        jobDescription,
        ...interViewReportByAi
    })

    res.status(201).json({
        message: "Interview report generated successfully.",
        interviewReport
    })

}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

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
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan")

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
    const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

    res.set({
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
    })

    res.send(pdfBuffer)
}

module.exports = { generateInterViewReportController, getInterviewReportByIdController, getAllInterviewReportsController, generateResumePdfController }