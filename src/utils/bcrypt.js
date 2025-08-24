import bcrypt from "bcrypt"

export const hashPassword = async (password, saltRounds = 10) => {
    try {
        if (!password) throw new Error("Password is required")
        return await bcrypt.hash(password, saltRounds)
    } catch (error) {
        console.error("Error hashing password",  error)
        throw error
    }
}


export const comparePassword = async (password, hashedPassword) => {
  try {
    if (!password || !hashedPassword) throw new Error("Password and hash are required")
    return await bcrypt.compare(password, hashedPassword)
  } catch (error) {
    console.error("Error comparing password:", error)
    throw error
  }
}
