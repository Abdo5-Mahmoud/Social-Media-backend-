import mongoose from "mongoose";

const connectDB = async () => {
  return await mongoose
    .connect(process.env.MONGODB_URI)
    .then((res) => {
      console.log("Connected to MongoDB");
    })
    .catch((err) => {
      console.log("Connected to MongoDB", { err: err.message });
    });
};

export default connectDB;
 