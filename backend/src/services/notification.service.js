import { Notification, User } from '../models/index.js';
import { Op } from 'sequelize';

export const getUserNotifications = async (userId, filters = {}) => {
  const where = { userId, isActive: true };

  if (filters.isRead !== undefined) {
    where.isRead = filters.isRead === 'true';
  }

  if (filters.type) {
    where.type = filters.type;
  }

  const notifications = await Notification.findAll({
    where,
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
    ],
    order: [['createdAt', 'DESC']],
    limit: filters.limit ? parseInt(filters.limit) : 50
  });

  return notifications;
};

export const getNotificationById = async (notificationId, userId) => {
  const notification = await Notification.findOne({
    where: { id: notificationId, userId },
    include: [
      { model: User, as: 'user', attributes: ['id', 'name', 'email'] }
    ]
  });

  if (!notification) {
    throw new Error('Notification not found');
  }

  return notification;
};

export const markAsRead = async (notificationId, userId) => {
  const notification = await Notification.findOne({
    where: { id: notificationId, userId }
  });

  if (!notification) {
    throw new Error('Notification not found');
  }

  await notification.update({
    isRead: true,
    readAt: new Date()
  });

  return notification;
};

export const markAllAsRead = async (userId) => {
  await Notification.update(
    { isRead: true, readAt: new Date() },
    { where: { userId, isRead: false } }
  );
};

export const deleteNotification = async (notificationId, userId) => {
  const notification = await Notification.findOne({
    where: { id: notificationId, userId }
  });

  if (!notification) {
    throw new Error('Notification not found');
  }

  await notification.update({ isActive: false });

  return notification;
};

export const getUnreadCount = async (userId) => {
  const count = await Notification.count({
    where: {
      userId,
      isRead: false,
      isActive: true
    }
  });

  return count;
};

export const createNotification = async (notificationData) => {
  return await Notification.create(notificationData);
};

