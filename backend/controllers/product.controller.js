import Redis from "ioredis";
import Product from "../models/product.model.js";
export const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find({});
    } catch (error) {
    }
};

export const getFeaturedAllProducts = async (req, res) => {
    try {
        let featuredProducts = await Redis.get("featured_Products");
        if (featuredProducts) {
            return res.json(JSON.parse(featuredProducts));
        }
        featuredProducts = await Product.find({ isFeatured: true });

        if(!featuredProducts){
            return res.status(404).json({ message: "No featured products found" });
        }
        await Redis.set("featured_Products", JSON.stringify(featuredProducts), "EX", 3600);
        return res.json(featuredProducts);
    } catch (error) {
        console.error("Error fetching featured products:", error);
        return res.status(500).json({ message: "Server Error" });
    }
};

export const createProduct = async (req, res) => {

    try {
        const { name, price, description } = req.body;

        let cloudinaryResponse=null;

        if(Image){
            cloudinaryResponse = await cloudinary.uploader.upload(Image, {
                folder: "products",
            }); 
        }
        const product = new Product.create({
            name,
            price,
            description,
            imageUrl: cloudinaryResponse ? cloudinaryResponse.secure_url : null,
        });
        res.status(201).json(product);
    } catch (error) {
        console.error("Error creating product:", error);
        res.status(500).json({ message: "Server Error" });
    }

    
};

export const deleteProduct = async (req, res) => {
    try {
        const product =await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ message: "Product not found" });
        }
        if(Product.image){
            const publicId=Product.image.split("/").pop().split(".")[0];
            try{
                await cloudinary.uploader.destroy(`products/${publicId}`);
                console.log("Image deleted from Cloudinary");
            }catch(error){
                console.error("Error deleting image from Cloudinary:",error);   

            }
        }
        await product.findByIdAndDelete(req.params.id);
    } catch (error) {
        console.error("Error deleting product:", error);
        res.status(500).json({ message: "Server Error" });
    }   
    res.status(200).json({ message: "Product deleted successfully" });
};

export const getRecommendedAllProducts = async (req, res) => {
    try {
        const products =await Product.aggregate([
            { $sample: { size: 3 } },
        {
            $project: {
                _id: 1,
                name: 1,
                price: 1,
                description: 1,
                image: 1
            }
        }
        ]);
        res.json(products);
    } catch (error) {
        console.error("Error fetching recommended products:", error);
        res.status(500).json({ message: "Server Error" });
    }   

};

export const getProductsByCategory = async (req, res) => {
    const category = req.params.category;
    try {
        const products = await Product.find({ category});
        res.json(products);
    } catch (error) {
        console.error("Error fetching products by category:", error.message);
        res.status(500).json({ message: "Server Error" ,error: error.message});
    }       

};

export const ToggleFeaturedProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if(product){
            product.isFeatured = !product.isFeatured;
            const updatedProduct = await product.save();
            await updateRedisCacheForFeaturedProducts();
            return res.json(updatedProduct);
        }else{
            return res.status(404).json({ message: "Product not found" });  

        }
    } catch (error) {
        console.error("Error toggling featured status:", error);
        res.status(500).json({ message: "Server Error" });
    }
};

async function updateRedisCacheForFeaturedProducts() {
    try {
        const featuredProducts = await Product.find({ isFeatured: true }).lean();
        await Redis.set("featured_Products", JSON.stringify(featuredProducts));
    } catch (error) {
        console.error("Error updating Redis cache for featured products:", error);
    }   
}


