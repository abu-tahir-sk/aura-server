import { Router } from "express";
import {
  getAllUsers,
  getOneUser,
  updateUser,
  deleteUser,
  blockUser,
  unblockUser,
} from "../../controllers/user.controller";
import auth from "../../middlewares/auth.middleware";

const router = Router();

router.use(auth("ADMIN"));

router.route("/").get(getAllUsers);

router.patch("/:id/block", blockUser);
router.patch("/:id/unblock", unblockUser);

router.route("/:id").get(getOneUser).patch(updateUser).delete(deleteUser);

export default router;