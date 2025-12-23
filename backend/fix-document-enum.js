// Script to fix Document type enum in MySQL
// Run this if you get "Invalid column" or ENUM errors

import { sequelize } from './src/database/config.js';
import dotenv from 'dotenv';

dotenv.config();

async function fixDocumentEnum() {
  try {
    console.log('Connecting to database...');
    await sequelize.authenticate();
    console.log('Database connection established.');

    // Check current enum values
    const [results] = await sequelize.query(`
      SELECT COLUMN_TYPE 
      FROM INFORMATION_SCHEMA.COLUMNS 
      WHERE TABLE_SCHEMA = '${process.env.DB_NAME}' 
      AND TABLE_NAME = 'documents' 
      AND COLUMN_NAME = 'type'
    `);

    console.log('Current enum values:', results[0]?.COLUMN_TYPE);

    // Alter enum to include internship_logbook
    await sequelize.query(`
      ALTER TABLE documents 
      MODIFY COLUMN type ENUM('cv', 'report', 'internship_logbook', 'certificate', 'other') 
      NOT NULL
    `);

    console.log('✅ Document type enum updated successfully!');
    console.log('✅ internship_logbook type is now available');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing enum:', error.message);
    process.exit(1);
  }
}

fixDocumentEnum();

