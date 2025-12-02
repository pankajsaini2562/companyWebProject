import activityLogService from './service.js';

export const getAll = async (req, res) => {
  try {
    const result = await activityLogService.getAll(req.query);
    res.json(result);
  } catch (error) {
    console.error('Get activity logs error:', error);
    res.status(500).json({ message: 'Failed to fetch activity logs' });
  }
};

export const getById = async (req, res) => {
  try {
    const log = await activityLogService.getById(req.params.id);
    
    if (!log) {
      return res.status(404).json({ message: 'Activity log not found' });
    }
    
    res.json(log);
  } catch (error) {
    console.error('Get activity log error:', error);
    res.status(500).json({ message: 'Failed to fetch activity log' });
  }
};

export const exportCSV = async (req, res) => {
  try {
    const { logs } = await activityLogService.getAll({ ...req.query, limit: 10000 });
    
    // Simple CSV generation
    const headers = ['User Name', 'User ID', 'Action', 'Module', 'Description', 'IP Address', 'Created At'];
    const rows = logs.map(log => [
      log.userName,
      log.userId,
      log.action,
      log.module,
      log.description,
      log.ipAddress || 'N/A',
      new Date(log.createdAt).toLocaleString()
    ]);
    
    const csv = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=activity_logs.csv');
    res.send(csv);
  } catch (error) {
    console.error('Export activity logs error:', error);
    res.status(500).json({ message: 'Failed to export activity logs' });
  }
};

