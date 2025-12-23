// Script to create or reset admin user
import { User } from './src/models/index.js';
import { hashPassword } from './src/utils/password.js';
import { sequelize } from './src/database/config.js';
import dotenv from 'dotenv';

dotenv.config();

async function createAdmin() {
  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    const adminEmail = 'admin@staj.com';
    const adminPassword = '123456';

    // Check if admin exists
    let admin = await User.findOne({ where: { email: adminEmail } });

    if (admin) {
      // Update existing admin
      const hashedPassword = await hashPassword(adminPassword);
      await admin.update({
        password: hashedPassword,
        role: 'admin',
        isActive: true,
        isApproved: true,
        name: 'Admin User'
      });
      console.log('✅ Admin user updated!');
      console.log(`   Email: ${adminEmail}`);
      console.log(`   Password: ${adminPassword}`);
    } else {
      // Create new admin
      const hashedPassword = await hashPassword(adminPassword);
      admin = await User.create({
        name: 'Admin User',
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
        isActive: true,
        isApproved: true,
        approvedAt: new Date()
      });
      console.log('✅ Admin user created!');
      console.log(`   Email: ${adminEmail}`);
      console.log(`   Password: ${adminPassword}`);
    }

    console.log('\n🎉 Admin hesabı hazır!');
    console.log('   Giriş bilgileri:');
    console.log(`   Email: ${adminEmail}`);
    console.log(`   Şifre: ${adminPassword}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin:', error.message);
    console.error(error);
    process.exit(1);
  }
}

createAdmin();

