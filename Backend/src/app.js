
const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")

const app = express()

const isProduction = (process.env.NODE_ENV || "development") === "production"
if (isProduction) {
    app.set("trust proxy", 1)
}

app.use(express.json())
app.use(cookieParser())

const normalizedFrontendUrl = process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.trim().replace(/\/+$/, "")
    : null

const allowedOrigins = [
    ...(isProduction ? [] : ["http://localhost:5173"]),
    normalizedFrontendUrl
].filter(Boolean)

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true)
        } else {
            callback(new Error("Not allowed by CORS"))
        }
    },
    credentials: true
}))

app.get("/api/health", (req, res) => {
    return res.status(200).json({
        status: "ok",
        timestamp: new Date().toISOString()
    })
})

/* require all the routes here */
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")

/* using all the routes here */
app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err)
    }
    const status = err.statusCode || err.status || 500
    return res.status(status).json({
        message: err.message || "Internal server error"
    })
})

module.exports = app
