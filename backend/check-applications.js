// Script to check applications in database
import { Application, User } from './src/models/index.js';
import { sequelize } from './src/database/config.js';
import dotenv from 'dotenv';

dotenv.config();

async function checkApplications() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.\n');

    // Get all applications
    const applications = await Application.findAll({
      include: [
        { model: User, as: 'student', attributes: ['id', 'name', 'email', 'studentId'] },
        { model: User, as: 'company', attributes: ['id', 'name', 'email', 'companyName'], required: false },
        { model: User, as: 'advisor', attributes: ['id', 'name', 'email'], required: false }
      ],
      order: [['createdAt', 'DESC']]
    });

    console.log(`📋 Toplam ${applications.length} başvuru bulundu:\n`);

    if (applications.length === 0) {
      console.log('❌ Henüz başvuru yok.');
      return;
    }

    applications.forEach((app, index) => {
      console.log(`${index + 1}. Başvuru ID: ${app.id}`);
      console.log(`   Öğrenci: ${app.student?.name || 'Bilinmiyor'} (${app.student?.email || 'N/A'})`);
      console.log(`   Öğrenci ID: ${app.studentId}`);
      console.log(`   Firma: ${app.companyName || app.company?.companyName || 'N/A'}`);
      console.log(`   Firma ID: ${app.companyId || 'N/A'}`);
      console.log(`   Pozisyon: ${app.position}`);
      console.log(`   Durum: ${app.status}`);
      console.log(`   Tarih: ${app.createdAt ? new Date(app.createdAt).toLocaleString('tr-TR') : 'N/A'}`);
      console.log('');
    });

    // Check for applications without studentId
    const orphanedApps = applications.filter(app => !app.studentId);
    if (orphanedApps.length > 0) {
      console.log(`⚠️  ${orphanedApps.length} başvuruda öğrenci ID yok!`);
    }

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

checkApplications();

