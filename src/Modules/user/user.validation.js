import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const twoStepVerificationValidation = Joi.object().keys({
  code: generalFields.otp.required(),
});

export const blockUsersValidation = Joi.object().keys({
  email: generalFields.email.required(),
});
