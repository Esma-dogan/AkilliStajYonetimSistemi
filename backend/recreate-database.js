import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Recreate Database Script
 * WARNING: This will delete all data in the database!
 * Use this only if you have tablespace issues that cannot be fixed otherwise
 */
(async () => {
  try {
    console.log('⚠️  DATABASE RECREATION SCRIPT');
    console.log('==============================');
    console.log('WARNING: This will DELETE ALL DATA in the database!');
    console.log('Press Ctrl+C within 5 seconds to cancel...\n');

    // Wait 5 seconds
    await new Promise(resolve => setTimeout(resolve, 5000));

    const dbName = process.env.DB_NAME || 'staj_yonetim';
    const dbUser = process.env.DB_USER || 'root';
    const dbPassword = process.env.DB_PASSWORD || '';
    const dbHost = process.env.DB_HOST || 'localhost';
    const dbPort = process.env.DB_PORT || 3306;

    // Connect without database name
    const sequelize = new Sequelize('', dbUser, dbPassword, {
      host: dbHost,
      port: dbPort,
      dialect: 'mysql',
      logging: false
    });

    await sequelize.authenticate();
    console.log('✅ Connected to MySQL server\n');

    // Drop database
    console.log(`🗑️  Dropping database '${dbName}'...`);
    try {
      await sequelize.query(`DROP DATABASE IF EXISTS \`${dbName}\``);
      console.log('✅ Database dropped\n');
    } catch (error) {
      console.log(`⚠️  Error dropping database: ${error.message}`);
      console.log('   (This might be okay if database doesn\'t exist)\n');
    }

    // Wait a bit
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Create database
    console.log(`📦 Creating database '${dbName}'...`);
    await sequelize.query(
      `CREATE DATABASE \`${dbName}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
    );
    console.log('✅ Database created\n');

    // Flush
    await sequelize.query('FLUSH TABLES');
    console.log('✅ Flushed tables\n');

    await sequelize.close();

    console.log('✅ Database recreation completed!');
    console.log('💡 You can now start your server: npm run dev');
    console.log('   The tables will be created automatically.\n');

    process.exit(0);
  } catch (error) {
    console.error('\n❌ Database recreation failed:', error.message);
    if (error.original) {
      console.error('   Original error:', error.original.message);
    }
    process.exit(1);
  }
})();

