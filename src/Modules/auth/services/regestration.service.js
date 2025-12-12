import * as dbServices from "../../../DB/db.service.js";
import { userModel } from "../../../DB/models/user.model.js";
import { emailEvent } from "../../../utils/events/email.events.js";
import { asyncHandler } from "../../../utils/res/error.res.js";
import { success } from "../../../utils/res/success.res.js";
import {
  compareHash,
  generateHash,
} from "../../../utils/security/hash.security.js";

export const signup = asyncHandler(async (req, res, next) => {
  const { username, email, password } = req.body;
  if (await userModel.findOne({ email })) {
    return next(new Error("Email already exists", { cause: 409 }));
  }

  const hashPassword = generateHash({ plaintText: password });

  const user = await dbServices.create({
    model: userModel,
    data: { username, email, password: hashPassword },
  });
  emailEvent.emit("sendConfirmEmail", { email });
  return success(res, 201, {
    message: "User created successfully",
    user: { username, email },
  });
});

export const confirmEmail = asyncHandler(async (req, res, next) => {
  const { email, otp } = req.body;
  const user = await dbServices.findOne({
    model: userModel,
    filter: { email },
  });

  if (!user) return next(new Error("user not found", { cause: 404 }));

  if (user.confirmEmail) {
    return next(new Error("already Confirmed", { cause: 409 }));
  }

  const isOtpValid = compareHash({
    plaintText: otp,
    hashValue: user.confirmEmailOtp,
  });

  if (!isOtpValid) {
    return next(new Error("Invalid OTP", { cause: 400 }));
  }

  if (user.otpExp < Date.now()) {
    return next(new Error("OTP expired", { cause: 400 }));
  }

  await dbServices.updateOne({
    model: userModel,
    filter: { email },
    data: {
      confirmEmail: true,
      $unset: { confirmEmailOtp: 1, otpExp: 0, otpCounter: 0, otpTimer: 0 },
    },
  });
  // await userModel.updateOne(
  //   { _id: user._id },
  //   { $unset: { confirmEmailOtp: 0 } }
  // );
  return success(res, 200, {
    message: "Email verified successfully",
    user: { username: user.username, email: user.email },
  });
});

export const resendOtp = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const user = await dbServices.findOne({
    model: userModel,
    filter: { email },
  });

  if (!user) return next(new Error("user not found", { cause: 404 }));
  if (user.confirmEmail) {
    return next(new Error("already Confirmed", { cause: 409 }));
  }
  if (user.otpTimer > Date.now()) {
    return next(
      new Error(
        "You have reached the maximum number of attempts please wait 5 min",
        { cause: 400 }
      )
    );
  }
  emailEvent.emit("sendConfirmEmail", { email });
  return success(res, 200, {
    message: "OTP sent successfully",
  });
});
