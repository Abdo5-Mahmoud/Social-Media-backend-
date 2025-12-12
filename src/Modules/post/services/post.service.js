import { asyncHandler } from "../../../utils/res/error.res.js";
import { success } from "../../../utils/res/success.res.js";
import * as dbService from "../../../DB/db.service.js";
import { postModel } from "../../../DB/models/post.model.js";
import { cloud } from "../../../utils/multer/cloudinary.js";
import { roleTypes, userModel } from "../../../DB/models/user.model.js";
import { populate } from "dotenv";
import { paginate } from "../../../utils/pagination.js";

const populateList = [
  { path: "createdBy", select: "username image" },
  { path: "likes", select: "username image" },
  { path: "tags", select: "username image" },
  {
    path: "comments",
    match: { commentId: { $exists: false } },
    populate: [
      {
        match: { commentId: { $exists: false } },
        path: "reply",
        populate: [
          {
            match: { commentId: { $exists: false } },
            path: "reply",
          },
        ],
      },
    ],
  }, // if we don't use this we use the child-parent method by using the cursor
  // i use the virtual method instead of this
];
export const getAllPosts = asyncHandler(async (req, res, next) => {
  const posts = await dbService.findAll({
    model: postModel,
    filter: { isDeleted: { $exists: false } },
    populate: populateList, // this called parent-child method
  });

  // const post = await cloud.uploader.upload(req.file.path);
  return success(res, 200, {
    message: "Done",
    data: {
      posts,
    },
  });
});

export const PostsPagination = asyncHandler(async (req, res, next) => {
  const { page = 1, size = 10 } = req.query;
  // const skip = parseInt((page > 0 ? page - 1 : 0) * (size > 0 ? size : 10));
  // const count = await postModel.find().countDocuments();
  // const posts = await dbService.findAll({
  //   model: postModel,
  //   filter: { isDeleted: { $exists: false } },
  //   skip,
  //   limit: size,
  // });
  const data = await paginate({
    page,
    size,
    model: postModel,
    filter: { isDeleted: { $exists: false } },
    populate: populateList,
  });
  success(res, 200, {
    message: "Done",
    data,
  });
});

export const getAllPublicPostsForUser = asyncHandler(async (req, res, next) => {
  const posts = await dbService.findAll({
    model: userModel,
    filter: {
      isDeleted: { $exists: false },
      createdBy: req.user._id,
      state: "public",
    },
    populate: populateList, // this called parent-child method
  });

  // const post = await cloud.uploader.upload(req.file.path);
  return success(res, 200, {
    message: "Done",
    data: {
      posts,
    },
  });
});

export const getAllPublicPostsForUserFriends = asyncHandler(
  async (req, res, next) => {
    const allPosts = [];
    for (let userFriend of req.user.friends) {
      const posts = await dbService.findAll({
        model: postModel,
        filter: {
          isDeleted: { $exists: false },
          createdBy: userFriend.user._id,
          state: "public",
        },
        populate: populateList, // this called parent-child method
      });
      allPosts.push({ user: userFriend.username, posts });
    }

    return success(res, 200, {
      message: "Done",
      data: {
        allPosts,
      },
    });
  }
);

export const postForSpecificUsers = asyncHandler(async (req, res, next) => {
  const { users } = req.body; // we get them as array or object
  const allPosts = [];
  for (let person of users) {
    const posts = await dbService.findAll({
      model: postModel,
      filter: {
        isDeleted: { $exists: false },
        createdBy: person,
        state: "public",
      },
      populate: populateList, // this called parent-child method
    });
    allPosts.push({ posts });
  }

  return success(res, 200, {
    message: "Done",
    data: {
      allPosts,
    },
  });
});

export const createPost = asyncHandler(async (req, res, next) => {
  // const { bio, image } = req.body;s
  const images = [];

  if (req.files) {
    for (const file of req.files) {
      const { secure_url, public_id } = await (
        await cloud()
      ).uploader.upload(file.path, { folder: "posts" });
      images.push({
        secure_url,
        public_id,
      });
    }
    req.body.images = images;
  }

  const post = await dbService.create({
    model: postModel,
    data: { ...req.body, createdBy: req.user._id },
  });

  // const post = await cloud.uploader.upload(req.file.path);
  return success(res, 201, {
    message: "Post Created Successfully",
    data: {
      post,
    },
  });
});

