import { PrismaClient } from "@prisma/client"

const db = new PrismaClient()

async function connectDB() {
    try {   
        await db.$connect()
        console.log("database terhubung")
    } catch (error) {
        console.error("database tidak terhubung: ", error.message)
        process.exit(1)
    }
}

export { db, connectDB }
