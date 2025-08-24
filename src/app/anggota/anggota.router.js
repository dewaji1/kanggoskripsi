import express from 'express'
import { AnggotaController } from '../anggota/anggota.controller.js'
import { authorize } from '../../middlewares/authorize.js'

const router = express.Router()

router.post('/anggota', authorize(['ANGGOTA']), AnggotaController.createAnggota)
router.get('/anggota', authorize(['ADMIN']), AnggotaController.getAllAnggota)
router.get('/anggota/:id', authorize(['ADMIN', 'ANGGOTA']), AnggotaController.getAnggotaById)
router.put('/anggota/:id', authorize(['ADMIN']), AnggotaController.updateAnggota)
router.delete('/anggota/:id', authorize(['ADMIN']), AnggotaController.deleteAnggota)

export default router
