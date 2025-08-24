import { db } from "../../config/db.js";

export class User {
  static create(data) {
    return db.user.create(data);
  }

  static findByEmail(email) {
    return db.user.findUnique({ where: { email } });
  }

  static findById(id) {
    return db.user.findUnique({ 
      where: { id_user: id },
    });
  }

  static findMany() {
    return db.user.findMany();
  }

  static update(id, data) {
    return db.user.update({
      where: { id_user: id },
      data: data,
    });
  }

  static delete(id) {
    return db.user.delete({
      where: { id_user: id },
    });
  }

  static userWithKta(userId) {
    return db.user.findUnique({
      where: { id_user: userId },
      select: {
        anggota: {
          select: {
            id_anggota: true,
            kta_digital: {
              select: { id_kta: true, pdf_url: true },
            },
          },
        },
      },
    });
  }
}
