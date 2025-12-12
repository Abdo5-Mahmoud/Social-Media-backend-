import multer from "multer";
import fs from "node:fs";
import path from "node:path";
export const fileValidationTypes = {
  image: ["image/jpg", "image/jpeg", "image/png", "image/gif"],
  video: ["video/mp4", "video/mkv"],
  pdf: ["application/pdf", "application/json"],
};
export const uploadDiskfile = (customPath = "general", fileValidation = []) => {
  const basePath = `uploads/${customPath}`;
  const fullPath = path.resolve(`./src/${basePath}`);

  if (!fs.existsSync(fullPath)) {
    fs.mkdirSync(fullPath, { recursive: true });
  }
  const storage = multer.diskStorage({
    destination: function (req, file, cb) {
      cb(null, fullPath);
    },

    filename: (req, file, cb) => {
      //   console.log(req);
      // here we add a unique name and the path form it to the req object

      const uniqueName =
        Date.now() +
        "-" +
        Math.round(Math.random() * 1e10) +
        "-" +
        file.originalname;

      file.finalPath = `${basePath}` + "/" + uniqueName;
      cb(null, uniqueName);
    },
  });

  function fileFilter(req, file, cb) {
    if (fileValidation.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error("Invalid file type, only jpg, jpeg and png is allowed!"),
        false
      );
    }
  }

  return multer({ dest: "general", fileFilter, storage });
};
