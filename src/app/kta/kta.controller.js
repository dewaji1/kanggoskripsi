import { DigitalSignature } from "../kriptografi/digitalsignature.js";
import { Anggota } from "../anggota/anggota.model.js";
import { User } from "../user/user.model.js";
import { KTA } from "./kta.model.js";
import path from "path";
import fs from "fs/promises"; // ganti ke versi async
import { v4 as uuidv4 } from "uuid";

export class KtaController {
  static async createKta(req, res) {
    try {
      const { id } = req.params;
      if (!id) {
        return res.status(400).json({ message: "ID anggota diperlukan" });
      }

      // Ambil data anggota
      const anggota = await Anggota.findById(id);
      if (!anggota) {
        return res.status(404).json({ message: "Anggota tidak ditemukan" });
      }

      // Validate paths
      const uploadDir = path.resolve("src/kta");
      await fs.mkdir(uploadDir, { recursive: true });

      const filename = `KTA_${anggota.id_anggota}.pdf`;
      const savePath = path.join(uploadDir, filename);

      // Cek apakah file sudah ada
      try {
        await fs.access(savePath);
        return res.status(400).json({ message: "KTA sudah dibuat sebelumnya!" });
      } catch {
        // file belum ada → lanjut
      }

      // Add file size limits
      const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

      // Generate PDF + QR + Sign
      const result = await DigitalSignature.generateKtaPdfAndSign(anggota);
      const { idKta, pdfBuffer, hashHex, signatureHex, publicKeyHex, qrDataUrl } = result;

      if (!pdfBuffer) {
        return res.status(401).json({ message: "Gagal membuat KTA" });
      }

      if (pdfBuffer.length > MAX_FILE_SIZE) {
        return res.status(400).json({ message: "Generated PDF terlalu besar" });
      }

      // Simpan PDF
      await fs.writeFile(savePath, pdfBuffer);

      // Simpan ke DB
      await KTA.create({
        data: {
          id_kta: idKta,
          anggota_id: anggota.id_anggota,
          pdf_url: `/kta/${filename}`,
          pdf_hash: hashHex,
          signature: signatureHex,
          public_key: publicKeyHex,
          qr_data: qrDataUrl,
        },
      });

      return res.status(200).json({
        message: "KTA berhasil dibuat dan disimpan",
        fileUrl: `/kta/${filename}`,
      });
    } catch (err) {
      console.error("Gagal buat KTA:", err);
      return res.status(500).json({
        message: "Terjadi kesalahan saat membuat KTA",
        error: err.message,
      });
    }
  }

