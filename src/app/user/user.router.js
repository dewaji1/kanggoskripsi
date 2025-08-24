import express from "express";
import { authorize } from "../../middlewares/authorize.js";
import { UserController } from "./user.controller.js";

const router = express.Router();

router.get("/user", authorize(["ADMIN"]), UserController.getAllUsers);
router.get("/user/:id", authorize(["ADMIN", "ANGGOTA"]), UserController.getUserById);
router.post("/user", authorize(["ADMIN"]), UserController.createUser);
router.put("/user/:id", authorize(["ADMIN"]), UserController.updateUser);
router.delete("/user/:id", authorize(["ADMIN"]), UserController.deleteUser);
router.get("/user/:id/kta", authorize(["ADMIN", "ANGGOTA"]), UserController.userWithKta);

export default router;
