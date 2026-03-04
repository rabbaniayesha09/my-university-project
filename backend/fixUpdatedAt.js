const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    // Update all Announcement rows where updatedAt is null
    const result = await prisma.announcement.updateMany({
        where: { updatedAt: null },
        data: { updatedAt: new Date() }
    });

    console.log(`✅ updatedAt fixed for ${result.count} announcement(s)`);
}

main()
    .catch(e => console.error(e))
    .finally(() => prisma.$disconnect());
