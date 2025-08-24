import { db } from "../../config/db.js";

export class Anggota {
  static create(data) {
    return db.anggota.create(data);
  }

  static findByNISN(nisn) {
    return db.anggota.findUnique({ where: { nisn } });
  }

  static findById(id) {
    return db.anggota.findUnique({ where: { id_anggota: id } });
  }

  static findAll() {
    return db.anggota.findMany({
      orderBy: { created_at: "desc" },
    });
  }

  static update(id, data) {
    return db.anggota.update({
      where: { id_anggota: id },
      data,
    });
  }

  static delete(id) {
    return db.anggota.delete({
      where: { id_anggota: id },
    });
  }
}
