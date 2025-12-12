import express from "express";
import * as dotenv from "dotenv";
import path from "node:path";
import bootstrap from "./src/app.controller.js";
//
dotenv.config({ path: path.resolve("./src/config/.env.dev") });
const app = express();
const port = process.env.PORT || 3000;

bootstrap(express, app);
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
