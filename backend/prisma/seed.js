import "../src/config/env.js";
import { execSync } from "child_process";
import { fileURLToPath } from "url";
import path from "path";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
console.log("Legacy seed data is already present in the database.");
console.log("Seeding CRAVELY Kitchen (showcase items)...");
execSync(`node "${path.join(__dirname, "seed_cravely.js")}"`, { stdio: "inherit" });
console.log("Done.");
