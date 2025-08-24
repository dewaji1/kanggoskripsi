import { verifyEncryptedToken } from "../utils/jose.js"
import { User } from "../app/user/user.model.js"

export function authorize(allowedRoles = []) {
  return async (req, res, next) => {
    try {
      const token = req.cookies.token
      if (!token) {
        return res.status(401).json({ message: "Token tidak ditemukan. Harap login." })
      }

      const decoded = await verifyEncryptedToken(token)

      req.user = {
        iss: decoded.iss,
        sub: decoded.sub,
        aud: decoded.aud,
        jti: decoded.jti,
        role: decoded.role,
        id_anggota: decoded.id_anggota
      }
      
      const isUser = await User.findById(decoded.sub)
      console.log(isUser)
    
      if (allowedRoles.length > 0 && !allowedRoles.includes(isUser.role)) {
        return res.status(403).json({ message: "Akses ditolak. Role tidak diizinkan." })
      }

      next()
    } catch (error) {
      console.log(error)
      return res.status(401).json({ message: "Token tidak valid atau kedaluwarsa." })
    }
  }
}
