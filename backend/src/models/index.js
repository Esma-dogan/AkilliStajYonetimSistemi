import User from './User.js';
import Application from './Application.js';
import Document from './Document.js';
import Notification from './Notification.js';
import StudentAdvisor from './StudentAdvisor.js';

// Define Relationships

// User Relationships
User.hasMany(Application, { foreignKey: 'studentId', as: 'studentApplications' });
User.hasMany(Application, { foreignKey: 'companyId', as: 'companyApplications' });
User.hasMany(Application, { foreignKey: 'advisorId', as: 'advisorApplications' });
User.hasMany(Document, { foreignKey: 'userId', as: 'documents' });
User.hasMany(Notification, { foreignKey: 'userId', as: 'notifications' });
User.belongsTo(User, { foreignKey: 'approvedBy', as: 'approver' });

// Application Relationships
Application.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
Application.belongsTo(User, { foreignKey: 'companyId', as: 'company' });
Application.belongsTo(User, { foreignKey: 'advisorId', as: 'advisor' });
Application.belongsTo(User, { foreignKey: 'adminApprovedBy', as: 'adminApprover' });
Application.hasMany(Document, { foreignKey: 'applicationId', as: 'documents' });

// Document Relationships
Document.belongsTo(User, { foreignKey: 'userId', as: 'user' });
Document.belongsTo(Application, { foreignKey: 'applicationId', as: 'application' });

// Notification Relationships
Notification.belongsTo(User, { foreignKey: 'userId', as: 'user' });

// Student-Advisor Relationships
StudentAdvisor.belongsTo(User, { foreignKey: 'studentId', as: 'student' });
StudentAdvisor.belongsTo(User, { foreignKey: 'advisorId', as: 'advisor' });
User.belongsToMany(User, {
  through: StudentAdvisor,
  foreignKey: 'studentId',
  otherKey: 'advisorId',
  as: 'advisors'
});
User.belongsToMany(User, {
  through: StudentAdvisor,
  foreignKey: 'advisorId',
  otherKey: 'studentId',
  as: 'students'
});

export {
  User,
  Application,
  Document,
  Notification,
  StudentAdvisor
};

