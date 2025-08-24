import express from "express"
import helmet from "helmet"
import cookieParser from "cookie-parser"
import cors from "cors"
import dotenv from "dotenv"
import indexRouter from "./routes/index.js"

dotenv.config()

const app = express()

const allowedOrigins = ["http://localhost:5173"]

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
            callback(null, true)
        } else {
            callback(Error("Not allowed by CORS"))
        }
    },
    credentials: true
}))

app.use(helmet())
app.use(cookieParser())
app.use(express.json())

app.use(indexRouter)

const port = process.env.PORT 
app.listen(port, () => {
    console.log("Server run successfully", port)
})
