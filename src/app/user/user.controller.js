import { User } from "./user.model.js";
import { hashPassword } from "../../utils/bcrypt.js";
import { v4 as uuidv4 } from "uuid";

export class UserController {
  static async getAllUsers(req, res) {
    try {
      const users = await User.findMany();

      res.status(200).json(users);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Gagal mengambil data user", detail: error.message });
    }
  }

  static async getUserById(req, res) {
    try {
      const user = await User.findById(req.params.id);

      res.json(user);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Gagal mengambil data user", detail: error.message });
    }
  }

  static async createUser(req, res) {
    const { nama, email, password } = req.body;

    try {
      if (!nama || !email || !password) {
        return res.status(400).json({ error: "Semua field harus diisi" });
      }

      const existingUser = await User.findByEmail(email);
      if (existingUser) {
        return res.status(400).json({ error: "Email sudah terdaftar" });
      }

      const hashedPassword = await hashPassword(password);
      const newUser = await User.create({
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
        .json({ error: "Gagal membuat user", detail: error.message });
    }
  }

  static async updateUser(req, res) {
    try {
     const { id } = req.params
      const { nama, email, password, role } = req.body

      const user = await User.findById(id)
      if (!user) {
        return res.status(404).json({ message: "User tidak ditemukan" })
      }
      // Cek apakah email diganti, dan sudah dipakai oleh user lain
      if (email && email !== user.email) {
        const emailUsed = await User.findByEmail(email)
        if (emailUsed && emailUsed.id !== id) {
          return res
            .status(409)
            .json({ message: "Email sudah digunakan oleh user lain" })
        }
      }

      const hashedPassword = await hashPassword(password);
      const updateUser = await User.update(id, {
        nama: nama ?? user.nama,
        email: email ?? user.email,
        password: hashedPassword,
        role: role ?? user.role,
      });
      return res.status(200).json({
        user: updateUser,
      });
    } catch (error) {
      res
        .status(500)
        .json({ error: "Terjadi gangguan pada server", detail: error.message });
    }
  }

  static async deleteUser(req, res) {
    const { id } = req.params;

    try {
      await User.delete(id);
      res.json({ message: "User berhasil dihapus" });
    } catch (error) {
      res
        .status(400)
        .json({ error: "Gagal menghapus user", detail: error.message });
    }
  }

  static async userWithKta(req, res) {
    try {
      const { id } = req.params;
      const user = await User.userWithKta(id);
      if (!user) {
        return res.status(404).json({ message: "User tidak ditemukan" });
      }

      return res.json(user);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Terjadi kesalahan", detail: error.message });
    }
  }
}
