import express from "express";
import { authorize } from "../../middlewares/authorize.js";
import { PengumumanController } from "./pengumuman.controller.js";

const router = express.Router();

router.get("/pengumuman", authorize(["ADMIN", "ANGGOTA"]), PengumumanController.getAllPengumuman);
router.get("/pengumuman/:id", authorize(["ADMIN", "ANGGOTA"]), PengumumanController.getPengumumanById);
router.post("/pengumuman", authorize(["ADMIN"]), PengumumanController.createPengumuman);
router.put("/pengumuman/:id", authorize(["ADMIN"]), PengumumanController.updatePengumuman);
router.delete("/pengumuman/:id", authorize(["ADMIN"]), PengumumanController.deletePengumuman);

export default router;
