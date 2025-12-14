import express from 'express';
import { getAllProducts, getFeaturedAllProducts,getProductsByCategory,getRecommendedAllProducts,createProduct,ToggleFeaturedProduct,deleteProduct } from '../controllers/product.controller.js';
import { protectRoute } from '../middleware/auth.middleware.js';
import { adminRoute } from '../middleware/auth.middleware.js';  // ✅ FIXED

const router = express.Router();

router.get('/', protectRoute, adminRoute, getAllProducts);
router.get("/featured", getFeaturedAllProducts);
router.get("/category/:category", getProductsByCategory);
router.get ("/recommended", getRecommendedAllProducts);
router.post("/", protectRoute, adminRoute, createProduct); 
router.patch("/:id", protectRoute, adminRoute, ToggleFeaturedProduct);
router.delete("/:id", protectRoute, adminRoute, deleteProduct);
export default router;
   