export const updatePost = asyncHandler(async (req, res, next) => {
  const { postId } = req.params;
  const { bio } = req.body;

  if (req.files?.length) {
    for (const file of req.files) {
      const { secure_url, public_id } = await (
        await cloud()
      ).uploader.upload(file.path, { folder: "posts" });
      images.push({
        secure_url,
        public_id,
      });
    }
    req.body.images = images;
  }

  const post = await dbService.findOneAndUpdate({
    model: postModel,
    filter: {
      _id: postId,
      isDeleted: { $exists: false },
      createdBy: req.user._id,
    },
    data: {
      ...req.body,
    },
    options: {
      new: true,
    },
  });
  return post
    ? success(res, 200, {
        message: "Post Updated Successfully",
        data: {
          post,
        },
      })
    : next(new Error("Post Not Found", { cause: 404 }));
});

export const freezePost = asyncHandler(async (req, res, next) => {
  const { postId } = req.params;
  const haveAutherity =
    req.user.role === roleTypes.admin ? {} : { createdBy: req.user._id };
  const post = await postModel.findOneAndUpdate(
    {
      _id: postId,
      isDeleted: { $exists: false },
      ...haveAutherity,
    },
    { isDeleted: Date.now(), deletedBy: req.user._id }
  );
  // const post = await dbService.findOneAndUpdate({
  //   model: postModel,
  //   filter: {},
  //   data: {},
  //   options: {
  //     new: true,
  //   },
  // });
  return post
    ? success(res, 200, {
        message: "Post deleted",
      })
    : next(new Error("Post Not Found", { cause: 404 }));
});
export const restorePost = asyncHandler(async (req, res, next) => {
  const { postId } = req.params;

  const post = await dbService.findOneAndUpdate({
    model: postModel,
    filter: {
      _id: postId,
      isDeleted: { $exists: true },
      deletedBy: req.user._id,
    },
    data: {
      $unset: {
        isDeleted: 1,
        deletedBy: 1,
      },
    },
    options: {
      new: true,
    },
  });
  return post
    ? success(res, 200, {
        message: "Post restored",
      })
    : next(new Error("Post Not Found or not deleted", { cause: 404 }));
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
  const post = await dbService.findOneAndUpdate({
    model: postModel,
    filter: { _id: req.params.postId },
    data,
  });
  return post
    ? success(res, 200, {
        message: "Done",
      })
    : next(new Error("Post Not Found", { cause: 404 }));
});

export const undoPost = asyncHandler(async (req, res, next) => {
  const post = await dbService.findOne({
    model: postModel,
    filter: { _id: req.params.postId, isDeleted: { $exists: false } },
  });
  if (!post) {
    return next(new Error("Post Not Found", { cause: 404 }));
  }
  console.log(new Date(post.createdAt).getTime());
  console.log(Date.now());

  // our condition is the user can undo the post only if the post is created in less than 2 minutes
  const checkTowMinutes =
    Date.now() - new Date(post.createdAt).getTime() < 120000;
  console.log(checkTowMinutes);

  if (!checkTowMinutes) {
    return next(new Error("You can't undo this post", { cause: 400 }));
  }

  await dbService.findByIdAndUpdate({
    model: postModel,
    id: req.params.postId,
    data: {
      isDeleted: Date.now(),
    },
  });

  return success(res, 200, {
    message: "Done",
  });
});

export const archivePost = asyncHandler(async (req, res, next) => {
  const post = await dbService.findOne({
    model: postModel,
    filter: {
      _id: req.params.postId,
      isDeleted: { $exists: false },
      archived: { $exists: false },
    },
  });
  if (!post) {
    return next(new Error("Post Not Found", { cause: 404 }));
  }
  console.log(new Date(post.createdAt).getTime());
  console.log(Date.now());

  // our condition is the user can archive the post only if the post is created in less than 24 hours
  const checkTimeWithCondition =
    Date.now() - new Date(post.createdAt).getTime() > 86400000;
  console.log(checkTimeWithCondition);

  if (!checkTimeWithCondition) {
    return next(
      new Error(
        "The post can't be archived within 24h from it's craetion time",
        { cause: 400 }
      )
    );
  }

  await dbService.findByIdAndUpdate({
    model: postModel,
    id: req.params.postId,
    data: {
      archived: true,
    },
  });

  return success(res, 200, {
    message: "Done",
  });
});
