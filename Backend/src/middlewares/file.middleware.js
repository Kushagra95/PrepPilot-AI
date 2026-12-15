
const multer = require("multer")


// ==========================================
// FILE UPLOAD CONFIGURATION
// ==========================================

const upload = multer({

    // Store uploaded files temporarily in memory
    storage: multer.memoryStorage(),

    // Maximum file size: 3 MB
    limits: {
        fileSize: 3 * 1024 * 1024
    },

    // Allow PDF files only
    fileFilter: (req, file, cb) => {

        const isPdf =
            file.mimetype === "application/pdf" &&
            file.originalname.toLowerCase().endsWith(".pdf")

        if (isPdf) {
            cb(null, true)
        } else {
            const error = new Error("Only PDF files are allowed.")
            error.statusCode = 400
            cb(error, false)
        }

    }

})

function handleFileUploadError(err, req, res, next) {
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({
                message: "Resume file size must not exceed 3MB."
            })
        }
        return res.status(400).json({
            message: err.message || "File upload error."
        })
    }

    if (err && err.statusCode === 400) {
        return res.status(400).json({
            message: err.message
        })
    }

    return next(err)
}


module.exports = upload
module.exports.handleFileUploadError = handleFileUploadError
