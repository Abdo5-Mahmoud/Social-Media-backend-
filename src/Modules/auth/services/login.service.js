import { OAuth2Client } from "google-auth-library";
import * as dbServices from "../../../DB/db.service.js";

import {
  providersTypes,
  roleTypes,
  userModel,
} from "../../../DB/models/user.model.js";
import { emailEvent } from "../../../utils/events/email.events.js";
import { asyncHandler } from "../../../utils/res/error.res.js";
import { success } from "../../../utils/res/success.res.js";
import {
  compareHash,
  generateHash,
} from "../../../utils/security/hash.security.js";
import {
  generateToken,
  verifyToken,
} from "../../../utils/security/token.security.js";
import e from "express";

export const login = asyncHandler(async (req, res, next) => {
  const { password, email } = req.body;
  const user = await userModel.findOne({ email });
  if (!user) {
    return next(new Error("Invalid email or password", { cause: 404 }));
  }
  if (user.provider !== providersTypes.system) {
    return next(new Error("In-valid login provider", { cause: 400 }));
  }
  if (!user.confirmEmail) {
    return next(new Error("Please confirm your email", { cause: 401 }));
  }
  if (
    !compareHash({
      plaintText: password,
      hashValue: user.password,
    })
  ) {
    return next(new Error("Invalid email or password", { cause: 400 }));
  }

  if (user.towStepVerification) {
    emailEvent.emit("twoStepVerification", { email });
    return success(res, 200, {
      message: "Please check your email for verification code",
    });
  }
  const access_token = generateToken({
    payload: { id: user._id },
    signature:
      user.role == roleTypes.admin
        ? process.env.ADMIN_ACCESS_TOKEN
        : process.env.USER_ACCESS_TOKEN,
  });
  const refresh_token = generateToken({
    payload: { id: user._id },
    signature:
      user.role == roleTypes.admin
        ? process.env.ADMIN_REFRESH_TOKEN
        : process.env.USER_REFRESH_TOKEN,
    expiresIn: "1y",
  });
  const accessToken =
    user.role == roleTypes.admin
      ? `${roleTypes.admin} ${access_token}`
      : roleTypes.user + " " + access_token;

  const refreshToken =
    user.role == roleTypes.admin
      ? `${roleTypes.admin} ${" "} ${refresh_token}`
      : roleTypes.user + " " + refresh_token;

  return success(res, 200, {
    message: "User login successfully",
    user: { name: user.username, email },
    data: {
      accessToken,
      refreshToken,
    },
  });
});

export const loginWithGmail = asyncHandler(async (req, res, next) => {
  const { idToken } = req.body;

  const client = new OAuth2Client();
  async function verify() {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: process.env.CLIENT_ID,
    });
    const payload = ticket.getPayload();
    return payload;
  }
  const gmailData = await verify();
  const { email_verified, email, name, picture } = gmailData;

  if (!email_verified) {
    return next(new Error("Please enter valid account", { cause: 400 }));
  }
  // const user = await userModel.findOne({ email });
  const user = await dbServices.findOne({
    model: userModel,
    filter: { email },
  });
  if (user?.provider == providersTypes.system) {
    return next(new Error("In-valid login provider", { cause: 409 }));
  }

  if (!user) {
    await dbServices.create({
      model: userModel,
      data: {
        confirmEmail: email_verified,
        email,
        name,
        picture,
        provider: providersTypes.google,
      },
    });
  }

  const access_token = generateToken({
    payload: { id: user._id },
    signature:
      user.role == roleTypes.admin
        ? process.env.ADMIN_ACCESS_TOKEN
        : process.env.USER_ACCESS_TOKEN,
  });
  const refresh_token = generateToken({
    payload: { id: user._id },
    signature:
      user.role == roleTypes.admin
        ? process.env.ADMIN_REFRESH_TOKEN
        : process.env.USER_REFRESH_TOKEN,
    expiresIn: "1y",
  });

  const accessToken =
    user.role == roleTypes.admin
      ? `${roleTypes.admin} ${" "} ${access_token}`
      : roleTypes.user + " " + access_token;
  //
  const refreshToken =
    user.role == roleTypes.admin
      ? `${roleTypes.admin} ${" "} ${refresh_token}`
      : roleTypes.user + " " + refresh_token;

  return success(res, 200, {
    message: "User login successfully",
    data: {
      accessToken,
      refreshToken,
    },
  });
});

