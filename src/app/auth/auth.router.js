import express from 'express'
import { AuthController } from './auth.constroller.js'
import { authorize } from '../../middlewares/authorize.js'

const router = express.Router()

router.post('/login', AuthController.login)
router.post('/logout', AuthController.logout)
router.post('/register', AuthController.register)
router.get("/me", authorize(), AuthController.getProfile)

export default router
