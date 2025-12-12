import Joi from "joi";

export const generalFields = {
  username: Joi.string().min(2).max(30).trim(),

  email: Joi.string().email({
    minDomainSegments: 2,
    maxDomainSegments: 3,
    tlds: { allow: ["com", "net", "org"] },
  }),
  password: Joi.string().pattern(
    new RegExp(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/)
  ),
  confirmPassword: Joi.string().valid(Joi.ref("password")),
  otp: Joi.string().min(4).max(4),
  id: Joi.string().min(24).max(24),
};

export const validation = (schema) => {
  return (req, res, next) => {
    const inputs = { ...req.body, ...req.params, ...req.query };

    if (req.file || req.files?.length) {
      inputs.file = { ...req.files, ...req.file };
    }

    const validationError = schema.validate(inputs, { abortEarly: false });
    // console.log(validationError);

    if (validationError.error) {
      const error = new Error("there is error in validation");
      error.cause = 400;
      error.details = validationError.error.details;
      return next(error);
    }
    next();
  };
};
