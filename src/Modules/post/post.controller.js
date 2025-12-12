import { Router } from "express";
import {
  authentication,
  authorization,
} from "../../middleware/auth.middleware.js";
import * as postServices from "./services/post.service.js";
import { endPoint } from "./post.autherization.endpoint.js";
import { uploadCloudfile } from "../../utils/multer/cloud.multer.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as postValidation from "./post.validation.js";
import { fileValidationTypes } from "../../utils/multer/local.multer.js";
import commentRouter from "../comment/comment.controller.js";
const postRouter = Router();
postRouter.use("/:postId/comment", commentRouter);

postRouter.get("/", authentication(), postServices.getAllPosts);

postRouter.get(
  "/getPublicPosts",
  authentication(),
  postServices.getAllPublicPostsForUser
);

postRouter.get(
  "/userFriendsPublicPosts",
  authentication(),
  postServices.getAllPublicPostsForUser
);

postRouter.get(
  "/postsForSpecificUsers",
  authentication(),
  validation(postValidation.specificUsers),
  postServices.postForSpecificUsers
);
postRouter.get(
  "/pagination",
  // authentication(),
  postServices.PostsPagination
);

postRouter.post(
  "/",
  authentication(),
  authorization(endPoint.createPost),
  uploadCloudfile(fileValidationTypes.image).array("file", 3),
  validation(postValidation.createPostValidation),
  postServices.createPost
);

postRouter.patch(
  "/:postId",
  authentication(),
  authorization(endPoint.updatePost),
  uploadCloudfile(fileValidationTypes.image).array("image", 3),
  validation(postValidation.updatePost),
  postServices.updatePost
);

postRouter.delete(
  "/:postId",
  authentication(),
  authorization(endPoint.freezePost),
  validation(postValidation.freezePost),
  postServices.freezePost
);

postRouter.patch(
  "/restore/:postId",
  authentication(),
  authorization(endPoint.freezePost),
  validation(postValidation.restorePost),
  postServices.restorePost
);

postRouter.patch(
  "/:postId/likeAndUnlikePost",
  authentication(),
  authorization(endPoint.likeAndUnlike),
  validation(postValidation.likeAndUnlike),
  postServices.likeAndUnlike
);

postRouter.delete(
  "/undoPost/:postId",
  authentication(),
  authorization(endPoint.undoPost),
  validation(postValidation.undoPost),
  postServices.undoPost
);

postRouter.patch(
  "/archivePost/:postId",
  authentication(),
  authorization(endPoint.archivePost),
  validation(postValidation.archivePost),
  postServices.archivePost
);
export default postRouter;
