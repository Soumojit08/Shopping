import getAllProducts from "./get/getAllProducts.controller.js";
import getCuratedCategories from "./get/getCuratedCategories.controller.js";
import getFeaturedProducts from "./get/getFeaturedProducts.controller.js";
import getProductById from "./get/getProductById.controller.js";
import searchProducts from "./get/searchProducts.controller.js";
import getProductFilters from "./get/getProductFilters.controller.js";
import {
  getBrands,
  getCategories,
  getColours,
} from "./get/getFilterFacets.controller.js";
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from "./cart/cart.controller.js";
import {
  addToWishlist,
  clearWishlist,
  getWishlist,
  removeFromWishlist,
  toggleWishlistItem,
} from "./wishlist/wishlist.controller.js";
import {
  createAddress,
  deleteAddress,
  getAddresses,
  updateAddress,
} from "./address/address.controller.js";
import {
  cancelOrder,
  createOrder,
  getOrderById,
  getOrders,
} from "./order/order.controller.js";
import { subscribeNewsletter } from "./subscriber/subscriber.controller.js";
import { getCurrentUser, syncUser } from "./user/user.controller.js";
import { getAdminAnalytics, getAdminOverview } from "./admin/admin.controller.js";
import {
  getAdminOrderById,
  getAdminOrders,
  updateAdminOrderStatus,
} from "./admin/adminOrders.controller.js";
import {
  createAdminProduct,
  deleteAdminProduct,
  getAdminProducts,
  updateAdminProduct,
} from "./admin/adminProducts.controller.js";
import {
  getAdminUsers,
  updateAdminUserRole,
} from "./admin/adminUsers.controller.js";
import {
  flushAdminCache,
  getAdminSettings,
  getPublicSettings,
  updateAdminSettings,
} from "./admin/adminSettings.controller.js";
import {
  deleteReview,
  getProductReviewEligibility,
  getProductReviews,
  upsertProductReview,
} from "./review/review.controller.js";
import { handleClerkWebhook } from "./webhooks/clerkWebhook.controller.js";

const controllers = {
  GetAllProducts: getAllProducts,
  GetCuratedCategories: getCuratedCategories,
  GetFeaturedProducts: getFeaturedProducts,
  GetProductById: getProductById,
  SearchProducts: searchProducts,
  GetProductFilters: getProductFilters,
  GetCategories: getCategories,
  GetBrands: getBrands,
  GetColours: getColours,
  GetCart: getCart,
  AddToCart: addToCart,
  UpdateCartItem: updateCartItem,
  RemoveCartItem: removeCartItem,
  ClearCart: clearCart,
  GetWishlist: getWishlist,
  AddToWishlist: addToWishlist,
  ToggleWishlistItem: toggleWishlistItem,
  RemoveFromWishlist: removeFromWishlist,
  ClearWishlist: clearWishlist,
  GetAddresses: getAddresses,
  CreateAddress: createAddress,
  UpdateAddress: updateAddress,
  DeleteAddress: deleteAddress,
  CreateOrder: createOrder,
  GetOrders: getOrders,
  GetOrderById: getOrderById,
  CancelOrder: cancelOrder,
  SubscribeNewsletter: subscribeNewsletter,
  SyncUser: syncUser,
  GetCurrentUser: getCurrentUser,
  GetAdminOverview: getAdminOverview,
  GetAdminAnalytics: getAdminAnalytics,
  GetAdminOrders: getAdminOrders,
  GetAdminOrderById: getAdminOrderById,
  UpdateAdminOrderStatus: updateAdminOrderStatus,
  GetAdminProducts: getAdminProducts,
  CreateAdminProduct: createAdminProduct,
  UpdateAdminProduct: updateAdminProduct,
  DeleteAdminProduct: deleteAdminProduct,
  GetAdminUsers: getAdminUsers,
  UpdateAdminUserRole: updateAdminUserRole,
  GetPublicSettings: getPublicSettings,
  GetAdminSettings: getAdminSettings,
  UpdateAdminSettings: updateAdminSettings,
  FlushAdminCache: flushAdminCache,
  GetProductReviews: getProductReviews,
  GetProductReviewEligibility: getProductReviewEligibility,
  UpsertProductReview: upsertProductReview,
  DeleteReview: deleteReview,
  HandleClerkWebhook: handleClerkWebhook,
};

export default controllers;
