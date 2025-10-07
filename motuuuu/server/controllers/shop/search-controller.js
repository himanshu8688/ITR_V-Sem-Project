const Product = require("../../models/Product");

const searchProducts = async (req, res) => {
  try {
    const { keyword } = req.params;

    if (!keyword || typeof keyword !== "string" || keyword.trim().length < 2) {
      return res.status(400).json({
        success: false,
        message: "Keyword is required and must be a non-empty string.",
      });
    }

    const trimmedKeyword = keyword.trim();
    const regEx = new RegExp(trimmedKeyword, "i"); // case-insensitive

    const searchQuery = {
      $or: [
        { title: regEx },
        { description: regEx },
        { category: regEx },
        { brand: regEx },
      ],
    };

    const results = await Product.find(searchQuery);

    res.status(200).json({
      success: true,
      data: results,
    });
  } catch (error) {
    console.error("Search Error:", error);
    res.status(500).json({
      success: false,
      message: "Something went wrong while searching.",
    });
  }
};

module.exports = { searchProducts };
