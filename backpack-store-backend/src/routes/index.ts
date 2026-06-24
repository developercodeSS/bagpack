import { Router } from 'express';
import { register, login, googleLogin, requestOtp, verifyOtp, requestForgotOtp, resetPassword, getProfile, updateProfile, updateNotifications, changePassword } from '../controllers/auth.controller.js';
import { getAllProducts, getProductById } from '../controllers/product.controller.js';
import { getCart, addToCart, updateCartItemQuantity, removeFromCart, clearCart } from '../controllers/cart.controller.js';
import { checkout, getUserOrders, getOrderById } from '../controllers/order.controller.js';
import { getAllBlogs, getBlogByIdOrSlug } from '../controllers/blog.controller.js';
import { getAllStores } from '../controllers/store.controller.js';
import { getAllUsers, createUser, updateUser, deleteUser, updateUserRole, getAllOrders as getAdminAllOrders, updateOrderStatus, createProduct, updateProduct, deleteProduct } from '../controllers/admin.controller.js';
import { getUserAddresses, createAddress, updateAddress, deleteAddress } from '../controllers/address.controller.js';
import { getProductReviews, createOrUpdateReview, deleteReview } from '../controllers/review.controller.js';
import { getCategories, createCategory, updateCategory, deleteCategory, createSubcategory, updateSubcategory, deleteSubcategory } from '../controllers/category.controller.js';
import { getAllCoupons, createCoupon, updateCoupon, deleteCoupon, validateCoupon } from '../controllers/coupon.controller.js';
import { authGuard, adminGuard } from '../middleware/auth.js';

const router = Router();

// ==========================================
// 🔐 AUTH ROUTES
// ==========================================
router.post('/auth/register', register);
router.post('/auth/login', login);
router.post('/auth/google-login', googleLogin);
router.post('/auth/request-otp', requestOtp);
router.post('/auth/verify-otp', verifyOtp);
router.post('/auth/forgot-password', requestForgotOtp);
router.post('/auth/reset-password', resetPassword);
router.get('/auth/me', authGuard, getProfile);
router.put('/auth/profile', authGuard, updateProfile);
router.put('/auth/notifications', authGuard, updateNotifications);
router.put('/auth/change-password', authGuard, changePassword);

// ==========================================
// 📍 ADDRESS ROUTES (Authenticated)
// ==========================================
router.get('/addresses', authGuard, getUserAddresses);
router.post('/addresses', authGuard, createAddress);
router.put('/addresses/:id', authGuard, updateAddress);
router.delete('/addresses/:id', authGuard, deleteAddress);

// ==========================================
// 🎒 PRODUCT ROUTES
// ==========================================
router.get('/products', getAllProducts);
router.get('/products/:id', getProductById);
router.get('/products/:id/reviews', getProductReviews);
router.post('/products/:id/reviews', authGuard, createOrUpdateReview);

// ==========================================
// 🛒 CART ROUTES (Authenticated)
// ==========================================
router.get('/cart', authGuard, getCart);
router.post('/cart/add', authGuard, addToCart);
router.put('/cart/update', authGuard, updateCartItemQuantity);
router.delete('/cart/remove/:productId', authGuard, removeFromCart);
router.delete('/cart/clear', authGuard, clearCart);

// ==========================================
// 📦 ORDER ROUTES (Authenticated)
// ==========================================
router.post('/orders/checkout', authGuard, checkout);
router.get('/orders', authGuard, getUserOrders);
router.get('/orders/:id', authGuard, getOrderById);

// ==========================================
// 📰 BLOG ROUTES
// ==========================================
router.get('/blogs', getAllBlogs);
router.get('/blogs/:idOrSlug', getBlogByIdOrSlug);

// ==========================================
// 📍 STORE LOCATOR ROUTES
// ==========================================
router.get('/stores', getAllStores);

// ==========================================
// 👑 ADMIN ROUTES (Protected: Auth + Admin role)
// ==========================================
router.get('/admin/users', authGuard, adminGuard, getAllUsers);
router.post('/admin/users', authGuard, adminGuard, createUser);
router.put('/admin/users/:id', authGuard, adminGuard, updateUser);
router.delete('/admin/users/:id', authGuard, adminGuard, deleteUser);
router.put('/admin/users/:id/role', authGuard, adminGuard, updateUserRole);
router.get('/admin/orders', authGuard, adminGuard, getAdminAllOrders);
router.put('/admin/orders/:id/status', authGuard, adminGuard, updateOrderStatus);
router.post('/admin/products', authGuard, adminGuard, createProduct);
router.put('/admin/products/:id', authGuard, adminGuard, updateProduct);
router.delete('/admin/products/:id', authGuard, adminGuard, deleteProduct);
router.delete('/admin/reviews/:id', authGuard, adminGuard, deleteReview);

// ==========================================
// 🏷️ CATEGORY & SUBCATEGORY ROUTES
// ==========================================
router.get('/categories', getCategories);
router.post('/admin/categories', authGuard, adminGuard, createCategory);
router.put('/admin/categories/:id', authGuard, adminGuard, updateCategory);
router.delete('/admin/categories/:id', authGuard, adminGuard, deleteCategory);
router.post('/admin/subcategories', authGuard, adminGuard, createSubcategory);
router.put('/admin/subcategories/:id', authGuard, adminGuard, updateSubcategory);
router.delete('/admin/subcategories/:id', authGuard, adminGuard, deleteSubcategory);

// ==========================================
// 🏷️ COUPON ROUTES
// ==========================================
router.post('/coupons/validate', authGuard, validateCoupon);
router.get('/admin/coupons', authGuard, adminGuard, getAllCoupons);
router.post('/admin/coupons', authGuard, adminGuard, createCoupon);
router.put('/admin/coupons/:id', authGuard, adminGuard, updateCoupon);
router.delete('/admin/coupons/:id', authGuard, adminGuard, deleteCoupon);

export default router;
