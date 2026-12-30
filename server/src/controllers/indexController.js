import getAllProducts from "./get/getAllProducts.controller.js";
import getProductById from "./get/getProductById.controller.js";
import getProductFilters from "./get/getProductFilters.controller.js";

const controllers = {
  GetAllProducts: getAllProducts,
  GetProductById: getProductById,
  GetProductFilters: getProductFilters,
};

export default controllers;
