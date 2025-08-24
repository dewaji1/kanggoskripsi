import { db } from "../../config/db.js";

export class Pengumuman {
  static create(data) {
    return db.pengumuman.create(data);
  }

  static findById(id) {
    return db.pengumuman.findUnique({
      where: { id_pengumuman: id },
    });
  }

  static findMany() {
    return db.pengumuman.findMany();
  }

  static update(id, data) {
    return db.pengumuman.update({
      where: { id_pengumuman: id },
      data: data,
    });
  }

  static delete(id) {
    return db.pengumuman.delete({
      where: { id_pengumuman: id },
    });
  }
}
