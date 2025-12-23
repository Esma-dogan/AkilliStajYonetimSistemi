import * as applicationService from '../services/application.service.js';

export const createApplication = async (req, res, next) => {
  try {
    // Log received data for debugging
    console.log('Creating application for user:', req.userId);
    console.log('Application data:', req.body);

    const application = await applicationService.createApplication(
      req.userId,
      req.body
    );

    res.status(201).json({
      success: true,
      message: 'Application created successfully',
      data: application
    });
  } catch (error) {
    // Better error handling
    if (error.name === 'SequelizeValidationError') {
      return res.status(400).json({
        success: false,
        message: 'Validation error',
        errors: error.errors.map(e => e.message)
      });
    }
    
    if (error.name === 'SequelizeDatabaseError') {
      console.error('Database error:', error);
      return res.status(400).json({
        success: false,
        message: 'Database error: ' + error.message
      });
    }
    
    next(error);
  }
};

export const getApplications = async (req, res, next) => {
  try {
    const filters = {
      status: req.query.status || 'all',
      startDate: req.query.startDate,
      endDate: req.query.endDate
    };

    const applications = await applicationService.getApplications(
      req.userId,
      req.userRole,
      filters
    );

    res.json({
      success: true,
      data: applications
    });
  } catch (error) {
    next(error);
  }
};

export const getApplicationById = async (req, res, next) => {
  try {
    const application = await applicationService.getApplicationById(
      req.params.id,
      req.userId,
      req.userRole
    );

    res.json({
      success: true,
      data: application
    });
  } catch (error) {
    if (error.message === 'Application not found' || error.message === 'Access denied') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

export const updateApplicationStatus = async (req, res, next) => {
  try {
    const application = await applicationService.updateApplicationStatus(
      req.params.id,
      req.userId,
      req.userRole,
      req.body
    );

    res.json({
      success: true,
      message: 'Application status updated successfully',
      data: application
    });
  } catch (error) {
    if (error.message === 'Application not found') {
      return res.status(404).json({
        success: false,
        message: error.message
      });
    }
    next(error);
  }
};

