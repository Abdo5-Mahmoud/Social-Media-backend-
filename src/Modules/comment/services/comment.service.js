import * as dbService from "../../../DB/db.service.js";
import { commentModel } from "../../../DB/models/comment.model.js";
import { postModel } from "../../../DB/models/post.model.js";
import { roleTypes } from "../../../DB/models/user.model.js";
import { cloud } from "../../../utils/multer/cloudinary.js";
import { asyncHandler } from "../../../utils/res/error.res.js";
import { success } from "../../../utils/res/success.res.js";

// export const getAllComments = asyncHandler(async (req, res, next) => {
//   const { postId } = req.params;
//   // const { page = 1, limit = 10 } = req.query;
//   const comments = await dbService.findAll({
//     model: commentModel,
//     filter: { postId, isDeleted: { $exists: false } },
//     populate: [
//       {
//         path: "reply",
//       },
//     ],
//   });
//   return success(res, 200, {
//     message: "Done",
//     data: {
//       comments,
//     },
//   });
// });

export const createComment = asyncHandler(async (req, res, next) => {
  const { postId, commentId } = req.params;
  if (commentId) {
    const checkComment = await dbService.findOne({
      model: commentModel,
      filter: { _id: commentId, postId, isDeleted: { $exists: false } },
    });
    if (!checkComment) {
      return next(new Error("In-valid comment", { cause: 404 }));
    }
    req.body.commentId = commentId;
  }

  const post = await dbService.findOne({
    model: postModel,
    filter: { _id: postId, isDeleted: { $exists: false } },
  });
  if (!post) {
    return next(new Error("In-valid post", { cause: 404 }));
  }

  // Creation part .
  if (req.files?.length) {
    const images = [];
    for (const file of req.files) {
      const { secure_url, public_id } = await (
        await cloud()
      ).uploader.upload(file.path, {
        folder: `${process.env.APP_NAME}/user/${post.createdBy}/post/comment`,
      });
      images.push({
        secure_url,
        public_id,
      });
    }
    req.body.images = images;
  }

  const comment = await dbService.create({
    model: commentModel,
    data: { ...req.body, createdBy: req.user._id, postId },
  });

  return success(res, 201, {
    message: "Comment Created Successfully",
    data: {
      comment,
    },
  });
});

// export const replyOnComment = asyncHandler(async (req, res, next) => {
//   const { commentId } = req.params;

//   const comment = await dbService.findOne({
//     model: commentModel,
//     filter: { _id: commentId, isDeleted: { $exists: false } },
//   });
//   if (!post) {
//     return next(new Error("In-valid post", { cause: 404 }));
//   }

//   // Creation part .
//   if (req.files?.length) {
//     const images = [];
//     for (const file of req.files) {
//       const { secure_url, public_id } = await (
//         await cloud()
//       ).uploader.upload(file.path, {
//         folder: `${process.env.APP_NAME}/user/${post.createdBy}/post/comment`,
//       });
//       images.push({
//         secure_url,
//         public_id,
//       });
//     }
//     req.body.images = images;
//   }

//   await dbService.create({
//     model: commentModel,
//     data: { ...req.body, createdBy: req.user._id, postId },
//   });
//   await dbService.findOneAndUpdate({
//     model: postModel,
//     filter: { _id: postId, isDeleted: { $exists: false } },
//     data: {
//       $push: {
//         comments: comment.id,
//       },
//     },
//   });
//   return success(res, 201, {
//     message: "Comment Created Successfully",
//     data: {
//       comment,
//     },
//   });
// });

export const updateComment = asyncHandler(async (req, res, next) => {
  const { postId, commentId } = req.params;

  const comment = await dbService.findOne({
    model: commentModel,
    filter: { _id: commentId, isDeleted: { $exists: false } },
    populate: [
      {
        path: "postId",
      },
    ],
  });
  if (!comment || !comment.postId.isDeleted) {
    return next(new Error("In-valid post", { cause: 404 }));
  }

  // Creation part .
  if (req.files?.length) {
    const images = [];
    for (const file of req.files) {
      const { secure_url, public_id } = await (
        await cloud()
      ).uploader.upload(file.path, {
        folder: `${process.env.APP_NAME}/user/${comment.postId.createdBy}/post/comment`,
      });
      images.push({
        secure_url,
        public_id,
      });
    }
    req.body.images = images;
  }
  const savedComment = await dbService.findOneAndUpdate({
    model: commentModel,
    filter: {
      _id: commentId,
      isDeleted: { $exists: false },
      createdBy: req.user._id,
      postId,
    },
    data: { ...req.body },
    options: { new: true },
  });

  return success(res, 200, {
    message: "Comment Updated Successfully",
    data: {
      comment: savedComment,
    },
  });
});

export const likeAndUnlike = asyncHandler(async (req, res, next) => {
  const { action = "like" } = req.body;
  const data =
    action.toLowerCase() === "like"
      ? {
          $addToSet: {
            likes: req.user._id,
          },
        }
      : {
          $pull: {
            likes: req.user._id,
          },
        };

  const comment = await dbService.findOneAndUpdate({
    model: commentModel,
    filter: { _id: req.params.commentId },
    data,
  });
  return comment
    ? success(res, 200, {
        message: "Done",
      })
    : next(new Error("Post Not Found", 404));
});

export const freezeComemnt = asyncHandler(async (req, res, next) => {
  const { postId, commentId } = req.params;

  const comment = await dbService.findOne({
    model: commentModel,
    filter: { _id: commentId, isDeleted: { $exists: false }, postId },
    populate: [
      {
        path: "postId",
      },
    ],
  });
  if (
    !comment ||
    (req.user.role != roleTypes.admin &&
      req.user._id.toString() != comment.createdBy &&
      req.user._id.toString() != comment.postId.createdBy)
  ) {
    return next(new Error("You are not authorized", { cause: 400 }));
  }
  // console.log(comment);

  const savedComment = await dbService.findOneAndUpdate({
    model: commentModel,
    filter: {
      _id: commentId,
      postId,
      isDeleted: { $exists: false },
    },
    data: { $set: { isDeleted: Date.now(), deletedBy: req.user._id } },
    options: { new: true },
  });
  console.log(savedComment);

  return success(res, 200, {
    message: "Comment Freezed ",
    data: {
      comment: savedComment,
    },
  });
});

export const unFreeze = asyncHandler(async (req, res, next) => {
  const { postId, commentId } = req.params;

  const savedComment = await dbService.findOneAndUpdate({
    model: commentModel,
    filter: {
      _id: commentId,
      postId,
      isDeleted: { $exists: true },
      deletedBy: req.user._id,
    },
    data: { $unset: { isDeleted: 1, deletedBy: 1 } },
    options: { new: true },
  });
  console.log(savedComment);

  return success(res, 200, {
    message: "Comment Restored",
    data: {
      comment: savedComment,
    },
  });
});
