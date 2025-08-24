import { EncryptJWT, jwtDecrypt } from "jose"

import dotenv from "dotenv"
dotenv.config()

const JWT_SECRET = process.env.JWT_SECRET

if (!JWT_SECRET) {
  throw new Error("Missing JWT_SECRET")
}

export const generateEncryptedToken = async (payload, expiresIn = "1h") => {
  try {
    const now = Math.floor(Date.now() / 1000)
    const exp = now + parseExp(expiresIn)

    return await new EncryptJWT(payload)
      .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
      .setIssuedAt()
      .setExpirationTime(exp)
      .encrypt(Buffer.from(JWT_SECRET, 'hex'))
  } catch (error) {
    console.log(`error generating token: ${error.message}`)
    throw error 
  }
}

export const verifyEncryptedToken = async (token) => {
  try {
    const { payload } = await jwtDecrypt(token, Buffer.from(JWT_SECRET, 'hex'))
    return payload
  } catch (err) {
    throw new Error("Invalid or expired token")
  }
}

function parseExp(exp) {
  const match = /^(\d+)([smhd])$/.exec(exp)
  if (!match) throw new Error("Invalid expiration format")

  const [_, value, unit] = match
  const num = parseInt(value, 10)
  switch (unit) {
    case 's': return num;
    case 'm': return num * 60
    case 'h': return num * 3600
    case 'd': return num * 86400
    default: throw new Error("Unsupported expiration unit")
  }
}
