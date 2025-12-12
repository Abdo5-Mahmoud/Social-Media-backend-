import cors from "cors";
import path from "node:path";
import connectDB from "./DB/connection.js";
import { authRouter } from "./Modules/auth/auth.controller.js";
import postRouter from "./Modules/post/post.controller.js";
import userRouter from "./Modules/user/user.controller.js";
import { globalErrorHandling } from "./utils/res/error.res.js";
const bootstrap = (express, app) => {
  // Global middle wares

  app.use(cors());
  app.use(express.json());
  app.use("/uploads", express.static(path.resolve("./src/uploads")));

  app.get("/", (req, res) => {
    res.send("Hello World!");
  });

  app.use("/auth", authRouter);

  app.use("/user", userRouter);

  app.use("/post", postRouter);

  app.all("*", (req, res, next) => {
    next(new Error("Not Found Route", { cause: 404 }));
    // res.status(404).json({ message: "Not Found Route" });
  });

  app.use(globalErrorHandling);

  connectDB();
};
export default bootstrap;
