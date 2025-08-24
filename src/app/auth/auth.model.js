import { db } from "../../config/db.js"

export class Auth {
  static create(data) {
    return db.user.create(data)
  }

  static findUniqueEmail(email) {
    return db.user.findUnique({ where: { email } })
  }

  static findUniqueById(id) {
    return db.user.findUnique({ where: { id_user: id } })
  }
}
