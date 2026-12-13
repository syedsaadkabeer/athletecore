import bcrypt from "bcryptjs";
import pg from "pg";

const [name, email, password, role] = process.argv.slice(2);
const client = new pg.Client({ connectionString: process.env.DATABASE_URL });

await client.connect();
await client.query(
  "INSERT INTO users (name, email, password_hash, role) VALUES ($1, $2, $3, $4)",
  [name, email.toLowerCase(), await bcrypt.hash(password, 12), role]
);
await client.end();
console.log(`Created ${role}: ${email}`);