import { Anggota } from "./anggota.model.js"
import { v4 as uuidv4 } from "uuid";

export class AnggotaController {
  static async createAnggota(req, res) {
    const {
      nisn,
      nama,
      tempat_lahir,
      tanggal_lahir,
      jenis_kelamin,
      alamat,
      gol_darah,
      agama,
    } = req.body;

    try {
      const existing = await Anggota.findByNISN(nisn);
      if (existing) {
        return res.status(409).json({ error: "NISN sudah digunakan" });
      }

      const anggota = await Anggota.create({
        data: {
          id_anggota: uuidv4(),
          nisn,
          nama,
          tempat_lahir,
          tanggal_lahir: new Date(tanggal_lahir),
          jenis_kelamin,
          alamat,
          gol_darah,
          agama,
          user: { 
            connect: { id_user: req.user.sub }, // Menghubungkan dengan user yang login
          },
        },
        include: {
          kta_digital: true,
          user: true
        },
      });

      res.status(201).json({
        message: "Biodata berhasil disimpan",
        anggota,
      });
    } catch (err) {
      res
        .status(500)
        .json({ error: "Gagal menyimpan biodata", detail: err.message });
    }
  }

  static async getAllAnggota(req, res) {
    try {
      const data = await Anggota.findAll();
      res.json(data);
    } catch (err) {
      res
        .status(500)
        .json({ error: "Gagal mengambil data anggota", detail: err.message });
    }
  }

  static async getAnggotaById(req, res) {
    const { id } = req.params;
    try {
      const data = await Anggota.findById(id);
      if (!data) {
        res.status(404).json({ error: "Anggota tidak ditemukan" });
      }
      res.json(data);
    } catch (err) {
      res
        .status(500)
        .json({ error: "Gagal mengambil data anggota", detail: err.message });
    }
  }

  static async updateAnggota(req, res) {
    const { id } = req.params;
    const {
      nisn,
      nama,
      tempat_lahir,
      tanggal_lahir,
      jenis_kelamin,
      alamat,
      gol_darah,
      agama,
    } = req.body;

    try {
      const updated = await Anggota.update(id, {
        nisn,
        nama,
        tempat_lahir,
        tanggal_lahir: tanggal_lahir ? new Date(tanggal_lahir) : undefined,
        jenis_kelamin,
        alamat,
        gol_darah,
        agama,
      });

      if (tanggal_lahir && isNaN(new Date(tanggal_lahir))) {
        return res.status(400).json({ error: "Format tanggal tidak valid" });
      }

      res.json({ message: "Data berhasil diperbarui", updated });
    } catch (err) {
      res.status(500).json({ error: "Gagal update data", detail: err.message });
    }
  }

  static async deleteAnggota(req, res) {
    const { id } = req.params;

    try {
      await Anggota.delete(id);
      res.json({ message: "Data berhasil dihapus" });
    } catch (err) {
      res.status(500).json({ error: "Gagal hapus data", detail: err.message });
    }
  }
}
