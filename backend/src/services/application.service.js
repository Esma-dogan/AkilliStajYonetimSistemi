import { Application, User, Notification } from '../models/index.js';
import { Op } from 'sequelize';
import { sequelize } from '../database/config.js';

export const createApplication = async (studentId, applicationData) => {
  // Get student info to find advisor
  const student = await User.findByPk(studentId, {
    include: [{
      model: User,
      as: 'advisors',
      through: { attributes: [], where: { isActive: true } },
      where: { isActive: true },
      required: false
    }]
  });

  const advisorId = student?.advisors?.[0]?.id || null;

  // Find company by name if companyId not provided
  let companyId = applicationData.companyId;
  if (!companyId && applicationData.companyName) {
    const company = await User.findOne({
      where: {
        role: 'company',
        [Op.or]: [
          { companyName: { [Op.like]: `%${applicationData.companyName}%` } },
          { name: { [Op.like]: `%${applicationData.companyName}%` } }
        ]
      }
    });
    if (company) {
      companyId = company.id;
    }
  }

  const application = await Application.create({
    ...applicationData,
    studentId,
    companyId: companyId || null,
    advisorId
  });

  // Create notification for company (only if companyId exists)
  if (companyId) {
    await Notification.create({
      userId: companyId,
      type: 'application',
      title: 'Yeni Staj Başvurusu',
      message: `Yeni bir staj başvurusu aldınız: ${applicationData.position}`,
      relatedId: application.id,
      relatedType: 'application'
    });
  }

  // Create notification for advisor (if exists)
  if (advisorId) {
    await Notification.create({
      userId: advisorId,
      type: 'application',
      title: 'Yeni Staj Başvurusu',
      message: `Danışmanlığınızı yaptığınız bir öğrenci staj başvurusu yaptı`,
      relatedId: application.id,
      relatedType: 'application'
    });
  }

  return await Application.findByPk(application.id, {
    include: [
      { model: User, as: 'student', attributes: ['id', 'name', 'email', 'studentId', 'department'] },
      { model: User, as: 'company', attributes: ['id', 'name', 'email', 'companyName'] },
      { model: User, as: 'advisor', attributes: ['id', 'name', 'email'], required: false }
    ]
  });
};

export const getApplications = async (userId, role, filters = {}) => {
  const where = {};
  const include = [];

  // Role-based filtering
  if (role === 'student') {
    where.studentId = userId;
  } else if (role === 'company') {
    // For company, match both by companyId and companyName (case-insensitive)
    const company = await User.findByPk(userId);
    const companyName = company?.companyName || company?.name;
    
    if (companyName) {
      where[Op.or] = [
        { companyId: userId },
        { companyName: { [Op.like]: `%${companyName}%` } }
      ];
    } else {
      where.companyId = userId;
    }
    
  } else if (role === 'advisor') {
    where.advisorId = userId;
  }

  // Status filter (for non-company roles or when not specifically filtering by company approval)
  if (filters.status && filters.status !== 'all') {
    if (role === 'company') {
      if (filters.status === 'approved') {
        // For approved, show only company-approved applications
        where.companyApproved = true;
        // Don't filter by status field
      } else if (filters.status === 'pending') {
        // For pending, show only applications not yet approved by company
        where.companyApproved = false;
        // Don't filter by status field
      } else {
        // For other statuses, use status field
        where.status = filters.status;
      }
    } else {
      // For non-company roles, filter by status
      where.status = filters.status;
    }
  }

  // Date range filter
  if (filters.startDate) {
    where.startDate = { [Op.gte]: filters.startDate };
  }
  if (filters.endDate) {
    where.endDate = { [Op.lte]: filters.endDate };
  }

  // Include related data
  include.push(
    { model: User, as: 'student', attributes: ['id', 'name', 'email', 'studentId', 'department'] },
    { model: User, as: 'company', attributes: ['id', 'name', 'email', 'companyName'] },
    { model: User, as: 'advisor', attributes: ['id', 'name', 'email'], required: false }
  );

  const applications = await Application.findAll({
    where,
    include,
    order: [['createdAt', 'DESC']]
  });

  return applications;
};

