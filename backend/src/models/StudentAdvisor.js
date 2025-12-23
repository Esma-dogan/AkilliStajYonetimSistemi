import { DataTypes } from 'sequelize';
import { sequelize } from '../database/config.js';

// Junction table for student-advisor relationship
const StudentAdvisor = sequelize.define('StudentAdvisor', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  studentId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  advisorId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: 'Users',
      key: 'id'
    },
    onDelete: 'CASCADE'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true
  },
  assignedAt: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'student_advisors',
  indexes: [
    { fields: ['studentId'] },
    { fields: ['advisorId'] },
    { unique: true, fields: ['studentId', 'advisorId'] }
  ]
});

export default StudentAdvisor;

