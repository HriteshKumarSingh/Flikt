import "dotenv/config"
import cors from "cors"
import cookieParse from "cookie-parser"
import express from "express"
import userRouter from "./routes/user.routes.js"
import { errorHandler } from "./middlewares/errorHandler.js"
import { GLOBAL_ENV_DATA } from "./config/env.js"

const app = express()

app.use(cors({
    origin : GLOBAL_ENV_DATA.CORS_ORIGIN,
    credentials : true
}))

app.use(express.json({limit : "2000kb"}))
app.use(express.urlencoded({extended : true, limit : "2000kb"}))
app.use(express.static("public"))
app.use(cookieParse())

app.use("/flikt/" , userRouter)

app.use(errorHandler);

export {app}