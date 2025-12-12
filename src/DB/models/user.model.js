import mongoose, { model, Schema, Types } from "mongoose";
export const genderTypes = {
  male: "male",
  female: "female",
};
export const roleTypes = {
  user: "user",
  admin: "admin",
};
export const providersTypes = {
  google: "google",
  system: "system",
};

const userSchema = new Schema(
  {
    // lastName: {
    //   type: String,
    //   required: true,
    //   minlength: 3,
    //   maxlength: 30,
    // },
    // firstName: {
    //   type: String,
    //   required: true,
    //   minlength: 3,
    //   maxlength: 30,
    // },
    username: {
      type: String,
      required: true,
      minlength: 3,
      maxlength: 30,
    },
    email: {
      type: String,
      required: true,
      unique: true,
    },
    confirmEmailOtp: String,
    otpTimer: Date,
    otpExp: Date,
    otpCounter: {
      type: Number,
      default: 0,
    },

    password: {
      type: String,
    },
    forgetPasswordOtp: String,

    phone: String,
    address: String,
    image: { secure_url: String, public_id: String },
    coverImage: [String],
    role: {
      type: String,
      enum: Object.values(roleTypes),
      default: roleTypes.user,
    },
    provider: {
      type: String,
      enum: Object.values(providersTypes),
      default: providersTypes.system,
    },
    gender: {
      type: String,
      enum: Object.values(genderTypes),
      default: genderTypes.male,
    },

    confirmEmail: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
    },
    changeCridentialTime: {
      type: Date,
      default: Date.now(),
    },
    viewers: [
      {
        userId: { type: Types.ObjectId, ref: "User" },
        time: [{ type: Date, default: Date.now().toLocaleString() }],
        count: Number,
      },
    ],
    towStepVerification: {
      type: Boolean,
      default: false,
    },
    twoStepVerificationOtp: String,
    blockedUsers: [String],
    friends: [
      {
        type: Types.ObjectId,
        ref: "User",
      },
    ],
  },
  { timestamps: true, toObject: { virtuals: true }, toJSON: { virtuals: true } }
);

// userSchema
//   .virtual("username")
//   .set(function (value) {
//     // console.log(value);

//     this.firstName = value.split(" ")[0];
//     this.lastName = value.split(" ")[1];
//   })
//   .get(function () {
//     return `${this.firstName} ${this.lastName}`;
//   });

export const userModel = mongoose.model.User || model("User", userSchema);
