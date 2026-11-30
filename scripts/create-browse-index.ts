import { createBrowseIndex } from "../src/server/storage/browse-diagrams";

// Run once on a new install: the browse page reads an index that nothing else
// creates from scratch.
const entryCount = await createBrowseIndex();
console.log(`Browse index is ready (${entryCount} entries).`);
