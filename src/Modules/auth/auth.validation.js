import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";
export const signup = Joi.object()
  .keys({
    username: generalFields.username.required(),
    email: generalFields.email.required(),
    password: generalFields.password.required(),
    confirmPassword: generalFields.confirmPassword.required(),
  })
  .required();

export const confirmEmail = Joi.object().keys({
  email: generalFields.email.required(),
  otp: generalFields.otp.required(),
});

export const ResendOtp = Joi.object().keys({
  email: generalFields.email.required(),
});

export const login = Joi.object().keys({
  email: generalFields.email.required(),
  password: generalFields.password.required(),
});

export const forgetPassword = Joi.object().keys({
  email: generalFields.email.required(),
});
export const resetPassword = Joi.object().keys({
  email: generalFields.email.required(),
  code: generalFields.otp.required(),
  password: generalFields.password.required(),
  confirmPassword: generalFields.confirmPassword.required(),
});
export const verifyOtp = Joi.object().keys({
  otp: generalFields.otp.required(),
  email: generalFields.email.required(),
});
