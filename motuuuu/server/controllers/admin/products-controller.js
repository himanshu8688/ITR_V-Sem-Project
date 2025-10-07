const { imageUploadUtil } = require("../../helpers/cloudinary");
const Product = require("../../models/Product");
const csv = require("csvtojson");

// Upload a single image (already present)
const handleImageUpload = async (req, res) => {
  try {
    const b64 = Buffer.from(req.file.buffer).toString("base64");
    const url = "data:" + req.file.mimetype + ";base64," + b64;
    const result = await imageUploadUtil(url);

    res.json({ success: true, result });
  } catch (error) {
    console.log(error);
    res.json({ success: false, message: "Error occurred" });
  }
};

// Add one product (already present)
const addProduct = async (req, res) => {
  try {
    const {
      image,
      title,
      description,
      category,
      brand,
      price,
      salePrice,
      totalStock,
      averageReview,
    } = req.body;

    const newlyCreatedProduct = new Product({
      image,
      title,
      description,
      category,
      brand,
      price,
      salePrice,
      totalStock,
      averageReview,
    });

    await newlyCreatedProduct.save();
    res.status(201).json({ success: true, data: newlyCreatedProduct });
  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};

// Fetch all
const fetchAllProducts = async (req, res) => {
  try {
    const listOfProducts = await Product.find({});
    res.status(200).json({ success: true, data: listOfProducts });
  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};

// Edit
const editProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    const {
      image,
      title,
      description,
      category,
      brand,
      price,
      salePrice,
      totalStock,
      averageReview,
    } = req.body;

    product.title = title || product.title;
    product.description = description || product.description;
    product.category = category || product.category;
    product.brand = brand || product.brand;
    product.price = price === "" ? 0 : price || product.price;
    product.salePrice = salePrice === "" ? 0 : salePrice || product.salePrice;
    product.totalStock = totalStock || product.totalStock;
    product.image = image || product.image;
    product.averageReview = averageReview || product.averageReview;

    await product.save();
    res.status(200).json({ success: true, data: product });
  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};

// Delete
const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findByIdAndDelete(id);

    if (!product) return res.status(404).json({ success: false, message: "Product not found" });

    res.status(200).json({ success: true, message: "Product deleted successfully" });
  } catch (e) {
    console.log(e);
    res.status(500).json({ success: false, message: "Error occurred" });
  }
};

// BULK CSV Upload
const uploadProductsCSV = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: "CSV file is required" });
    }

    const csvBuffer = req.file.buffer.toString();
    const jsonArray = await csv().fromString(csvBuffer);

    const invalidRows = [];
    const validProducts = [];

    for (let i = 0; i < jsonArray.length; i++) {
      const row = jsonArray[i];
      if (!row.title || !row.price || !row.description || !row.category || !row.image) {
        invalidRows.push({ index: i + 1, row });
      } else {
        validProducts.push({
          title: row.title,
          price: Number(row.price),
          description: row.description,
          category: row.category,
          brand: row.brand || "",
          image: row.image,
          salePrice: row.salePrice ? Number(row.salePrice) : 0,
          totalStock: row.totalStock ? Number(row.totalStock) : 0,
          averageReview: 0,
        });
      }
    }

    if (invalidRows.length > 0) {
      return res.status(400).json({
        success: false,
        message: "Some rows are invalid",
        invalidRows,
      });
    }

    await Product.insertMany(validProducts);

    return res.status(201).json({
      success: true,
      message: `${validProducts.length} products uploaded successfully`,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
};

module.exports = {
  handleImageUpload,
  addProduct,
  fetchAllProducts,
  editProduct,
  deleteProduct,
  uploadProductsCSV, // 👈 ADD this
};  