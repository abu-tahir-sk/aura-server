import { Router } from "express";
import authRoutes from "./auth.route";
import userRoutes from "./user.route";
import categoryRoutes from "./category.route"; 
import productRoutes from "./product.route";
import orderRoutes from "./order.route"; // New Import

const router = Router();

const defaultRoutes = [
  { path: "/auth", route: authRoutes },
  { path: "/users", route: userRoutes },
  { path: "/categories", route: categoryRoutes },
  { path: "/products", route: productRoutes },
  { path: "/orders", route: orderRoutes }, // New Route
];

defaultRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;