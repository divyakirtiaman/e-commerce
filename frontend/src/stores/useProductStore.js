import { create } from "zustand";
import toast from "react-hot-toast";
import axios from "../lib/axios";

export const useProductStore = create((set) => ({
	products: [],
	loading: false,

	setProducts: (products) => set({ products }),

	createProduct: async (productData) => {
		set({ loading: true });
		try {
			const res = await axios.post("/products", productData);

			// 🔥 ensure product object only
			set((state) => ({
				products: [...state.products, res.data.product || res.data],
				loading: false,
			}));
		} catch (error) {
			toast.error(error.response?.data?.error || "Failed to create product");
			set({ loading: false });
		}
	},

	fetchAllProducts: async () => {
		set({ loading: true });
		try {
			const res = await axios.get("/products");

			// 🔥 ALWAYS ARRAY
			set({ products: res.data.products || res.data.data || [], loading: false });
		} catch (error) {
			set({ products: [], loading: false });
			toast.error(error.response?.data?.error || "Failed to fetch products");
		}
	},

	fetchProductsByCategory: async (category) => {
		set({ loading: true });
		try {
			const res = await axios.get(`/products/category/${category}`);

			// 🔥 MAIN FIX FOR CATEGORY PAGE
			set({ products: res.data.products || res.data.data || [], loading: false });
		} catch (error) {
			set({ products: [], loading: false });
			toast.error(error.response?.data?.error || "Failed to fetch products");
		}
	},

	deleteProduct: async (productId) => {
		set({ loading: true });
		try {
			await axios.delete(`/products/${productId}`);
			set((state) => ({
				products: state.products.filter((p) => p._id !== productId),
				loading: false,
			}));
		} catch (error) {
			set({ loading: false });
			toast.error(error.response?.data?.error || "Failed to delete product");
		}
	},

	toggleFeaturedProduct: async (productId) => {
		set({ loading: true });
		try {
			const res = await axios.patch(`/products/${productId}`);
			set((state) => ({
				products: state.products.map((p) =>
					p._id === productId ? { ...p, isFeatured: res.data.isFeatured } : p
				),
				loading: false,
			}));
		} catch (error) {
			set({ loading: false });
			toast.error(error.response?.data?.error || "Failed to update product");
		}
	},

	fetchFeaturedProducts: async () => {
		set({ loading: true });
		try {
			const res = await axios.get("/products/featured");

			// 🔥 CRITICAL FIX
			set({ products: res.data.products || res.data.data || [], loading: false });
		} catch (error) {
			set({ products: [], loading: false });
			console.log("Error fetching featured products:", error);
		}
	},
}));
