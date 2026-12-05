import { prisma } from "../src/lib/db";
import { processDueJobs } from "../src/lib/jobs";

async function main() {
  const summary = await processDueJobs();
  console.log(`Processed ${summary.processed}. Completed ${summary.completed}. Failed ${summary.failed}.`);
}

main()
  .catch((error) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
