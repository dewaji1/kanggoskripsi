import { Pengumuman } from "./pengumuman.model.js";
import { v4 as uuidv4 } from "uuid";

export class PengumumanController {
  static async getAllPengumuman(req, res) {
    try {
      const pengumuman = await Pengumuman.findMany();

      res.status(200).json(pengumuman);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Gagal mengambil data pengumuman", detail: error.message });
    }
  }

  static async getPengumumanById(req, res) {
    try {
      const pengumuman = await Pengumuman.findById(req.params.id);

      res.json(pengumuman);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Gagal mengambil data pengumuman", detail: error.message });
    }
  }

  static async createPengumuman(req, res) {
    const { judul, author, isi, tanggal } = req.body;

    try {
      if (!judul || !author || !isi || !tanggal) {
        return res.status(400).json({ error: "Semua field harus diisi" });
      }

      const newPengumuman = await Pengumuman.create({
        data: {
          id_pengumuman: uuidv4(),
          judul,
          author,
          isi,
          tanggal: new Date(tanggal).toISOString(),
        },
      });

      res.status(201).json(newPengumuman);
    } catch (error) {
      res
        .status(400)
        .json({ error: "Gagal membuat pengumuman", detail: error.message });
    }
  }

  static async updatePengumuman(req, res) {
    try {
      const { id } = req.params;
      const { judul, author, isi } = req.body;

      const pengumuman = await Pengumuman.findById(id);
      if (!pengumuman) {
        return res.status(404).json({ message: "Pengumuman tidak ditemukan" });
      }

      const updatedPengumuman = await Pengumuman.update(id, {
        judul: judul ?? pengumuman.judul,
        author: author ?? pengumuman.author,
        isi: isi ?? pengumuman.isi,
      });

      res.status(200).json(updatedPengumuman);
    } catch (error) {
      res
        .status(400)
        .json({ error: "Gagal memperbarui pengumuman", detail: error.message });
    }
  }

  static async deletePengumuman(req, res) {
    const { id } = req.params;

    try {
      await Pengumuman.delete(id);
      res.json({ message: "Pengumuman berhasil dihapus" });
    } catch (error) {
      res
        .status(400)
        .json({ error: "Gagal menghapus pengumuman", detail: error.message });
    }
  }
}
