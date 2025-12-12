import Joi from "joi";
import { generalFields } from "../../middleware/validation.middleware.js";

export const createComment = Joi.object()
  .keys({
    postId: generalFields.id.required(),
    commentId: generalFields.id.optional(),
    content: Joi.string().min(2).max(2000).trim(),
    file: Joi.object().options({ allowUnknown: true }),
  })
  .or("content", "file");

export const updateComment = Joi.object()
  .keys({
    commentId: generalFields.id.required(),
    postId: generalFields.id.required(),
    content: Joi.string().min(2).max(2000).trim(),
    file: Joi.object().options({ allowUnknown: true }),
  })
  .or("content", "file");

export const freezePost = Joi.object().keys({
  postId: generalFields.id.required(),
});
export const restorePost = Joi.object().keys({
  postId: generalFields.id.required(),
});

export const likeAndUnlike = Joi.object()
  .keys({
    commentId: generalFields.id.required(),
    postId: generalFields.id.required(),
  })
  .required();
