import { User, Application, Document, Notification, StudentAdvisor } from '../models/index.js';
import { Op } from 'sequelize';
import { sequelize } from '../database/config.js';
import { Sequelize } from 'sequelize';

export const getAdminStatistics = async () => {
  // User counts by role
  const userCounts = await User.findAll({
    attributes: [
      'role',
      [sequelize.fn('COUNT', sequelize.col('id')), 'count']
    ],
    group: ['role'],
    raw: true
  });

  // Application statistics
  const totalApplications = await Application.count();
  const pendingApplications = await Application.count({ where: { status: 'pending' } });
  const approvedApplications = await Application.count({ where: { status: 'approved' } });
  const rejectedApplications = await Application.count({ where: { status: 'rejected' } });
  const completedApplications = await Application.count({ where: { status: 'completed' } });

  // Approval rate
  const approvalRate = totalApplications > 0 
    ? ((approvedApplications / totalApplications) * 100).toFixed(2)
    : 0;

  return {
    users: {
      total: await User.count(),
      students: await User.count({ where: { role: 'student' } }),
      advisors: await User.count({ where: { role: 'advisor' } }),
      companies: await User.count({ where: { role: 'company' } }),
      admins: await User.count({ where: { role: 'admin' } })
    },
    applications: {
      total: totalApplications,
      pending: pendingApplications,
      approved: approvedApplications,
      rejected: rejectedApplications,
      completed: completedApplications,
      approvalRate: parseFloat(approvalRate)
    },
    userCounts
  };
};

export const getStudentStatistics = async (userId) => {
  const totalApplications = await Application.count({ where: { studentId: userId } });
  
  // Approved: Applications where company approved OR status is approved
  // From student perspective, if company approved, it should count as approved
  // This should be counted first to avoid double counting
  const approvedApplications = await Application.count({ 
    where: { 
      studentId: userId,
      [Op.or]: [
        { status: 'approved' },
        { companyApproved: true }
      ]
    } 
  });
  
  // Rejected: Applications with rejected status OR company rejected with reason
  const rejectedApplications = await Application.count({ 
    where: { 
      studentId: userId,
      [Op.or]: [
        { status: 'rejected' },
        { 
          companyApproved: false,
          companyRejectionReason: { [Op.ne]: null }
        }
      ]
    } 
  });
  
  // Pending: Applications that are NOT approved by company and NOT rejected
  // Logic: status is pending AND (companyApproved is false/null) AND NOT rejected by company
  const pendingApplications = await Application.count({ 
    where: { 
      studentId: userId,
      [Op.and]: [
        { status: 'pending' },
        {
          [Op.or]: [
            { companyApproved: false },
            { companyApproved: null }
          ]
        },
        {
          [Op.or]: [
            { companyRejectionReason: null },
            { companyRejectionReason: '' }
          ]
        }
      ]
    } 
  });

  const successRate = totalApplications > 0
    ? ((approvedApplications / totalApplications) * 100).toFixed(2)
    : 0;

  // Recent applications
  const recentApplications = await Application.findAll({
    where: { studentId: userId },
    limit: 5,
    order: [['createdAt', 'DESC']],
    include: [
      { model: User, as: 'company', attributes: ['id', 'name', 'companyName'] }
    ]
  });

  // Uploaded documents count
  const documentCount = await Document.count({
    where: { userId, isActive: true }
  });

  return {
    applications: {
      total: totalApplications,
      pending: pendingApplications,
      approved: approvedApplications,
      rejected: rejectedApplications,
      successRate: parseFloat(successRate)
    },
    documents: {
      total: documentCount
    },
    recentApplications
  };
};

export const getCompanyStatistics = async (userId) => {
  try {
    // Total applications for this company
    // Also include applications where companyName matches (for manual entries, case-insensitive)
    const company = await User.findByPk(userId);
    const companyName = company?.companyName || company?.name;
    
    let companyWhere = { companyId: userId };
    if (companyName) {
      companyWhere = {
        [Op.or]: [
          { companyId: userId },
          { companyName: { [Op.like]: `%${companyName}%` } }
        ]
      };
    }
    
    const totalApplications = await Application.count({ 
      where: companyWhere
    });
    
    // Pending: Applications not yet approved by company
    const pendingWhere = { ...companyWhere, companyApproved: false };
    const pendingApplications = await Application.count({ 
      where: pendingWhere
    });
    
    // Approved: Applications approved by company
    const approvedWhere = { ...companyWhere, companyApproved: true };
    const approvedApplications = await Application.count({ 
      where: approvedWhere
    });
    
    const rejectedWhere = { ...companyWhere, status: 'rejected' };
    const rejectedApplications = await Application.count({ 
      where: rejectedWhere
    });

    // Recent pending applications (not yet approved by company)
    const recentPendingApplications = await Application.findAll({
      where: pendingWhere,
      limit: 5,
      order: [['createdAt', 'DESC']],
      include: [
        { model: User, as: 'student', attributes: ['id', 'name', 'studentId', 'department'] }
      ]
    });

    return {
      applications: {
        total: totalApplications,
        pending: pendingApplications,
        approved: approvedApplications,
        rejected: rejectedApplications
      },
      recentPendingApplications
    };
  } catch (error) {
    console.error('Error in getCompanyStatistics:', error);
    throw error;
  }
};

