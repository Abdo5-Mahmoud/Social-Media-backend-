import { Router } from "express";
import { validation } from "../../middleware/validation.middleware.js";
import * as validators from "./auth.validation.js";
import * as resgestrationService from "./services/regestration.service.js";
import * as loginServices from "./services/login.service.js";

export const authRouter = Router();
authRouter.post(
  "/signup",
  validation(validators.signup),
  resgestrationService.signup
);
authRouter.post(
  "/confirmEmail",
  validation(validators.confirmEmail),
  resgestrationService.confirmEmail
);
authRouter.post(
  "/resendOtp",
  validation(validators.ResendOtp),
  resgestrationService.resendOtp
);

authRouter.post("/login", validation(validators.login), loginServices.login);

authRouter.post(
  "/verifyOtp",
  validation(validators.verifyOtp),
  loginServices.verifyOtp
);
authRouter.post("/loginWithGmail", loginServices.loginWithGmail);

authRouter.get("/refreshToken", loginServices.refreshToken);
authRouter.patch(
  "/forgetPassword",
  validation(validators.forgetPassword),
  loginServices.forgetPassword
);
authRouter.patch(
  "/resetPassword",
  validation(validators.resetPassword),
  loginServices.resetPassword
);
