import { PrismaClient } from '@prisma/client'
import { hashPassword } from '../src/utils/bcrypt.js'
import { v4 as uuidv4 } from 'uuid'
const prisma = new PrismaClient()

async function main() {
  // Buat password hash
  const adminPassword = await hashPassword('admin123')
  // const userPassword = await hashPassword('user123')

  // Seed admin
  await prisma.user.upsert({
    where: { email: 'admin@sakawira.com' },
    update: {},
    create: {
      id_user: uuidv4(),
      nama: 'Admin Sakawira',
      email: 'admin@sakawira.com',
      password: adminPassword,
      role: 'ADMIN'
    }
  })

  // // Seed anggota biasa
  // await prisma.user.upsert({
  //   where: { email: 'user@sakawira.com' },
  //   update: {},
  //   create: {
  //     nama: 'Anggota Pertama',
  //     email: 'user@sakawira.com',
  //     password: userPassword,
  //     role: 'ANGGOTA',
  //   }
  // })

  console.log('✅ Seeder selesai dijalankan')
}

main()
  .catch((e) => {
    console.error('❌ Seeder error:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })