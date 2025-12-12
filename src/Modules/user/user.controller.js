import { Router } from "express";
import {
  authentication,
  authorization,
} from "../../middleware/auth.middleware.js";
import * as profileServices from "./services/profile.service.js";
import { validation } from "../../middleware/validation.middleware.js";
import * as userValidation from "./user.validation.js";
import {
  fileValidationTypes,
  uploadDiskfile,
} from "../../utils/multer/local.multer.js";
import { uploadCloudfile } from "../../utils/multer/cloud.multer.js";
import { endPoint } from "./user.authorization.js";
const userRouter = Router();

userRouter.get("/profile", authentication(), profileServices.profile);
userRouter.get(
  "/profile/:profileId",
  authentication(),
  profileServices.shareProfile
);
userRouter.get(
  "/enableTwoStepVerification",
  authentication(),
  profileServices.enableTwoStepVerification
);
userRouter.post(
  "/updateTwoStepVerification",
  authentication(),
  validation(userValidation.twoStepVerificationValidation),
  profileServices.updateTwoStepVerification
);
userRouter.post(
  "/blockUsers",
  authentication(),
  validation(userValidation.blockUsersValidation),
  profileServices.blockUsers
);
userRouter.post(
  "/profile/local/image",
  authentication(),
  uploadDiskfile("user ", fileValidationTypes.image).single("image"),
  profileServices.updateImageLocal
);
userRouter.post(
  "/profile/cloud/image",
  authentication(),
  uploadCloudfile(fileValidationTypes.image).single("image"),
  profileServices.updateImageCloud
);
userRouter.get(
  "/profile/admin/dashboard",
  authentication(),
  authorization(endPoint.admin),
  profileServices.dashboard
);
export default userRouter;
