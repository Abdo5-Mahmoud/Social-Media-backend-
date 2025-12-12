import { roleTypes } from "../../DB/models/user.model.js";

export const endPoint = {
  getAllPosts: [roleTypes.user, roleTypes.admin],
  createPost: [roleTypes.user, roleTypes.admin],
  likePost: [roleTypes.user, roleTypes.admin],
  updatePost: [roleTypes.user, roleTypes.admin],
  freezePost: [roleTypes.user, roleTypes.admin],
  undoPost: [roleTypes.user, roleTypes.admin],
  archivePost: [roleTypes.user, roleTypes.admin],
  likeAndUnlike: [roleTypes.user],
};
