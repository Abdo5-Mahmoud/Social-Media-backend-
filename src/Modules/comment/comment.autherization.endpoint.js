import { roleTypes } from "../../DB/models/user.model.js";

export const endPoint = {
  create: [roleTypes.user],
  update: [roleTypes.user],
  freeze: [roleTypes.user, roleTypes.admin],
  likeAndUnlike: [roleTypes.user],
};
