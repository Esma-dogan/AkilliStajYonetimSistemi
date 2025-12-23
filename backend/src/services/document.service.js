import { Document, User, Application, Notification } from '../models/index.js';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { Op } from 'sequelize';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const uploadDir = path.join(__dirname, '../../uploads');

// Ensure upload directory exists
const ensureUploadDir = async () => {
  try {
    await fs.access(uploadDir);
  } catch {
    await fs.mkdir(uploadDir, { recursive: true });
  }
};

export const uploadDocument = async (userId, file, documentData) => {
  await ensureUploadDir();

  // Validate document type
  const validTypes = ['cv', 'report', 'internship_logbook', 'certificate', 'other'];
  if (!validTypes.includes(documentData.type)) {
    throw new Error(`Invalid document type: ${documentData.type}. Valid types are: ${validTypes.join(', ')}`);
  }

  // Generate unique filename
  const timestamp = Date.now();
  const uniqueName = `${timestamp}-${file.originalname}`;
  const filePath = path.join(uploadDir, uniqueName);

  // Save file
  try {
    await fs.writeFile(filePath, file.buffer);
  } catch (error) {
    console.error('Error saving file:', error);
    throw new Error('Dosya kaydedilemedi');
  }

  // Create document record
  let document;
  try {
    document = await Document.create({
      userId,
      type: documentData.type,
      applicationId: documentData.applicationId || null,
      description: documentData.description || null,
      name: uniqueName,
      originalName: file.originalname,
      path: filePath,
      size: file.size,
      mimeType: file.mimetype
    });
  } catch (error) {
    console.error('Error creating document record:', error);
    // Clean up file if document creation fails
    try {
      await fs.unlink(filePath);
    } catch (unlinkError) {
      console.error('Error deleting file:', unlinkError);
    }
    
    if (error.name === 'SequelizeDatabaseError' && error.message.includes('ENUM')) {
      throw new Error('Geçersiz dosya tipi. Lütfen geçerli bir tip seçin (cv, report, internship_logbook, certificate, other)');
    }
    throw error;
  }

  // Send notifications based on document type (non-blocking)
  try {
    await sendDocumentNotifications(document);
  } catch (notificationError) {
    console.error('Error sending notifications:', notificationError);
    // Don't fail the upload if notifications fail
  }

  return await Document.findByPk(document.id, {
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
    ]
  });
};

// Send notifications when document is uploaded
const sendDocumentNotifications = async (document) => {
  const student = await User.findByPk(document.userId, {
    include: [{
      model: User,
      as: 'advisors',
      through: { attributes: [], where: { isActive: true } },
      where: { isActive: true },
      required: false
    }]
  });

  const advisorId = student?.advisors?.[0]?.id || null;

  if (document.type === 'cv' || document.type === 'report') {
    // CV and Report: notify advisor and company
    if (advisorId) {
      await Notification.create({
        userId: advisorId,
        type: 'document',
        title: `Yeni ${document.type === 'cv' ? 'CV' : 'Rapor'} Yüklendi`,
        message: `${student.name} yeni bir ${document.type === 'cv' ? 'CV' : 'rapor'} yükledi`,
        relatedId: document.id,
        relatedType: 'document'
      });
    }

    // Find company from student's active applications
    const activeApplication = await Application.findOne({
      where: {
        studentId: document.userId,
        status: { [Op.in]: ['pending', 'approved'] },
        companyId: { [Op.ne]: null }
      },
      order: [['createdAt', 'DESC']]
    });

    if (activeApplication && activeApplication.companyId) {
      await Notification.create({
        userId: activeApplication.companyId,
        type: 'document',
        title: `Yeni ${document.type === 'cv' ? 'CV' : 'Rapor'} Yüklendi`,
        message: `${student.name} yeni bir ${document.type === 'cv' ? 'CV' : 'rapor'} yükledi`,
        relatedId: document.id,
        relatedType: 'document'
      });
    }
  } else if (document.type === 'internship_logbook') {
    // Internship Logbook: notify only advisor
    if (advisorId) {
      await Notification.create({
        userId: advisorId,
        type: 'document',
        title: 'Yeni Staj Defteri Yüklendi',
        message: `${student.name} staj defteri yükledi. İncelemek için tıklayın.`,
        relatedId: document.id,
        relatedType: 'document'
      });
    }
  }
};

export const getUserDocuments = async (userId, filters = {}, role = 'student') => {
  let where = { isActive: true };

  // Role-based filtering
  if (role === 'student') {
    where.userId = userId;
  } else if (role === 'advisor') {
    // Advisor can see documents of their students
    // Find students where advisor is their advisor
    const advisor = await User.findByPk(userId, {
      include: [{
        model: User,
        as: 'students',
        through: { attributes: [], where: { isActive: true } },
        required: false
      }]
    });
    const studentIds = advisor?.students?.map(s => s.id) || [];
    if (studentIds.length === 0) {
      return [];
    }
    where.userId = { [Op.in]: studentIds };
  } else if (role === 'company') {
    // Company can see documents of students who applied to them
    const applications = await Application.findAll({
      where: { companyId: userId },
      attributes: ['studentId']
    });
    const studentIds = applications.map(a => a.studentId);
    if (studentIds.length === 0) {
      return [];
    }
    where.userId = { [Op.in]: studentIds };
  }

  if (filters.type) {
    where.type = filters.type;
  }

  if (filters.applicationId) {
    where.applicationId = filters.applicationId;
  }

  const documents = await Document.findAll({
    where,
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email', 'studentId'] }
    ],
    order: [['createdAt', 'DESC']]
  });

  return documents;
};

export const getDocumentById = async (documentId, userId, role) => {
  const document = await Document.findByPk(documentId, {
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email', 'studentId'] }
    ]
  });

  if (!document) {
    throw new Error('Document not found');
  }

  // Check access
  let hasAccess = document.userId === userId || role === 'admin';

  if (!hasAccess && role === 'advisor') {
    // Check if advisor has this student
    const student = await User.findByPk(document.userId, {
      include: [{
        model: User,
        as: 'advisors',
        through: { attributes: [], where: { isActive: true } },
        where: { id: userId },
        required: true
      }]
    });
    hasAccess = !!student;
  }

  if (!hasAccess && role === 'company') {
    // Check if company has application from this student
    const application = await Application.findOne({
      where: {
        studentId: document.userId,
        companyId: userId
      }
    });
    hasAccess = !!application;
  }

  if (!hasAccess) {
    throw new Error('Access denied');
  }

  return document;
};

export const deleteDocument = async (documentId, userId, role) => {
  const document = await Document.findByPk(documentId);

  if (!document) {
    throw new Error('Document not found');
  }

  // Check access
  const hasAccess = 
    document.userId === userId ||
    role === 'admin';

  if (!hasAccess) {
    throw new Error('Access denied');
  }

  // Delete file
  try {
    await fs.unlink(document.path);
  } catch (error) {
    console.error('Error deleting file:', error);
  }

  // Soft delete
  await document.update({ isActive: false });

  return document;
};

export const getDocumentFile = async (documentId, userId, role) => {
  const document = await Document.findByPk(documentId);

  if (!document) {
    throw new Error('Document not found');
  }

  // Check access
  const hasAccess = 
    document.userId === userId ||
    role === 'admin';

  if (!hasAccess) {
    throw new Error('Access denied');
  }

  // Check if file exists
  try {
    await fs.access(document.path);
  } catch {
    throw new Error('File not found on server');
  }

  return document;
};

