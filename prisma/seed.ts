import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const users = [
    { name: "Alice Johnson", email: "alice@docflow.com" },
    { name: "Bob Smith", email: "bob@docflow.com" },
    { name: "Charlie Davis", email: "charlie@docflow.com" },
  ];

  for (const user of users) {
    await prisma.user.upsert({
      where: { email: user.email },
      update: {},
      create: user,
    });
  }

  console.log("Seeded 3 users: Alice, Bob, Charlie");
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
