import backupService from './service.js';

export const getAll = async (req, res) => {
  try {
    const backups = await backupService.getAll();
    res.json(backups);
  } catch (error) {
    console.error('Get backups error:', error);
    res.status(500).json({ message: 'Failed to fetch backups' });
  }
};

export const create = async (req, res) => {
  try {
    const backup = await backupService.create(req.user.id);
    res.status(201).json({ message: 'Backup created successfully', backup });
  } catch (error) {
    console.error('Create backup error:', error);
    res.status(500).json({ message: 'Failed to create backup' });
  }
};

export const restore = async (req, res) => {
  try {
    const result = await backupService.restore(req.params.id);
    res.json({ message: 'Database restored successfully', result });
  } catch (error) {
    console.error('Restore backup error:', error);
    res.status(500).json({ message: error.message || 'Failed to restore backup' });
  }
};

export const download = async (req, res) => {
  try {
    const filePath = await backupService.download(req.params.id);
    res.download(filePath);
  } catch (error) {
    console.error('Download backup error:', error);
    res.status(500).json({ message: error.message || 'Failed to download backup' });
  }
};

export const deleteBackup = async (req, res) => {
  try {
    await backupService.delete(req.params.id);
    res.json({ message: 'Backup deleted successfully' });
  } catch (error) {
    console.error('Delete backup error:', error);
    res.status(500).json({ message: 'Failed to delete backup' });
  }
};
