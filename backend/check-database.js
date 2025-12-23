import { sequelize } from './src/database/config.js';
import { QueryTypes } from 'sequelize';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Veritabanı Durum Kontrol Scripti
 * Veritabanının ve tabloların mevcut olup olmadığını kontrol eder
 */
(async () => {
  try {
    console.log('🔍 Veritabanı Durum Kontrolü');
    console.log('============================\n');

    // Veritabanı bağlantısını test et
    try {
      await sequelize.authenticate();
      console.log('✅ Veritabanı bağlantısı başarılı\n');
    } catch (error) {
      console.error('❌ Veritabanı bağlantısı başarısız:', error.message);
      console.log('\n💡 Çözüm önerileri:');
      console.log('   1. MySQL servisinin çalıştığından emin olun');
      console.log('   2. .env dosyasındaki veritabanı bilgilerini kontrol edin');
      console.log('   3. Veritabanının oluşturulduğundan emin olun');
      process.exit(1);
    }

    const dbName = process.env.DB_NAME || 'staj_yonetim';

    // Veritabanının varlığını kontrol et
    try {
      const [dbCheck] = await sequelize.query(
        `SELECT SCHEMA_NAME 
         FROM INFORMATION_SCHEMA.SCHEMATA 
         WHERE SCHEMA_NAME = :dbName`,
        {
          replacements: { dbName },
          type: QueryTypes.SELECT
        }
      );

      if (dbCheck) {
        console.log(`✅ Veritabanı '${dbName}' mevcut\n`);
      } else {
        console.log(`❌ Veritabanı '${dbName}' bulunamadı\n`);
        console.log('💡 Veritabanını oluşturmak için:');
        console.log(`   CREATE DATABASE ${dbName} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n`);
        process.exit(1);
      }
    } catch (error) {
      console.error('❌ Veritabanı kontrolü başarısız:', error.message);
      process.exit(1);
    }

    // Tabloları listele
    console.log('📊 Tablo Durumu:');
    console.log('----------------');

    const tables = await sequelize.query(
      `SELECT TABLE_NAME, TABLE_ROWS, DATA_LENGTH, INDEX_LENGTH
       FROM INFORMATION_SCHEMA.TABLES 
       WHERE TABLE_SCHEMA = :dbName 
       AND TABLE_TYPE = 'BASE TABLE'
       ORDER BY TABLE_NAME`,
      {
        replacements: { dbName },
        type: QueryTypes.SELECT
      }
    );

    const expectedTables = ['users', 'applications', 'documents', 'notifications', 'studentadvisors'];

    if (tables.length === 0) {
      console.log('⚠️  Hiç tablo bulunamadı\n');
      console.log('💡 Tabloları oluşturmak için backend\'i başlatın:');
      console.log('   npm run dev\n');
    } else {
      console.log(`\n✅ Toplam ${tables.length} tablo bulundu:\n`);

      const existingTableNames = tables.map(t => t.TABLE_NAME.toLowerCase());

      for (const table of tables) {
        const rows = table.TABLE_ROWS || 0;
        const size = ((table.DATA_LENGTH || 0) + (table.INDEX_LENGTH || 0)) / 1024;
        console.log(`   ✓ ${table.TABLE_NAME.padEnd(20)} - ${rows} kayıt - ${size.toFixed(2)} KB`);
      }

      console.log('\n📋 Beklenen Tablolar:');
      for (const expectedTable of expectedTables) {
        const exists = existingTableNames.includes(expectedTable.toLowerCase());
        const status = exists ? '✅' : '❌';
        console.log(`   ${status} ${expectedTable}`);
      }

      // Eksik tabloları göster
      const missingTables = expectedTables.filter(
        t => !existingTableNames.includes(t.toLowerCase())
      );

      if (missingTables.length > 0) {
        console.log(`\n⚠️  ${missingTables.length} tablo eksik: ${missingTables.join(', ')}`);
        console.log('💡 Eksik tabloları oluşturmak için backend\'i başlatın:');
        console.log('   npm run dev\n');
      } else {
        console.log('\n✅ Tüm beklenen tablolar mevcut!\n');
      }
    }

    // Tabloların erişilebilirliğini test et
    console.log('🔍 Tablo Erişilebilirlik Testi:');
    console.log('-------------------------------');

    let accessibleCount = 0;
    let errorCount = 0;

    for (const table of tables) {
      try {
        await sequelize.query(`SELECT 1 FROM \`${table.TABLE_NAME}\` LIMIT 1`, {
          type: QueryTypes.SELECT
        });
        console.log(`   ✅ ${table.TABLE_NAME} - Erişilebilir`);
        accessibleCount++;
      } catch (error) {
        console.log(`   ❌ ${table.TABLE_NAME} - Hata: ${error.message}`);
        errorCount++;
      }
    }

    if (errorCount > 0) {
      console.log(`\n⚠️  ${errorCount} tabloda sorun tespit edildi`);
      console.log('💡 Sorunları düzeltmek için:');
      console.log('   npm run repair\n');
    } else if (tables.length > 0) {
      console.log(`\n✅ Tüm tablolar erişilebilir (${accessibleCount}/${tables.length})\n`);
    }

    // Özet
    console.log('📊 Özet:');
    console.log('--------');
    console.log(`   Veritabanı: ${dbName} ✅`);
    console.log(`   Tablo sayısı: ${tables.length}`);
    console.log(`   Erişilebilir: ${accessibleCount}`);
    console.log(`   Sorunlu: ${errorCount}\n`);

    if (errorCount === 0 && tables.length >= expectedTables.length) {
      console.log('✅ Veritabanı hazır ve çalışır durumda!\n');
    } else {
      console.log('⚠️  Veritabanı hazır değil. Yukarıdaki önerilere bakın.\n');
    }

    await sequelize.close();
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Kontrol sırasında hata:', error.message);
    console.error('Detaylar:', error);
    process.exit(1);
  }
})();

