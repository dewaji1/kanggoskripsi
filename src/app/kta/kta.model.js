import { db } from "../../config/db.js";

export class KTA {
  static create(data) {
    return db.ktaDigital.create(data);
  }
  static findById(idKta) {
    return db.ktaDigital.findUnique({
      where: { id_kta: idKta },
    });
  }
  static findAll() {
    return db.ktaDigital.findMany();
  }
  // static findBySignature(signature) {
  //   return db.ktaDigital.findMany({ where: { signature }, include: { anggota: true } });
  // }
  static delete(id) {
    return db.ktaDigital.delete({ where: { id_kta: id } });
  }
  static findMany() {
    return db.ktaDigital.findMany({
      include: {
        anggota: true,
      },
    });
  }
}
