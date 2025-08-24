import express from "express";
import routerAuth from "../app/auth/auth.router.js"
import routerUser from "../app/user/user.router.js"
import routerAnggota from "../app/anggota/anggota.router.js"
import routerKta from "../app/kta/kta.router.js"
import routerPengumuman from "../app/pengumuman/pengumuman.router.js"

const router = express.Router()

router.use("/api/v1", routerAuth)
router.use("/api/v1", routerUser)
router.use("/api/v1", routerAnggota)
router.use("/api/v1", routerKta)
router.use("/api/v1", routerPengumuman)

export default router
