const router = require('express').Router();
const productController = require("../controllers/product_controller");

router.post("/create",productController.createProduct);
router.get("/get",productController.getProducts);
router.delete("/delete/:id",productController.deleteProduct);
router.put("/update",productController.updateProduct);
module.exports = router;