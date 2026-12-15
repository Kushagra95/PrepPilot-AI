require("dotenv").config()
const app = require("./src/app")
const connectToDB = require("./src/config/database")

const REQUIRED_ENV_VARS = [
    "MONGO_URI",
    "JWT_SECRET",
    "GOOGLE_GENAI_API_KEY"
]

const missingEnvVars = REQUIRED_ENV_VARS.filter(
    (key) => !process.env[key] || !process.env[key].trim()
)

if (missingEnvVars.length > 0) {
    console.error(
        `Missing required environment variables: ${missingEnvVars.join(", ")}`
    )
    process.exit(1)
}

const PORT = process.env.PORT || 3000

async function startServer() {
    await connectToDB()

    app.listen(PORT, () => {
        console.log(`Server is running on port ${PORT}`)
    })
}

startServer()