export const getApplicationById = async (applicationId, userId, role) => {
  const application = await Application.findByPk(applicationId, {
    include: [
      { model: User, as: 'student', attributes: { exclude: ['password', 'refreshToken'] } },
      { model: User, as: 'company', attributes: { exclude: ['password', 'refreshToken'] } },
      { model: User, as: 'advisor', attributes: { exclude: ['password', 'refreshToken'] }, required: false }
    ]
  });

  if (!application) {
    throw new Error('Application not found');
  }

  // Check access permissions
  const hasAccess = 
    application.studentId === userId ||
    application.companyId === userId ||
    application.advisorId === userId ||
    role === 'admin';

  if (!hasAccess) {
    throw new Error('Access denied');
  }

  return application;
};

export const updateApplicationStatus = async (applicationId, userId, role, statusData) => {
  const application = await Application.findByPk(applicationId, {
    include: [
      { model: User, as: 'student' },
      { model: User, as: 'company' }
    ]
  });

  if (!application) {
    throw new Error('Application not found');
  }

  // Role-based status update logic
  let updateData = {};
  let notificationMessage = '';

  if (role === 'company') {
    if (statusData.status === 'approved') {
      updateData = {
        companyApproved: true,
        companyApprovedAt: new Date()
      };
      notificationMessage = `${application.company.companyName} başvurunuzu onayladı`;
    } else if (statusData.status === 'rejected') {
      updateData = {
        companyApproved: false,
        status: 'rejected',
        companyRejectionReason: statusData.rejectionReason
      };
      notificationMessage = `${application.company.companyName} başvurunuzu reddetti`;
    }
  } else if (role === 'advisor') {
    if (statusData.status === 'approved') {
      updateData = {
        advisorApproved: true,
        advisorApprovedAt: new Date()
      };
      notificationMessage = 'Danışmanınız başvurunuzu onayladı';
    } else if (statusData.status === 'rejected') {
      updateData = {
        advisorApproved: false,
        status: 'rejected',
        advisorRejectionReason: statusData.rejectionReason
      };
      notificationMessage = 'Danışmanınız başvurunuzu reddetti';
    }
  } else if (role === 'admin') {
    updateData = {
      adminApproved: statusData.status === 'approved',
      adminApprovedAt: statusData.status === 'approved' ? new Date() : null,
      adminApprovedBy: userId
    };
    if (statusData.status === 'rejected') {
      updateData.status = 'rejected';
    }
  }

  // Update status based on approvals
  if (role === 'company' && statusData.status === 'approved') {
    // If company approved and advisor also approved, set status to approved
    if (application.advisorApproved) {
      updateData.status = 'approved';
    }
    // If only company approved, keep status as pending (waiting for advisor)
    // But we already set companyApproved: true above
  } else if (role === 'advisor' && statusData.status === 'approved') {
    // If advisor approved and company also approved, set status to approved
    if (application.companyApproved) {
      updateData.status = 'approved';
    }
  }
  
  // If rejected, status is already set to rejected above
  
  // If all approvals are done, set status to approved
  if (updateData.companyApproved && updateData.advisorApproved) {
    updateData.status = 'approved';
  }

  await application.update(updateData);
  
  // Reload application to get updated data
  const updatedApp = await Application.findByPk(applicationId, {
    include: [
      { model: User, as: 'student' },
      { model: User, as: 'company' }
    ]
  });
  
  // Update status for student perspective: if company approved, status should reflect that
  // This helps students see approved applications even if advisor hasn't approved yet
  if (updatedApp.companyApproved && !updatedApp.advisorApproved && updatedApp.status === 'pending') {
    // For student view, if company approved, they should see it as approved
    // But we keep the backend status as pending until advisor approves
  }

  // Create notification
  if (notificationMessage) {
    await Notification.create({
      userId: application.studentId,
      type: statusData.status === 'approved' ? 'approval' : 'rejection',
      title: 'Başvuru Durumu Güncellendi',
      message: notificationMessage,
      relatedId: application.id,
      relatedType: 'application'
    });
  }

  return await Application.findByPk(applicationId, {
    include: [
      { model: User, as: 'student', attributes: ['id', 'name', 'email', 'studentId', 'department'] },
      { model: User, as: 'company', attributes: ['id', 'name', 'email', 'companyName'] },
      { model: User, as: 'advisor', attributes: ['id', 'name', 'email'], required: false }
    ]
  });
};

