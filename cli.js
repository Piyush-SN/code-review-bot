import { readFileSync } from "node:fs";
import { review } from "./review.js";

const path = process.argv[2];
const code = readFileSync(path, "utf8");

console.log(await review([{ role: "user", content: code }]));