export const getAdvisorStatistics = async (userId) => {
  const totalStudents = await StudentAdvisor.count({
    where: { advisorId: userId, isActive: true }
  });

  const totalApplications = await Application.count({ where: { advisorId: userId } });
  const pendingApplications = await Application.count({ 
    where: { advisorId: userId, status: 'pending' } 
  });
  const approvedApplications = await Application.count({ 
    where: { advisorId: userId, status: 'approved' } 
  });

  // Documents (reports & logbooks) of assigned students
  const studentLinks = await StudentAdvisor.findAll({
    where: { advisorId: userId, isActive: true },
    attributes: ['studentId']
  });
  const studentIds = studentLinks.map(l => l.studentId);

  let pendingReports = 0;
  let pendingLogbooks = 0;
  if (studentIds.length > 0) {
    pendingReports = await Document.count({
      where: {
        userId: { [Op.in]: studentIds },
        type: 'report',
        isActive: true
      }
    });
    pendingLogbooks = await Document.count({
      where: {
        userId: { [Op.in]: studentIds },
        type: 'internship_logbook',
        isActive: true
      }
    });
  }

  // Recent applications
  const recentApplications = await Application.findAll({
    where: { advisorId: userId },
    limit: 5,
    order: [['createdAt', 'DESC']],
    include: [
      { model: User, as: 'student', attributes: ['id', 'name', 'studentId', 'department'] },
      { model: User, as: 'company', attributes: ['id', 'name', 'companyName'] }
    ]
  });

  return {
    students: {
      total: totalStudents
    },
    applications: {
      total: totalApplications,
      pending: pendingApplications,
      approved: approvedApplications
    },
    documents: {
      reports: pendingReports,
      logbooks: pendingLogbooks
    },
    recentApplications
  };
};

export const getApplicationTrend = async (months = 6) => {
  const startDate = new Date();
  startDate.setMonth(startDate.getMonth() - months);

  const applications = await Application.findAll({
    where: {
      createdAt: {
        [Op.gte]: startDate
      }
    },
    attributes: [
      [sequelize.fn('DATE_FORMAT', sequelize.col('createdAt'), '%Y-%m'), 'month'],
      [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
      [
        sequelize.literal(`SUM(CASE WHEN status = 'approved' THEN 1 ELSE 0 END)`),
        'approved'
      ]
      ,
      [
        sequelize.literal(`SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END)`),
        'pending'
      ],
      [
        sequelize.literal(`SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END)`),
        'rejected'
      ],
      [
        sequelize.literal(`SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)`),
        'completed'
      ]
    ],
    group: [sequelize.fn('DATE_FORMAT', sequelize.col('createdAt'), '%Y-%m')],
    order: [[sequelize.fn('DATE_FORMAT', sequelize.col('createdAt'), '%Y-%m'), 'ASC']],
    raw: true
  });

  return applications;
};

export const getDepartmentApplicationCounts = async (limit = 10) => {
  // Count applications by student's department
  const rows = await Application.findAll({
    attributes: [
      [sequelize.col('student.department'), 'department'],
      [sequelize.fn('COUNT', sequelize.col('Application.id')), 'count']
    ],
    include: [{
      model: User,
      as: 'student',
      attributes: [],
      required: true,
      where: {
        department: { [Op.ne]: null }
      }
    }],
    group: [sequelize.col('student.department')],
    order: [[sequelize.literal('count'), 'DESC']],
    limit,
    raw: true
  });

  // Normalize counts to numbers
  return rows.map(r => ({
    department: r.department || 'Belirtilmemiş',
    count: typeof r.count === 'string' ? parseInt(r.count, 10) : r.count
  }));
};

