import { sequelize } from './config.js';
import { QueryTypes } from 'sequelize';

/**
 * Database Repair Utility
 * Fixes tablespace issues and other MySQL-specific problems
 */
const repairDatabase = async () => {
  try {
    console.log('🔧 Starting database repair...');

    // Get database name
    const dbName = process.env.DB_NAME || 'staj_yonetim';
    
    // List of tables that might have issues
    const tablesToCheck = [
      'users',
      'applications',
      'documents',
      'notifications',
      'studentadvisors'
    ];

    for (const tableName of tablesToCheck) {
      try {
        // Check if table exists
        const results = await sequelize.query(
          `SELECT COUNT(*) as count 
           FROM INFORMATION_SCHEMA.TABLES 
           WHERE TABLE_SCHEMA = :dbName 
           AND TABLE_NAME = :tableName`,
          {
            replacements: { dbName, tableName },
            type: QueryTypes.SELECT
          }
        );

        const tableExists = results && results.length > 0 && results[0].count > 0;

        if (tableExists) {
          // Check if table is accessible
          try {
            await sequelize.query(`SELECT 1 FROM \`${tableName}\` LIMIT 1`, {
              type: QueryTypes.SELECT
            });
            console.log(`✅ Table '${tableName}' is accessible`);
          } catch (error) {
            // Table exists but has issues (like tablespace problems)
            if (error.original && error.original.code === 'ER_TABLESPACE_EXISTS') {
              console.log(`⚠️  Table '${tableName}' has tablespace issues. Attempting to fix...`);
              
              try {
                // Try to discard tablespace
                await sequelize.query(`ALTER TABLE \`${tableName}\` DISCARD TABLESPACE`, {
                  type: QueryTypes.RAW
                });
                console.log(`✅ Discarded tablespace for '${tableName}'`);
                
                // Import tablespace
                await sequelize.query(`ALTER TABLE \`${tableName}\` IMPORT TABLESPACE`, {
                  type: QueryTypes.RAW
                });
                console.log(`✅ Imported tablespace for '${tableName}'`);
              } catch (discardError) {
                // If discard fails, drop the table and let Sequelize recreate it
                console.log(`⚠️  Could not fix tablespace for '${tableName}'. Dropping table...`);
                
                // Drop foreign key constraints first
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
                    } catch (fkError) {
                      // Ignore if constraint doesn't exist
                    }
                  }
                } catch (fkError) {
                  // Continue even if FK drop fails
                }

                // Drop the table
                await sequelize.query(`DROP TABLE IF EXISTS \`${tableName}\``, {
                  type: QueryTypes.RAW
                });
                console.log(`✅ Dropped problematic table '${tableName}'`);
              }
            } else {
              // Other error - try to drop and recreate
              console.log(`⚠️  Table '${tableName}' has issues: ${error.message}`);
              console.log(`   Attempting to drop and recreate...`);
              
              try {
                // Drop foreign key constraints first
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
                  } catch (fkError) {
                    // Ignore if constraint doesn't exist
                  }
                }

                await sequelize.query(`DROP TABLE IF EXISTS \`${tableName}\``, {
                  type: QueryTypes.RAW
                });
                console.log(`✅ Dropped problematic table '${tableName}'`);
              } catch (dropError) {
                console.log(`⚠️  Could not drop table '${tableName}': ${dropError.message}`);
              }
            }
          }
        } else {
          console.log(`ℹ️  Table '${tableName}' does not exist (will be created)`);
        }
      } catch (error) {
        console.log(`⚠️  Error checking table '${tableName}': ${error.message}`);
        // Continue with other tables
      }
    }

    console.log('✅ Database repair completed');
    return true;
  } catch (error) {
    console.error('❌ Database repair failed:', error.message);
    // Don't throw - let Sequelize try to sync anyway
    return false;
  }
};

/**
 * Fix specific tablespace error for a table
 * This handles the case where MySQL has orphaned tablespace files
 */
const fixTablespaceError = async (tableName) => {
  try {
    const dbName = process.env.DB_NAME || 'staj_yonetim';
    
    console.log(`🔧 Attempting to fix tablespace for '${tableName}'...`);

    // Step 1: Try to flush tables to clear any cached table definitions
    try {
      await sequelize.query(`FLUSH TABLES`, {
        type: QueryTypes.RAW
      });
      console.log(`✅ Flushed tables cache`);
    } catch (flushError) {
      // Continue even if flush fails
    }

    // Step 2: Check if table actually exists in MySQL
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

    const tableExists = tableCheck && tableCheck.count > 0;

    if (tableExists) {
      // Table exists, try to discard tablespace first
      try {
        await sequelize.query(`ALTER TABLE \`${tableName}\` DISCARD TABLESPACE`, {
          type: QueryTypes.RAW
        });
        console.log(`✅ Discarded tablespace for '${tableName}'`);
      } catch (discardError) {
        console.log(`⚠️  Could not discard tablespace: ${discardError.message}`);
      }

      // Drop foreign key constraints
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
          } catch (fkError) {
            // Ignore
          }
        }
      } catch (fkError) {
        // Continue
      }

      // Drop the table
      await sequelize.query(`DROP TABLE \`${tableName}\``, {
        type: QueryTypes.RAW
      });
      console.log(`✅ Dropped existing table '${tableName}'`);
    } else {
      // Table doesn't exist but tablespace file does - this is the problematic case
      console.log(`⚠️  Table '${tableName}' doesn't exist but tablespace file may exist`);
      console.log(`   Attempting to force cleanup...`);
      
      // Try to create a temporary table with same name to force MySQL to recognize the conflict
      try {
        await sequelize.query(
          `CREATE TABLE \`${tableName}_temp_cleanup\` (id INT PRIMARY KEY) ENGINE=InnoDB`,
          { type: QueryTypes.RAW }
        );
        await sequelize.query(`DROP TABLE \`${tableName}_temp_cleanup\``, {
          type: QueryTypes.RAW
        });
      } catch (tempError) {
        // Ignore
      }

      // Force flush again
      try {
        await sequelize.query(`FLUSH TABLES`, {
          type: QueryTypes.RAW
        });
      } catch (flushError) {
        // Ignore
      }
    }

    // Step 3: Wait a bit for MySQL to process
    await new Promise(resolve => setTimeout(resolve, 500));

    // Step 4: Try to drop again (in case it was created between checks)
    try {
      await sequelize.query(`DROP TABLE IF EXISTS \`${tableName}\``, {
        type: QueryTypes.RAW
      });
    } catch (dropError) {
      // Ignore if it fails
    }

    console.log(`✅ Cleanup completed for '${tableName}'`);
    return true;
  } catch (error) {
    console.error(`❌ Failed to fix tablespace for '${tableName}':`, error.message);
    return false;
  }
};

export { repairDatabase, fixTablespaceError };

