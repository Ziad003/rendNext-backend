import express, { Application } from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

import config from "./config/index.js";

import notFound from "./middlewares/notFound.js";
import globalErrorHandler from "./middlewares/globalErrorHandler.js";
import { AuthRouter } from "./modules/auth/auth.route.js";
import cookieParser from "cookie-parser";
import { AccessTokenGenRouter } from "./modules/accessTokenGen/tokenGen.router.js";
import { CategoryRouter } from "./modules/category/category.route.js";
import { PropertyRouter } from "./modules/property/property.route.js";
import { RentalRequestRouter } from "./modules/rentalReq/rentalReq.router.js";


const app: Application = express();

// app.use(helmet());

app.use(cors({
    origin: config.frontendUrl,
    credentials: true
}));

app.use(cookieParser())
app.use(morgan("dev"));

app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        success: true,
        message: "RentNest API is running!"
    });
});


app.use("/api/auth", AuthRouter)
app.use("/api/access-token", AccessTokenGenRouter);
app.use("/api/categories",CategoryRouter)

app.use("/api/properties",PropertyRouter)
app.use("/api/rental-requests",RentalRequestRouter)

app.use(notFound);


app.use(globalErrorHandler);

export default app;