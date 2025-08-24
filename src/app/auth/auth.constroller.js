import { Auth } from "./auth.model.js";
import { User } from "../user/user.model.js";
import { comparePassword, hashPassword } from "../../utils/bcrypt.js";
import { generateEncryptedToken } from "../../utils/jose.js";
import { v4 as uuidv4 } from "uuid";

export class AuthController {
  static async register(req, res) {
    const { nama, email, password } = req.body;
    try {
      if (!nama || !email || !password) {
        return res.status(400).json({
          message: "Semua field harus diisi",
        });
      }

      const existingUser = await Auth.findUniqueEmail(email);
      if (existingUser) {
        return res.status(400).json({
          message: "Email sudah terdaftar",
        });
      }

      const hashedPassword = await hashPassword(password);
      const newUser = await Auth.create({
        data: {
          id_user: uuidv4(),
          nama,
          email,
          password: hashedPassword,
        },
      });

      res.status(201).json(newUser);
    } catch (error) {
      res
        .status(400)
        .json({ error: "Gagal register user", detail: error.message });
    }
  }

  static async login(req, res) {
    const { email, password } = req.body;
    try {
      if (!email || !password) {
        return res.status(400).json({
          message: "Semua field harus diisi",
        });
      }

      const user = await Auth.findUniqueEmail(email);
      const userWithKta = await User.userWithKta(user.id_user);

      if (!user) {
        return res.status(404).json({
          message: `User dengan email ${email} tidak ditemukan`,
        });
      }

      const passwordMatch = await comparePassword(password, user.password);
      if (!passwordMatch) {
        return res.status(401).json({
          message: "Email atau password salah",
        });
      }

      // Tambahkan pengecekan untuk id_anggota
      const id_anggota = userWithKta?.anggota?.id_anggota || null;

      const token = await generateEncryptedToken({
        iss: "http://localhost:3000",
        sub: user.id_user,
        aud: "http://localhost:5173",
        jti: uuidv4(),
        role: user.role,
        id_anggota: id_anggota
      });

      res.cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 24 * 60 * 60 * 1000,
      });

      res.status(200).json({
        message: "Login berhasil",
        user: {
          id_user: user.id_user,
          nama: user.nama,
          email: user.email,
          role: user.role,
          id_anggota: id_anggota
        },
      });
    } catch (err) {
      console.log(`login error: ${err}`);
      res.status(500).json({ error: "Gagal login", detail: err.message });
    }
  }

  static async getProfile(req, res) {
    try {
      const user = req.user;
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Hanya kirim data yang aman
      res.json({
        iss: user.iss,
        sub: user.sub,
        aud: user.aud,
        jti: user.jti,
        role: user.role,
        id_anggota: user.id_anggota
      });
    } catch (error) {
      console.log(error)
      res.status(500).json({ message: "Gagal mengambil profil" });
    }
  }

  static logout(_, res) {
    res.clearCookie("token");
    res.json({ message: "Logout berhasil" });
  }
}
