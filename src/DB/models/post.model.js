import mongoose, { model, Schema, Types } from "mongoose";
import { commentModel } from "./comment.model.js";

const postSchema = new Schema(
  {
    bio: {
      type: String,
      required: function (data) {
        return data?.images?.length ? false : true;
      },
      minlength: 3,
      maxlength: 20000,
      trim: true,
    },
    images: [{ secure_url: String, public_id: String }],

    createdBy: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    deletedBy: {
      type: Types.ObjectId,
      ref: "User",
    },
    likes: [
      {
        type: Types.ObjectId,
        ref: "User",
      },
    ],

    tags: [
      {
        type: Types.ObjectId,
        ref: "User",
      },
    ],
    archived: Boolean,

    isDeleted: Date,
    state: {
      type: String,
      enum: ["public", "onlyFriends"],
      default: "public",
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

postSchema.virtual("comments", {
  localField: "_id",
  foreignField: "postId",
  ref: "Comment",
});
postSchema.pre("findOneAndUpdate", { query: true }, async function (next) {
  if (this.getUpdate().isDeleted) {
    await commentModel.updateMany(
      { postId: this.getQuery()._id },
      { isDeleted: Date.now(), deletedBy: this.getUpdate().deletedBy }
    );
  }
  next();
});

export const postModel = mongoose.model.Post || model("Post", postSchema);
