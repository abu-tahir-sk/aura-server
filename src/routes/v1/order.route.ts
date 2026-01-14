import { Router } from "express";
import {
  createOrder,
  getMyOrders,
  getAllOrders,
  updateOrderStatus,
} from "../../controllers/order.controller";
import auth from "../../middlewares/auth.middleware";

const router = Router();

router.use(auth("USER", "ADMIN"));

router.route("/").post(createOrder).get(getMyOrders);

router.get("/all", auth("ADMIN"), getAllOrders);
router.patch("/:id/status", auth("ADMIN"), updateOrderStatus);

export default router;
