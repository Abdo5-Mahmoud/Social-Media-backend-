import { Router } from "express";
import * as commentServices from "./services/comment.service.js";
import { uploadCloudfile } from "../../utils/multer/cloud.multer.js";
import {
  authentication,
  authorization,
} from "../../middleware/auth.middleware.js";
import { fileValidationTypes } from "../../utils/multer/local.multer.js";
import { validation } from "../../middleware/validation.middleware.js";
import { endPoint } from "./comment.autherization.endpoint.js";
import * as commentValidation from "./comment.validation.js";
const commentRouter = Router({ mergeParams: true });

// commentRouter.get(
//   "/",
//   authentication(),
//   commentServices.getAllComments
// );
commentRouter.post(
  "/:commentId?",
  authentication(),
  authorization(endPoint.create),
  uploadCloudfile(fileValidationTypes.image).array("file", 3),
  validation(commentValidation.createComment),
  commentServices.createComment
);
commentRouter.patch(
  "/:commentId",
  authentication(),
  authorization(endPoint.update),
  uploadCloudfile(fileValidationTypes.image).array("file", 3),
  validation(commentValidation.updateComment),
  commentServices.updateComment
);
commentRouter.patch(
  "/:commentId/likeAndUnlikeComment",
  authentication(),
  authorization(endPoint.update),
  validation(commentValidation.likeAndUnlike),
  commentServices.likeAndUnlike
);
commentRouter.delete(
  "/:commentId/freezeComment",
  authentication(),
  authorization(endPoint.update),
  validation(commentValidation.likeAndUnlike),
  commentServices.freezeComemnt
);
commentRouter.patch(
  "/:commentId/unFreezeComment",
  authentication(),
  authorization(endPoint.update),
  validation(commentValidation.likeAndUnlike),
  commentServices.unFreeze
);
export default commentRouter;
