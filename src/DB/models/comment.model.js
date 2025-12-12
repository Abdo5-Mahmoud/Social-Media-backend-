import mongoose, { model, Schema, Types } from "mongoose";

const commentSchema = new Schema(
  {
    content: {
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
    postId: {
      type: Types.ObjectId,
      ref: "Post",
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
    commentId: { type: Types.ObjectId, ref: "Comment" },
    isDeleted: Date,
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);
commentSchema.virtual("reply", {
  localField: "_id",
  foreignField: "commentId",
  ref: "Comment",
});
export const commentModel =
  mongoose.model.Comment || model("Comment", commentSchema);
