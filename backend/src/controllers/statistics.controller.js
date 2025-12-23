import * as statisticsService from '../services/statistics.service.js';

export const getStatistics = async (req, res, next) => {
  try {
    let statistics;

    switch (req.userRole) {
      case 'admin':
        statistics = await statisticsService.getAdminStatistics();
        break;
      case 'student':
        statistics = await statisticsService.getStudentStatistics(req.userId);
        break;
      case 'company':
        statistics = await statisticsService.getCompanyStatistics(req.userId);
        break;
      case 'advisor':
        statistics = await statisticsService.getAdvisorStatistics(req.userId);
        break;
      default:
        return res.status(403).json({
          success: false,
          message: 'Access denied'
        });
    }

    res.json({
      success: true,
      data: statistics
    });
  } catch (error) {
    next(error);
  }
};

export const getApplicationTrend = async (req, res, next) => {
  try {
    const months = parseInt(req.query.months) || 6;
    const trend = await statisticsService.getApplicationTrend(months);

    res.json({
      success: true,
      data: trend
    });
  } catch (error) {
    next(error);
  }
};

export const getDepartmentStats = async (req, res, next) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const data = await statisticsService.getDepartmentApplicationCounts(limit);

    res.json({
      success: true,
      data
    });
  } catch (error) {
    next(error);
  }
};

