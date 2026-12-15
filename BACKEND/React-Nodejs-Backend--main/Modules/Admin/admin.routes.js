import express from "express";
import { authMiddleware } from "../../Middleware/auth.middleware.js";
import { roleMiddleware } from "../../Middleware/role.middleware.js";
import * as adminController from "./admin.controller.js";

const router = express.Router();

router.use(authMiddleware, roleMiddleware("admin"));

router.get("/users", adminController.getAllUsers);
router.patch("/users/:id/block", adminController.blockUnblockUser);
router.patch("/doctors/:id/approve", adminController.approveDoctor);

router.post("/specialties", adminController.createSpecialty);
router.get("/specialties", adminController.getSpecialties);
router.put("/specialties/:id", adminController.updateSpecialty);
router.delete("/specialties/:id", adminController.deleteSpecialty);

router.get("/appointments", adminController.getAllAppointments);

export default router;