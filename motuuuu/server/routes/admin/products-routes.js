const express = require("express");
const {
  handleImageUpload,
  addProduct,
  editProduct,
  fetchAllProducts,
  deleteProduct,
  uploadProductsCSV, // 👈 Add this
} = require("../../controllers/admin/products-controller");

const { upload } = require("../../helpers/cloudinary");
const multer = require("multer");
const csvUpload = multer({ storage: multer.memoryStorage() });

const router = express.Router();

router.post("/upload-image", upload.single("my_file"), handleImageUpload);
router.post("/add", addProduct);
router.put("/edit/:id", editProduct);
router.delete("/delete/:id", deleteProduct);
router.get("/get", fetchAllProducts);

// 👇 New route for CSV Upload
router.post("/upload-csv", csvUpload.single("csvFile"), uploadProductsCSV);

module.exports = router;
