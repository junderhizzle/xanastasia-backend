import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { db } from '../db/index'
import { adminAccounts } from '../db/schema/accounts'

const username = process.argv[2]
const password = process.argv[3]

if (!username || !password) {
  console.error('Usage: pnpm seed:admin <username> <password>')
  process.exit(1)
}

if (password.length < 8) {
  console.error('Password must be at least 8 characters')
  process.exit(1)
}

const passwordHash = await bcrypt.hash(password, 12)

await db
  .insert(adminAccounts)
  .values({ username, passwordHash })
  .onConflictDoNothing()

console.log(`Admin account "${username}" created.`)
process.exit(0)
