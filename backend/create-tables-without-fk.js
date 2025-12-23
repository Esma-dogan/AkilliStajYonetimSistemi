import { sequelize } from './src/database/config.js';
import { QueryTypes } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Create tables without foreign keys first, then add foreign keys
 * This solves the self-referencing foreign key issue
 */
(async () => {
  try {
    console.log('🔧 Creating Tables Without Foreign Keys');
    console.log('========================================\n');

    await sequelize.authenticate();
    console.log('✅ Database connection established\n');

    const dbName = process.env.DB_NAME || 'staj_yonetim';

    // Step 1: Create users table without foreign key
    console.log('📋 Step 1: Creating users table (without foreign key)...');
    
    try {
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS \`users\` (
          \`id\` INTEGER auto_increment,
          \`name\` VARCHAR(100) NOT NULL,
          \`email\` VARCHAR(100) NOT NULL UNIQUE,
          \`password\` VARCHAR(255) NOT NULL,
          \`role\` ENUM('admin', 'student', 'advisor', 'company') NOT NULL DEFAULT 'student',
          \`studentId\` VARCHAR(50) UNIQUE,
          \`department\` VARCHAR(100),
          \`phone\` VARCHAR(20),
          \`companyName\` VARCHAR(200),
          \`companyAddress\` TEXT,
          \`title\` VARCHAR(100),
          \`isActive\` TINYINT(1) DEFAULT true,
          \`isApproved\` TINYINT(1) DEFAULT false,
          \`approvedAt\` DATETIME,
          \`approvedBy\` INTEGER,
          \`lastLogin\` DATETIME,
          \`refreshToken\` TEXT,
          \`createdAt\` DATETIME NOT NULL,
          \`updatedAt\` DATETIME NOT NULL,
          PRIMARY KEY (\`id\`)
        ) ENGINE=InnoDB;
      `, { type: QueryTypes.RAW });
      console.log('✅ users table created\n');
    } catch (error) {
      if (error.original && error.original.code === 'ER_TABLESPACE_EXISTS') {
        console.log('⚠️  Tablespace error. Dropping and recreating...');
        await sequelize.query('DROP TABLE IF EXISTS `users`', { type: QueryTypes.RAW });
        await sequelize.query('FLUSH TABLES', { type: QueryTypes.RAW });
        // Retry
        await sequelize.query(`
          CREATE TABLE \`users\` (
            \`id\` INTEGER auto_increment,
            \`name\` VARCHAR(100) NOT NULL,
            \`email\` VARCHAR(100) NOT NULL UNIQUE,
            \`password\` VARCHAR(255) NOT NULL,
            \`role\` ENUM('admin', 'student', 'advisor', 'company') NOT NULL DEFAULT 'student',
            \`studentId\` VARCHAR(50) UNIQUE,
            \`department\` VARCHAR(100),
            \`phone\` VARCHAR(20),
            \`companyName\` VARCHAR(200),
            \`companyAddress\` TEXT,
            \`title\` VARCHAR(100),
            \`isActive\` TINYINT(1) DEFAULT true,
            \`isApproved\` TINYINT(1) DEFAULT false,
            \`approvedAt\` DATETIME,
            \`approvedBy\` INTEGER,
            \`lastLogin\` DATETIME,
            \`refreshToken\` TEXT,
            \`createdAt\` DATETIME NOT NULL,
            \`updatedAt\` DATETIME NOT NULL,
            PRIMARY KEY (\`id\`)
          ) ENGINE=InnoDB;
        `, { type: QueryTypes.RAW });
        console.log('✅ users table created after cleanup\n');
      } else {
        throw error;
      }
    }

    // Step 2: Add foreign key constraint
    console.log('📋 Step 2: Adding foreign key constraint...');
    try {
      // Check if foreign key already exists
      const [fkCheck] = await sequelize.query(
        `SELECT CONSTRAINT_NAME 
         FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE 
         WHERE TABLE_SCHEMA = :dbName 
         AND TABLE_NAME = 'users' 
         AND COLUMN_NAME = 'approvedBy' 
         AND REFERENCED_TABLE_NAME IS NOT NULL`,
        {
          replacements: { dbName },
          type: QueryTypes.SELECT
        }
      );

      if (!fkCheck || !fkCheck.CONSTRAINT_NAME) {
        await sequelize.query(`
          ALTER TABLE \`users\`
          ADD CONSTRAINT \`users_approvedBy_fk\`
          FOREIGN KEY (\`approvedBy\`) REFERENCES \`users\`(\`id\`)
          ON DELETE SET NULL ON UPDATE CASCADE;
        `, { type: QueryTypes.RAW });
        console.log('✅ Foreign key constraint added\n');
      } else {
        console.log('ℹ️  Foreign key constraint already exists\n');
      }
    } catch (fkError) {
      console.log(`⚠️  Could not add foreign key: ${fkError.message}`);
      console.log('   (This is okay, table will work without it)\n');
    }

    // Step 3: Let Sequelize sync the rest
    console.log('📋 Step 3: Syncing remaining tables with Sequelize...');
    console.log('   (This will create applications, documents, notifications, etc.)\n');
    
    // Import models to register them
    await import('./src/models/index.js');
    
    // Sync remaining tables
    await sequelize.sync({ alter: false });
    console.log('✅ All tables synced successfully\n');

    console.log('✅ Database setup completed!');
    console.log('💡 You can now start your server: npm run dev\n');

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Setup failed:', error.message);
    if (error.original) {
      console.error('   Original error:', error.original.message);
    }
    process.exit(1);
  }
})();

