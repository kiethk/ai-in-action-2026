import path from "node:path";
import { createServer } from "./server.js";
import { loadSeedStoreFromFile } from "./store.js";

const defaultSeedPath = path.resolve(
  import.meta.dirname,
  "../../../data/members.json"
);
const seedPath = process.env["SEED_DATA_PATH"] ?? defaultSeedPath;
const port = Number(process.env["PORT"] ?? "8080");

const store = await loadSeedStoreFromFile(seedPath);
const server = createServer(store);

server.listen(port, () => {
  console.log(`@team/api listening on http://localhost:${port} (seed: ${seedPath})`);
});
