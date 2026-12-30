import getAllProducts from "./get/getAllProducts.controller.js";
import getProductById from "./get/getProductById.controller.js";
import getProductFilters from "./get/getProductFilters.controller.js";
import {
  getBrands,
  getCategories,
  getColours,
} from "./get/getFilterFacets.controller.js";

const controllers = {
  GetAllProducts: getAllProducts,
  GetProductById: getProductById,
  GetProductFilters: getProductFilters,
  GetCategories: getCategories,
  GetBrands: getBrands,
  GetColours: getColours,
};

export default controllers;
