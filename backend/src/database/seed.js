import { User, Application, Document, Notification } from '../models/index.js';
import { sequelize } from './config.js';
import { hashPassword } from '../utils/password.js';

const seedDatabase = async () => {
  try {
    console.log('🌱 Starting database seeding...');

    // Clear existing data (in development only)
    if (process.env.NODE_ENV !== 'production') {
      await Notification.destroy({ where: {}, force: true });
      await Document.destroy({ where: {}, force: true });
      await Application.destroy({ where: {}, force: true });
      await User.destroy({ where: {}, force: true });
      console.log('✅ Cleared existing data');
    }

    // Create Admin
    const admin = await User.create({
      name: 'Sistem Yöneticisi',
      email: 'admin@staj.com',
      password: await hashPassword('123456'),
      role: 'admin',
      isActive: true,
      isApproved: true,
      approvedAt: new Date()
    });
    console.log('✅ Created admin user');

    // Create Advisor
    const advisor = await User.create({
      name: 'Dr. Ayşe Demir',
      email: 'danisman@staj.com',
      password: await hashPassword('123456'),
      role: 'advisor',
      title: 'Dr.',
      department: 'Bilgisayar Mühendisliği',
      isActive: true,
      isApproved: true,
      approvedAt: new Date(),
      approvedBy: admin.id
    });
    console.log('✅ Created advisor user');

    // Create Company
    const company = await User.create({
      name: 'TechCorp A.Ş.',
      email: 'firma@staj.com',
      password: await hashPassword('123456'),
      role: 'company',
      companyName: 'TechCorp A.Ş.',
      companyAddress: 'Maslak, İstanbul',
      isActive: true,
      isApproved: true,
      approvedAt: new Date(),
      approvedBy: admin.id
    });
    console.log('✅ Created company user');

    // Create Student
    const student = await User.create({
      name: 'Ahmet Yılmaz',
      email: 'ogrenci@staj.com',
      password: await hashPassword('123456'),
      role: 'student',
      studentId: '2021001234',
      department: 'Bilgisayar Mühendisliği',
      phone: '0532 123 4567',
      isActive: true,
      isApproved: true
    });
    console.log('✅ Created student user');

    // Create Sample Applications
    const application1 = await Application.create({
      studentId: student.id,
      companyId: company.id,
      advisorId: advisor.id,
      position: 'Yazılım Geliştirme Stajyeri',
      companyName: 'TechCorp A.Ş.',
      description: 'Staj başvurusu açıklaması',
      startDate: '2024-06-15',
      endDate: '2024-08-15',
      status: 'pending'
    });
    console.log('✅ Created sample application 1');

    const application2 = await Application.create({
      studentId: student.id,
      companyId: company.id,
      advisorId: advisor.id,
      position: 'Frontend Geliştirici Stajyer',
      companyName: 'TechCorp A.Ş.',
      description: 'Staj başvurusu açıklaması',
      startDate: '2024-07-01',
      endDate: '2024-08-30',
      status: 'approved',
      companyApproved: true,
      companyApprovedAt: new Date(),
      advisorApproved: true,
      advisorApprovedAt: new Date()
    });
    console.log('✅ Created sample application 2');

    // Create Sample Notifications
    await Notification.create({
      userId: student.id,
      type: 'application',
      title: 'Yeni Başvuru',
      message: 'TechCorp A.Ş. başvurunuz inceleniyor',
      relatedId: application1.id,
      relatedType: 'application'
    });

    await Notification.create({
      userId: student.id,
      type: 'approval',
      title: 'Başvuru Onaylandı',
      message: 'Digital Yazılım başvurunuz onaylandı!',
      relatedId: application2.id,
      relatedType: 'application',
      isRead: true
    });

    await Notification.create({
      userId: company.id,
      type: 'application',
      title: 'Yeni Staj Başvurusu',
      message: 'Yeni bir staj başvurusu aldınız: Yazılım Geliştirme Stajyeri',
      relatedId: application1.id,
      relatedType: 'application'
    });
    console.log('✅ Created sample notifications');

    console.log('🎉 Database seeding completed successfully!');
    console.log('\n📝 Demo Accounts:');
    console.log('Admin: admin@staj.com / 123456');
    console.log('Advisor: danisman@staj.com / 123456');
    console.log('Company: firma@staj.com / 123456');
    console.log('Student: ogrenci@staj.com / 123456');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    process.exit(1);
  }
};

// Run if called directly
(async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established');
    
    // Sync database (create tables)
    await sequelize.sync({ alter: false, force: false });
    console.log('✅ Database synced - tables created');
    
    // Seed data
    await seedDatabase();
  } catch (error) {
    console.error('❌ Unable to seed database:', error);
    console.error('Error details:', error.message);
    process.exit(1);
  }
})();

export default seedDatabase;

