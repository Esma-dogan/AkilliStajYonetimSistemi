import { DataTypes } from 'sequelize';
import { sequelize } from '../database/config.js';

const Application = sequelize.define('Application', {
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
  companyId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    },
    onDelete: 'SET NULL'
  },
  position: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  companyName: {
    type: DataTypes.STRING(200),
    allowNull: false
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  startDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  endDate: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  status: {
    type: DataTypes.ENUM('pending', 'approved', 'rejected', 'completed', 'cancelled'),
    defaultValue: 'pending',
    allowNull: false
  },
  // Company approval
  companyApproved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  companyApprovedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  companyRejectionReason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Advisor approval
  advisorId: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  advisorApproved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  advisorApprovedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  advisorRejectionReason: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  // Admin approval (if needed)
  adminApproved: {
    type: DataTypes.BOOLEAN,
    defaultValue: false
  },
  adminApprovedAt: {
    type: DataTypes.DATE,
    allowNull: true
  },
  adminApprovedBy: {
    type: DataTypes.INTEGER,
    allowNull: true,
    references: {
      model: 'Users',
      key: 'id'
    }
  },
  notes: {
    type: DataTypes.TEXT,
    allowNull: true
  }
}, {
  tableName: 'applications',
  indexes: [
    { fields: ['studentId'] },
    { fields: ['companyId'] },
    { fields: ['advisorId'] },
    { fields: ['status'] },
    { fields: ['startDate', 'endDate'] }
  ]
});

export default Application;

