import express from 'express'
import { KtaController } from './kta.controller.js'
import { authorize } from '../../middlewares/authorize.js'

const router = express.Router()

router.post('/kta/:id', authorize(["ADMIN"]), KtaController.createKta)
router.get('/kta/download', authorize(["ANGGOTA"]), KtaController.downloadKta)
// router.post('/kta/verify-qr', authorize(["ADMIN"]), KtaController.verifyKta)
router.delete('/kta/:id', authorize(["ADMIN"]), KtaController.deleteKTA)
router.get('/kta', authorize(["ADMIN"]), KtaController.getAllKTA)
router.post('/kta/:id/verify-qr', authorize(["ADMIN"]), KtaController.getKtaById)

export default router
