import readline from 'node:readline/promises'
import { Writable } from 'node:stream'
import { connectToDatabase, disconnectFromDatabase } from '../database/mongodb.js'
import { createAdmin } from '../utils/admins.js'
import { databaseTarget } from '../utils/database-target.js'

let hidden = false

const output = new Writable({
  write(chunk, encoding, done) {
    if (!hidden) process.stdout.write(chunk, encoding)
    done()
  },
})

async function askDetails() {
  const prompt = readline.createInterface({ input: process.stdin, output, terminal: process.stdin.isTTY })
  try {
    const firstName = await prompt.question('First name: ')
    const lastName = await prompt.question('Last name: ')
    const email = await prompt.question('Email: ')
    process.stdout.write('Password (hidden while you type): ')
    hidden = true
    const password = await prompt.question('')
    hidden = false
    process.stdout.write('\n')
    return { firstName, lastName, email, password }
  } finally {
    hidden = false
    prompt.close()
  }
}

async function run() {
  await connectToDatabase()
  console.log(`Adding an admin to ${databaseTarget()}. Nothing else is changed.`)
  const admin = await createAdmin(await askDetails())
  console.log(`${admin.email} can now sign in as an admin.`)
}

run()
  .catch((error) => {
    console.error(error.message)
    process.exitCode = 1
  })
  .finally(() => disconnectFromDatabase())
