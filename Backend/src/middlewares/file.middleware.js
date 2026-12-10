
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
            cb(null, false)
        }

    }

})


module.exports = upload
