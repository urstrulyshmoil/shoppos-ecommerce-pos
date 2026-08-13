const fs = require("fs");
const path = require("path");
require("dotenv").config();

const pool = require("../config/db");

async function setupDatabase() {
  try {
    console.log("Connecting to MySQL...");

    const schemaPath = path.join(__dirname, "schema.sql");

    const schema = fs.readFileSync(schemaPath, "utf8");

    // Remove SQL comments
    const cleanSchema = schema
      .split("\n")
      .filter((line) => !line.trim().startsWith("--"))
      .join("\n");

    // Split the schema into individual SQL statements
    const statements = cleanSchema
      .split(";")
      .map((statement) => statement.trim())
      .filter((statement) => statement.length > 0);

    console.log(`Found ${statements.length} SQL statements.`);
    console.log("Creating database tables...");

    for (const statement of statements) {
      await pool.query(statement);
    }

    console.log("================================");
    console.log("✅ Database setup successful!");
    console.log("✅ All tables created.");
    console.log("================================");

    await pool.end();

  } catch (error) {
    console.error("❌ Database setup failed:");
    console.error(error);

    await pool.end();

    process.exit(1);
  }
}

setupDatabase();