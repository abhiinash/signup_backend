import express from "express";
import "dotenv/config";
import cors from "cors";
import cookieParser from "cookie-parser";

import userRouter from "./routes/user.routes.js";
import authRouter from "./routes/auth.routes.js";
import subscriptionRouter from "./routes/subscription.routes.js";
import connectToDatabase from "./database/mongodb.js";
import errorMiddleware from "./middlewares/error.middleware.js";

import { PORT } from "./config/env.js";

const app = express();

app.use(
  cors({
    origin: "*",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  })
);

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/users", userRouter);
app.use("/api/v1/subscriptions", subscriptionRouter);

app.use(errorMiddleware);

app.get("/", (req, res) => {
  res.send("Well, this works!");
});

app.get("/api", (req, res) => {
  const forwardedIps = req.headers["x-forwarded-for"];

  let clientIp = req.socket.remoteAddress;
  let proxyIps = [];

  if (forwardedIps) {
    const allIps = forwardedIps.split(",").map((ip) => ip.trim());

    clientIp = allIps[0];
    proxyIps = allIps.slice(1);
  }

  const timestamp = new Date().toISOString();
  const userAgent = req.headers["user-agent"] || "Not provided";
  const referer = req.headers["referer"] || "Not provided";

  res.send(`Your IP address is: ${clientIp}`);

  console.log("--- New API Request ---");
  console.log(`Timestamp: ${timestamp}`);
  console.log(`Client IP: ${clientIp}`);
  if (proxyIps.length > 0) {
    console.log(`Proxy IPs: ${proxyIps.join(", ")}`);
  } else {
    console.log("No proxies detected.");
  }
  console.log(`User-Agent: ${userAgent}`);
  console.log(`Referer: ${referer}`);
  console.log("-----------------------");
});

const port = process.env.PORT || PORT || 5500;
app.listen(port, async () => {
  console.log(`Server is running on http://localhost:${port}`);
  await connectToDatabase();
});

export default app;
