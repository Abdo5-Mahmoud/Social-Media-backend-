import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const createPostValidation = Joi.object()
  .keys({
    bio: Joi.string().min(2).max(2000).trim(),
    file: Joi.object().options({ allowUnknown: true }),
  })
  .or("bio", "file");
export const updatePost = Joi.object()
  .keys({
    postId: generalFields.id.required(),
    bio: Joi.string().min(2).max(2000).trim(),
    file: Joi.object().options({ allowUnknown: true }),
  })
  .or("bio", "file");

export const freezePost = Joi.object().keys({
  postId: generalFields.id.required(),
});
export const restorePost = Joi.object().keys({
  postId: generalFields.id.required(),
});

export const likeAndUnlike = Joi.object()
  .keys({
    postId: generalFields.id.required(),
    action: Joi.string().valid("like", "unlike").default("like"),
  })
  .required();

export const undoPost = Joi.object().keys({
  postId: generalFields.id.required(),
});
export const archivePost = Joi.object().keys({
  postId: generalFields.id.required(),
});

export const specificUsers = Joi.object().keys({
  users: Joi.array().min(2).required(),
});
