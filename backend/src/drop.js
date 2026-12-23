const sequelize = require('./config/db');

async function dropTables() {
    try {
        console.log("🔄 Waxaan isku dayayaa inaan sifeeyo shaxaha xanniban...");
        await sequelize.query('DROP TABLE IF EXISTS "Students" CASCADE;');
        await sequelize.query('DROP TABLE IF EXISTS "ClassSchedules" CASCADE;');
        console.log("✅ Guul! Shaxaha gabi ahaanba waa la sifeeyay sxb!");
    } catch (error) {
        console.error("❌ Cilad:", error.message);
    } finally {
        await sequelize.close();
        process.exit();
    }
}
dropTables();