import { User, Application, Document, Notification, StudentAdvisor } from '../models/index.js';
import { hashPassword } from '../utils/password.js';
import { Op } from 'sequelize';

export const getAllUsers = async (filters = {}) => {
  const where = {};

  if (filters.role && filters.role !== 'all') {
    where.role = filters.role;
  }

  if (filters.search) {
    where[Op.or] = [
      { name: { [Op.like]: `%${filters.search}%` } },
      { email: { [Op.like]: `%${filters.search}%` } }
    ];
  }

  if (filters.department) {
    where.department = filters.department;
  }

  const users = await User.findAll({
    where,
    attributes: { exclude: ['password', 'refreshToken'] },
    order: [['createdAt', 'DESC']]
  });

  return users;
};

export const getUserById = async (userId) => {
  const user = await User.findByPk(userId, {
    attributes: { exclude: ['password', 'refreshToken'] },
    include: [
      {
        model: User,
        as: 'approver',
        attributes: ['id', 'name', 'email'],
        required: false
      }
    ]
  });

  if (!user) {
    throw new Error('User not found');
  }

  return user;
};

export const updateUser = async (userId, updateData, isAdmin = false) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error('User not found');
  }

  // Convert empty strings to null
  Object.keys(updateData).forEach(key => {
    if (updateData[key] === '' || updateData[key] === undefined) {
      updateData[key] = null;
    }
  });

  // Hash password if provided
  if (updateData.password) {
    updateData.password = await hashPassword(updateData.password);
  }

  // Check studentId uniqueness if it's being updated
  if (updateData.studentId && updateData.studentId !== user.studentId) {
    const existingStudent = await User.findOne({ 
      where: { 
        studentId: updateData.studentId,
        id: { [Op.ne]: userId }
      } 
    });
    if (existingStudent) {
      throw new Error('Bu öğrenci numarası zaten kullanılıyor');
    }
  }

  // Admin can update approval status
  if (isAdmin && updateData.isApproved !== undefined && !user.isApproved && updateData.isApproved) {
    updateData.approvedAt = new Date();
    updateData.approvedBy = updateData.approvedBy;
  }

  await user.update(updateData);

  return await User.findByPk(userId, {
    attributes: { exclude: ['password', 'refreshToken'] }
  });
};

export const deleteUser = async (userId) => {
  const user = await User.findByPk(userId);

  if (!user) {
    throw new Error('User not found');
  }

  await user.destroy();
};

export const updateProfile = async (userId, profileData) => {
  // Persist student-advisor assignment if provided (student only)
  const user = await User.findByPk(userId);
  if (!user) {
    throw new Error('User not found');
  }

  // Extract advisorId from profileData (Joi strips unknowns; we allow advisorId in schema)
  let advisorId = profileData.advisorId;
  delete profileData.advisorId;

  // Student can update their own studentId and profile fields
  await updateUser(userId, profileData, false);

  if (user.role === 'student') {
    // Normalize advisorId
    if (advisorId === '' || advisorId === undefined) advisorId = null;

    // Clear assignment
    if (advisorId === null) {
      await StudentAdvisor.update(
        { isActive: false },
        { where: { studentId: userId } }
      );
      // Optionally detach pending applications from advisor (keep history untouched)
      await Application.update(
        { advisorId: null },
        { where: { studentId: userId, status: 'pending' } }
      );
    } else {
      // Validate advisor exists
      const advisor = await User.findOne({
        where: { id: advisorId, role: 'advisor', isActive: true }
      });
      if (!advisor) {
        throw new Error('Geçersiz danışman seçimi');
      }

      // Deactivate all previous assignments, then activate/create selected one
      await StudentAdvisor.update(
        { isActive: false },
        { where: { studentId: userId } }
      );

      const existing = await StudentAdvisor.findOne({
        where: { studentId: userId, advisorId }
      });

      if (existing) {
        await existing.update({ isActive: true, assignedAt: new Date() });
      } else {
        await StudentAdvisor.create({
          studentId: userId,
          advisorId,
          isActive: true,
          assignedAt: new Date()
        });
      }

      // Backfill pending applications so advisor panel sees them immediately
      await Application.update(
        { advisorId },
        { where: { studentId: userId, status: 'pending' } }
      );
    }
  }

  // Return updated user with advisor info (for profile UI)
  const refreshed = await User.findByPk(userId, {
    attributes: { exclude: ['password', 'refreshToken'] },
    include: [
      {
        model: User,
        as: 'advisors',
        through: { attributes: [], where: { isActive: true } },
        required: false,
        where: { isActive: true }
      }
    ]
  });

  return refreshed;
};

export const approveUser = async (userId, approvedBy) => {
  return await updateUser(
    userId,
    { isApproved: true, approvedAt: new Date(), approvedBy },
    true
  );
};

export const getUsersByRole = async (role, requesterRole = 'admin') => {
  // Students can only list active & approved advisors/companies with limited fields
  const where = { role, isActive: true };

  // For student lookups, restrict to approved advisors/companies
  if (requesterRole === 'student' && (role === 'advisor' || role === 'company')) {
    where.isApproved = true;
  }

  const attributes =
    requesterRole === 'student'
      ? ['id', 'name', 'companyName', 'title']
      : ['id', 'name', 'email', 'studentId', 'department', 'companyName', 'title'];

  return await User.findAll({
    where,
    attributes,
    order: [['name', 'ASC']]
  });
};

