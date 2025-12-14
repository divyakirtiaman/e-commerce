import Product from "../models/product.model.js";

/**
 * GET CART PRODUCTS
 */
export const getCartProducts = async (req, res) => {
    try {
        const products = await Product.find({ _id: { $in: req.user.cartItems.map(i => i.id) } });

        const cartItems = products.map(product => {
            const item = req.user.cartItems.find(i => i.id.toString() === product._id.toString());

            return {
                ...product.toObject(),
                quantity: item.quantity
            };
        });

        res.json(cartItems);
    } catch (error) {
        console.error("Error fetching cart products:", error);
        res.status(500).json({ message: "Server Error" });
    }
};



/**
 * ADD TO CART
 */
export const addToCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const user = req.user;

        const existingItem = user.cartItems.find(item => item.id.toString() === productId);

        if (existingItem) {
            existingItem.quantity += 1;
        } else {
            user.cartItems.push({ id: productId, quantity: 1 });
        }

        await user.save();
        res.status(200).json({ message: "Product added to cart", cart: user.cartItems });

    } catch (error) {
         console.error("Error adding to cart:", error);
         res.status(500).json({ message: "Server Error" });
    }
};



/**
 * REMOVE ALL / ONE ITEM
 */
export const removeAllFromCart = async (req, res) => {
    try {
        const { productId } = req.body;
        const user = req.user;

        if (!productId) {
            user.cartItems = [];  // remove all
        } else {
            user.cartItems = user.cartItems.filter(item => item.id.toString() !== productId);
        }

        await user.save();
        res.status(200).json({ message: "Cart updated", cart: user.cartItems });

    } catch (error) {
        console.error("Error removing items:", error);
        res.status(500).json({ message: "Server Error" });
    }
};



/**
 * UPDATE QUANTITY
 */
export const updateQuantity = async (req, res) => {
    try {
        const productId = req.params.id;
        const { quantity } = req.body;
        const user = req.user;

        const item = user.cartItems.find(i => i.id.toString() === productId);

        if (!item) {
            return res.status(404).json({ message: "Product not found in cart" });
        }

        if (quantity === 0) {
            user.cartItems = user.cartItems.filter(i => i.id.toString() !== productId);
        } else {
            item.quantity = quantity;
        }

        await user.save();

        res.status(200).json({ message: "Cart updated", cart: user.cartItems });

    } catch (error) {
        console.log("Error updating quantity:", error);
        res.status(500).json({ message: "Server Error" });
    }
};
