import * as dbServices from "../../../DB/db.service.js";
import { postModel } from "../../../DB/models/post.model.js";
import { userModel } from "../../../DB/models/user.model.js";
import {
  emailEvent,
  sendViewdProfileMessage,
} from "../../../utils/events/email.events.js";
import { cloud } from "../../../utils/multer/cloudinary.js";
import { asyncHandler } from "../../../utils/res/error.res.js";
import { success } from "../../../utils/res/success.res.js";
import { compareHash } from "../../../utils/security/hash.security.js";

export const profile = asyncHandler(async (req, res, next) => {
  return success(res, 200, { user: req.user, message: "profile" });
});

export const shareProfile = asyncHandler(async (req, res, next) => {
  const { profileId } = req.params;

  const user = await dbServices.findOne({
    model: userModel,
    filter: { _id: profileId },
  });
  const { username, email, role, gender, coverImage } = user;
  if (!user) return next(new Error("Profile not found", { cause: 404 }));

  if (req.user._id.toString() === profileId) {
    return success(res, 200, { username, email, role, gender, coverImage });
  }

  // check if the target is blocking the current user
  const isBlocke = user.blockedUsers.find((mail) => mail == req.user.email);

  if (isBlocke) {
    return next(new Error("You are blocked by this user", { cause: 403 }));
  }

  // update the user data before pushing it to the db the viewres array and check the count of the num of viewing the profile for each user

  const viewrs = user.viewers || [];
  if (viewrs.length > 4) {
    viewrs.splice(0, 1);
  }
  const userViewrs = viewrs.find(
    (user) => user.userId == req.user._id.toString()
  );
  if (userViewrs) {
    if (userViewrs.count === 5) {
      sendViewdProfileMessage.emit("send email", {
        user,
        userViewrs,
        username: req.user.username,
      });
    }
    userViewrs.time.push(Date.now().toExponential());
    userViewrs.count = userViewrs.time.length;
    await user.save();
  } else {
    const newUpdate = await dbServices.updateOne({
      model: userModel,
      filter: { _id: profileId },
      data: {
        $push: {
          viewers: {
            userId: req.user._id.toString(),
            time: Date.now(),
            count: 1,
          },
        },
      },
      options: { new: true },
    });
  }
  return success(res, 200, { username, email, role, gender, coverImage });
});

export const enableTwoStepVerification = asyncHandler(
  async (req, res, next) => {
    const user = req.user;
    if (user.enableTwoStepVerification) {
      return next(
        new Error("Two step verification already enabled", { cause: 400 })
      );
    }
    if (user.otpTimer > Date.now()) {
      return next(
        new Error("Please wait 5 minute to resend code", { cause: 400 })
      );
    }
    emailEvent.emit("twoStepVerification", { email: user.email });
    success(res, 200, { message: "please check your email" });
  }
);

export const updateTwoStepVerification = asyncHandler(
  async (req, res, next) => {
    const { code } = req.body;
    const user = req.user;
    if (
      !compareHash({ plaintText: code, hashValue: user.twoStepVerificationOtp })
    ) {
      return next(new Error("Invalid code", { cause: 400 }));
    }
    await dbServices.updateOne({
      model: userModel,
      filter: { email: user.email },
      data: {
        towStepVerification: true,
        changeCridentialTime: Date.now(),
        $unset: { confirmEmailOtp: 1, otpExp: 0, otpCounter: 0, otpTimer: 0 },
      },
    });

    await user.save();
    success(res, 200, { message: "Two step verification enabled" });
  }
);

export const blockUsers = asyncHandler(async (req, res, next) => {
  const { email } = req.body;
  const user = req.user;

  if (!user) return next(new Error("User not found", { cause: 404 }));
  //   console.log(['asdf',5,2,3,1].find(user));

  if (user.blockedUsers.find((emails) => emails === email)) {
    return next(new Error("User already blocked", { cause: 400 }));
  }
  user.blockedUsers.push(email);
  await user.save();
  success(res, 200, { message: "User blocked" });
});

export const updateImageLocal = asyncHandler(async (req, res, next) => {
  const user = await dbServices.findByIdAndUpdate({
    model: userModel,
    id: req.user._id,
    data: { image: req.file.finalPath },
    opptions: { new: true },
  });
  return success(res, 200, { message: "Image updated", file: req.file, user });
});

export const updateImageCloud = asyncHandler(async (req, res, next) => {
  const { secure_url, public_id } = (await cloud()).uploader.upload(
    req.file.path,
    {
      folder: "user",
    }
  );

  if (req.user.image?.public_id) {
    await cloud.uploader.destroy(req.user.image.public_id);
  }

  await dbServices.updateOne({
    model: userModel,
    filter: { _id: req.user._id },
    data: { image: { secure_url, public_id } },
  });
  return success(res, 200, {
    message: "Image updated",
    file: req.file,
  });
});

export const dashboard = asyncHandler(async (req, res, next) => {
  // const users = await dbServices.findAll({
  //   model: userModel,
  //   filter: {},
  // });
  // const posts = await dbServices.findAll({
  //   model: postModel,
  //   filter: {},
  // });
  const data = await Promise.allSettled([
    dbServices.findAll({
      model: userModel,
      filter: {},
    }),
    dbServices.findAll({
      model: postModel,
      filter: {},
    }),
  ]);
  return success(res, 200, { data });
});
