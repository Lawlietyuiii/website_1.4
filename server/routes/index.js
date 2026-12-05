import { Router } from "express";
import * as items from "../controllers/itemController.js";
import * as suppliers from "../controllers/supplierController.js";
import * as movements from "../controllers/movementController.js";
import * as settings from "../controllers/settingController.js";
import * as reports from "../controllers/reportController.js";
import * as auth from "../controllers/authController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

// Public: anyone can create an account or log in.
router.post("/auth/register", auth.register);
router.post("/auth/login", auth.login);
router.get("/auth/me", requireAuth, auth.me);

// Everything below needs a signed-in user.
router.use(requireAuth);

router.route("/items").get(items.listItems).post(items.createItem);
router.route("/items/:id").get(items.getItem).put(items.updateItem).delete(items.deleteItem);

router.route("/suppliers").get(suppliers.listSuppliers).post(suppliers.createSupplier);
router.route("/suppliers/:id").put(suppliers.updateSupplier).delete(suppliers.deleteSupplier);

router.route("/movements").get(movements.listMovements).post(movements.createMovement);

router.route("/settings").get(settings.getSettings).put(settings.updateSettings);

router.get("/reports/summary", reports.summary);

export default router;
