import { sequelize } from './src/database/config.js';
import { QueryTypes } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Aggressive tablespace fix script
 * This script forcefully removes orphaned tablespace files by working directly with MySQL
 */
(async () => {
  try {
    console.log('🔧 Aggressive Tablespace Fix');
    console.log('============================\n');

    await sequelize.authenticate();
    console.log('✅ Database connection established\n');

    const dbName = process.env.DB_NAME || 'staj_yonetim';
    const tablesToFix = ['users', 'applications', 'documents', 'notifications', 'studentadvisors'];

    for (const tableName of tablesToFix) {
      console.log(`\n🔧 Processing '${tableName}'...`);

      try {
        // Step 1: Flush tables
        await sequelize.query('FLUSH TABLES', { type: QueryTypes.RAW });
        console.log('   ✅ Flushed tables');

        // Step 2: Check if table exists
        const [tableCheck] = await sequelize.query(
          `SELECT COUNT(*) as count 
           FROM INFORMATION_SCHEMA.TABLES 
           WHERE TABLE_SCHEMA = :dbName 
           AND TABLE_NAME = :tableName`,
          {
            replacements: { dbName, tableName },
            type: QueryTypes.SELECT
          }
        );

        const exists = tableCheck && tableCheck.count > 0;

        if (exists) {
          console.log(`   ℹ️  Table exists, dropping...`);
          
          // Drop foreign keys first
          try {
            const constraints = await sequelize.query(
              `SELECT CONSTRAINT_NAME 
               FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
               WHERE TABLE_SCHEMA = :dbName 
               AND TABLE_NAME = :tableName 
               AND REFERENCED_TABLE_NAME IS NOT NULL`,
              {
                replacements: { dbName, tableName },
                type: QueryTypes.SELECT
              }
            );

            for (const constraint of constraints) {
              try {
                await sequelize.query(
                  `ALTER TABLE \`${tableName}\` DROP FOREIGN KEY \`${constraint.CONSTRAINT_NAME}\``,
                  { type: QueryTypes.RAW }
                );
              } catch (e) {
                // Ignore
              }
            }
          } catch (e) {
            // Ignore
          }

          // Drop table
          await sequelize.query(`DROP TABLE \`${tableName}\``, {
            type: QueryTypes.RAW
          });
          console.log(`   ✅ Dropped table`);
        } else {
          console.log(`   ℹ️  Table doesn't exist in MySQL`);
        }

        // Step 3: Force cleanup - try to create and immediately drop
        try {
          await sequelize.query(
            `CREATE TABLE IF NOT EXISTS \`${tableName}_force_cleanup\` (id INT PRIMARY KEY) ENGINE=InnoDB`,
            { type: QueryTypes.RAW }
          );
          await sequelize.query(`DROP TABLE IF EXISTS \`${tableName}_force_cleanup\``, {
            type: QueryTypes.RAW
          });
        } catch (e) {
          // Ignore
        }

        // Step 4: Final flush
        await sequelize.query('FLUSH TABLES', { type: QueryTypes.RAW });
        console.log(`   ✅ Cleanup completed for '${tableName}'`);

      } catch (error) {
        console.log(`   ⚠️  Error processing '${tableName}': ${error.message}`);
      }
    }

    console.log('\n✅ Force cleanup completed');
    console.log('💡 You can now restart your server: npm run dev\n');

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Force fix failed:', error.message);
    process.exit(1);
  }
})();

