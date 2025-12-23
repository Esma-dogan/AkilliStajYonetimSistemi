import { sequelize } from './src/database/config.js';
import { repairDatabase, fixTablespaceError } from './src/database/repair.js';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Standalone database repair script
 * Run this if you encounter tablespace or other database issues
 * 
 * Usage: node repair-database.js
 */
(async () => {
  try {
    console.log('🔧 Database Repair Tool');
    console.log('======================\n');

    // Test connection
    await sequelize.authenticate();
    console.log('✅ Database connection established\n');

    // Run repair
    const repaired = await repairDatabase();
    
    if (repaired) {
      console.log('\n✅ Repair process completed successfully');
      console.log('💡 You can now restart your server with: npm run dev');
    } else {
      console.log('\n⚠️  Repair process completed with warnings');
      console.log('💡 Try restarting your server. If issues persist, you may need to manually fix the database.');
    }

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Repair process failed:', error.message);
    console.error('Error details:', error);
    process.exit(1);
  }
})();

