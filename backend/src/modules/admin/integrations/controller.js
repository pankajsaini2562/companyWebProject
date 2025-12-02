import integrationService from './service.js';

export const getAll = async (req, res) => {
  try {
    const integrations = await integrationService.getAll();
    res.json(integrations);
  } catch (error) {
    console.error('Get integrations error:', error);
    res.status(500).json({ message: 'Failed to fetch integrations' });
  }
};

export const getById = async (req, res) => {
  try {
    const integration = await integrationService.getById(req.params.id);
    
    if (!integration) {
      return res.status(404).json({ message: 'Integration not found' });
    }
    
    res.json(integration);
  } catch (error) {
    console.error('Get integration error:', error);
    res.status(500).json({ message: 'Failed to fetch integration' });
  }
};

export const update = async (req, res) => {
  try {
    const integration = await integrationService.update(req.params.id, req.body);
    res.json({ message: 'Integration updated successfully', integration });
  } catch (error) {
    console.error('Update integration error:', error);
    res.status(500).json({ message: 'Failed to update integration' });
  }
};

export const testConnection = async (req, res) => {
  try {
    const result = await integrationService.testConnection(req.params.id);
    res.json(result);
  } catch (error) {
    console.error('Test connection error:', error);
    res.status(500).json({ 
      success: false,
      message: error.message || 'Connection test failed' 
    });
  }
};

export const toggle = async (req, res) => {
  try {
    const { isEnabled } = req.body;
    const integration = await integrationService.toggle(req.params.id, isEnabled);
    res.json({ message: 'Integration toggled successfully', integration });
  } catch (error) {
    console.error('Toggle integration error:', error);
    res.status(500).json({ message: 'Failed to toggle integration' });
  }
};