  static async downloadKta(req, res) {
    try {
      const idUserSedangLogin = req.user.sub;
      const user = await User.userWithKta(idUserSedangLogin);

      if (!user.anggota.kta_digital.id_kta) {
        return res.status(400).json({ message: "ID KTA tidak ditemukan" });
      }

      const ktaPath = path.join(process.cwd(), "src", user.anggota.kta_digital.pdf_url);

      try {
        await fs.access(ktaPath);
      } catch {
        return res.status(404).json({ status: false, message: "File KTA tidak ditemukan" });
      }

      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `attachment; filename=kta_${user.anggota.id_anggota}.pdf`
      );

      const fileStream = (await import("fs")).createReadStream(ktaPath);
      fileStream.pipe(res);
    } catch (error) {
      console.error("Error downloading KTA:", error);
      return res.status(500).json({ status: false, message: "Gagal mengunduh KTA" });
    }
  }

  // static async verifyKta(req, res) {
  //   try {
  //     const { signatureHex } = req.body;
  //     console.log(signatureHex)
  //     const userRole = req.user.role;

  //     // Validasi input
  //     if (!signatureHex) {
  //       return res.status(400).json({ 
  //         valid: false, 
  //         reason: "QR code tidak berisi signature" 
  //       });
  //     }

  //     // Validasi role admin
  //     if (userRole !== 'admin') {
  //       return res.status(403).json({
  //         valid: false,
  //         reason: "Hanya admin yang dapat memverifikasi KTA"
  //       });
  //     }

  //     // Cari KTA berdasarkan signature
  //     const kta = await KTA.findBySignature(signatureHex);
      

  //     if (!kta) {
  //       return res.status(404).json({ 
  //         valid: false, 
  //         reason: "KTA tidak ditemukan" 
  //       });
  //     }

  //     // Verifikasi signature
  //     const isValid = await DigitalSignature.validatePdfAdmin(
  //       kta[0].pdf_hash,
  //       signatureHex,
  //       kta[0].public_key
  //     );

  //     if (!isValid) {
  //       return res.status(400).json({ 
  //         valid: false,
  //         message: "Tanda tangan digital tidak valid" 
  //       });
  //     }

  //     res.status(200).json({ 
  //       valid: true,
  //       message: "KTA valid",
  //       data: {
  //         verified_at: new Date().toISOString()
  //       }
  //     });

  //   } catch (error) {
  //     console.error("Gagal verifikasi KTA:", error);
  //     res.status(500).json({ 
  //       valid: false,
  //       message: "Terjadi kesalahan saat verifikasi KTA",
  //       error: error.message 
  //     });
  //   }
  // }

  // static async verifyKta(req, res) {
  //   try {
  //     const { idKta, signatureHex } = req.body;
  //     const userRole = req.user?.role;

  //     // Validasi role admin
  //     if (userRole !== 'ADMIN') {
  //       return res.status(403).json({
  //         valid: false,
  //         reason: "Hanya admin yang dapat memverifikasi KTA"
  //       });
  //     }

  //     // Cari KTA berdasarkan ID
  //     const kta = await this.getKtaById(idKta);
  //     console.log('Found KTA:', kta);

  //     if (!kta) {
  //       return res.status(404).json({ 
  //         valid: false, 
  //         reason: "KTA tidak ditemukan" 
  //       });
  //     }

  //     // Verifikasi signature
  //     const isValid = await DigitalSignature.validatePdfAdmin(
  //       kta.pdf_hash,
  //       signatureHex,
  //       kta.public_key
  //     );

  //     if (!isValid) {
  //       return res.status(400).json({ 
  //         valid: false,
  //         message: "Tanda tangan digital tidak valid" 
  //       });
  //     }

  //     res.status(200).json({ 
  //       valid: true,
  //       message: "KTA valid",
  //       data: {
  //         id_kta: kta.id_kta,
  //         verified_at: new Date().toISOString()
  //       }
  //     });

  //   } catch (error) {
  //     console.error("Gagal verifikasi KTA:", error);
  //     res.status(500).json({ 
  //       valid: false,
  //       message: "Terjadi kesalahan saat verifikasi KTA",
  //       error: error.message 
  //     });
  //   }
  // }

  static async getAllKTA(_, res) {
    try {
      const kta = await KTA.findMany();

      res.status(200).json(kta);
    } catch (error) {
      res
        .status(500)
        .json({ error: "Gagal mengambil seluruh kta", detail: error.message });
    }
  }

  static async deleteKTA(req, res) {
    try {
      const { id } = req.params;

      const kta = await KTA.findById(id);
      
      if (!kta) {
        return res.status(404).json({ message: "KTA tidak ditemukan" });
      }

      // Tentukan path file PDF (bisa dari DB atau konstruksi manual)
      const filePath = kta.filePath
        ? path.resolve(kta.filePath)
        : path.resolve("src/kta", `KTA_${kta.anggota_id}.pdf`);

      try {
          await fs.unlink(filePath) // hapus file PDF
          console.log(`File PDF terhapus: ${filePath}`);
      } catch (err) {
        // Kalau error ENOENT (file tidak ada), abaikan
        if (err.code !== "ENOENT") {
          console.error("Gagal hapus file PDF:", err);
        }
      }

      // Hapus record dari DB
      await KTA.delete(id);

      res.status(200).json({
        message: "KTA berhasil dihapus (record & file PDF jika ada)",
      });
    } catch (error) {
      console.error("Gagal delete KTA:", error);
      res
        .status(500)
        .json({ message: "Terjadi kesalahan saat delete KTA" });
    }
  }

  static async getKtaById(req, res) {
    try {
      const { id } = req.params;
      const { idKta, signatureHex } = req.body;
      console.log(idKta, signatureHex)
      const kta = await KTA.findById(id);
      if (!kta) {
        return res.status(404).json({ message: "KTA tidak ditemukan" });
      }

      // Validate signature
      const isValid = await DigitalSignature.validatePdfAdmin(
        kta.pdf_hash,
        signatureHex,
        kta.public_key
      );


      if (!isValid) {
        return res.status(400).json({ 
          valid: false,
          message: "Tanda tangan digital tidak valid" 
        });
      }

      res.status(200).json({ 
        valid: true,
        message: "KTA valid",
        data: {
          id_kta: kta.id_kta,
          verified_at: new Date().toISOString()
        }
      });
      
    } catch (error) {
      console.error("Gagal mengambil KTA:", error);
      res.status(500).json({ message: "Terjadi kesalahan saat mengambil KTA" });
    }
  }
}