export const refreshToken = asyncHandler(async (req, res, next) => {
  const { authorization } = req.headers;
  if (!authorization)
    return next(new Error("authorization is required", { cause: 400 }));

  const [bearer, token] = authorization?.split(" ") || [];
  if (!bearer || !token) {
    return next(
      new Error("Authorization is required or invalid formated", { cause: 400 })
    );
  }

  const signature =
    bearer == roleTypes.admin
      ? process.env.ADMIN_REFRESH_TOKEN
      : process.env.USER_REFRESH_TOKEN;

  const decoded = verifyToken({ token, signature });

  if (!decoded.id)
    return next(new Error("Invalid token payload", { cause: 400 }));

  // const user = await userModel.findOne({ _id: decoded.id });
  const user = await dbServices.findOne({
    model: userModel,
    filter: { _id: decoded.id },
  });
  if (!user) return next(new Error("User not found", { cause: 404 }));

  if (decoded.iat < parseInt(user.changeCridentialTime.getTime() / 1000)) {
    return next(new Error("Please login again", { cause: 400 }));
  }

  const access_token = generateToken({
    payload: { id: user._id },
    signature:
      user.role == roleTypes.admin
        ? process.env.ADMIN_ACCESS_TOKEN
        : process.env.USER_ACCESS_TOKEN,
  });
  const refresh_token = generateToken({
    payload: { id: user._id },
    signature:
      user.role == roleTypes.admin
        ? process.env.ADMIN_REFRESH_TOKEN
        : process.env.USER_REFRESH_TOKEN,
    expiresIn: "1y",
  });

  const accessToken =
    user.role == roleTypes.admin
      ? `${roleTypes.admin} ${" "} ${access_token}`
      : roleTypes.user + " " + access_token;

  const refreshToken =
    user.role == roleTypes.admin
      ? `${roleTypes.admin} ${" "} ${refresh_token}`
      : roleTypes.user + " " + refresh_token;

  return success(res, 200, {
    message: "refresh token successfully regenerated",
    data: {
      accessToken,
      refreshToken,
    },
  });
});

export const forgetPassword = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const user = await dbServices.findOne({
    model: userModel,
    filter: { email },
  });

  if (!user) {
    return next(new Error("Invalid email", { cause: 404 }));
  }
  if (user.otpTimer > Date.now()) {
    return next(
      new Error("Please wait 5 minute to resend code", { cause: 400 })
    );
  }
  emailEvent.emit("forgetPassword", { email });

  success(res, 200, {
    message: " reset code successfully sent please check your email",
  });
});

export const resetPassword = asyncHandler(async (req, res, next) => {
  const { email, password, code } = req.body;
  const user = await dbServices.findOne({
    model: userModel,
    filter: { email, isDeleted: false },
  });
  if (!compareHash({ plaintText: code, hashValue: user.forgetPasswordOtp })) {
    return next(new Error("Invalid code", { cause: 400 }));
  }
  const hashPassword = generateHash({ plaintText: password });
  await user.updateOne({
    password: hashPassword,
    changeCridentialTime: Date.now(),
    $unset: {
      forgetPasswordOtp: 1,
      otpTimer: 1,
      otpCounter: 1,
      otpExp: 1,
      confirmEmailOtp: 1,
    },
  });
  return success(res, 200, {
    message: "password reset successfully please check your email",
  });
});

export const verifyOtp = asyncHandler(async (req, res, next) => {
  const { email, otp } = req.body;
  const user = await dbServices.findOne({
    model: userModel,
    filter: { email, isDeleted: false },
  });
  if (
    !compareHash({ plaintText: otp, hashValue: user.twoStepVerificationOtp })
  ) {
    return next(new Error("Invalid code", { cause: 400 }));
  }
  await user.updateOne({
    $unset: {
      twoStepVerificationOtp: 1,
      otpCounter: 1,
      otpExp: 1,
    },
  });
  const access_token = generateToken({
    payload: { id: user._id },
    signature:
      user.role == roleTypes.admin
        ? process.env.ADMIN_ACCESS_TOKEN
        : process.env.USER_ACCESS_TOKEN,
  });
  const refresh_token = generateToken({
    payload: { id: user._id },
    signature:
      user.role == roleTypes.admin
        ? process.env.ADMIN_REFRESH_TOKEN
        : process.env.USER_REFRESH_TOKEN,
    expiresIn: "1y",
  });
  const accessToken =
    user.role == roleTypes.admin
      ? `${roleTypes.admin} ${" "} ${access_token}`
      : roleTypes.user + " " + access_token;

  const refreshToken =
    user.role == roleTypes.admin
      ? `${roleTypes.admin} ${" "} ${refresh_token}`
      : roleTypes.user + " " + refresh_token;

  return success(res, 200, {
    message: "User login successfully",
    user: { name: user.username, email },
    data: {
      accessToken,
      refreshToken,
    },
  });
});
