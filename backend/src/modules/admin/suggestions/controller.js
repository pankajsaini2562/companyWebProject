import suggestionService from './service.js';

export const getAll = async (req, res) => {
  try {
    const result = await suggestionService.getAll(req.query);
    res.json(result);
  } catch (error) {
    console.error('Get suggestions error:', error);
    res.status(500).json({ message: 'Failed to fetch suggestions' });
  }
};

export const getById = async (req, res) => {
  try {
    const suggestion = await suggestionService.getById(req.params.id);
    
    if (!suggestion) {
      return res.status(404).json({ message: 'Suggestion not found' });
    }
    
    res.json(suggestion);
  } catch (error) {
    console.error('Get suggestion error:', error);
    res.status(500).json({ message: 'Failed to fetch suggestion' });
  }
};

export const create = async (req, res) => {
  try {
    const suggestion = await suggestionService.create(req.body);
    res.status(201).json({ message: 'Suggestion created successfully', suggestion });
  } catch (error) {
    console.error('Create suggestion error:', error);
    res.status(500).json({ message: 'Failed to create suggestion' });
  }
};

export const update = async (req, res) => {
  try {
    const suggestion = await suggestionService.update(req.params.id, req.body);
    res.json({ message: 'Suggestion updated successfully', suggestion });
  } catch (error) {
    console.error('Update suggestion error:', error);
    res.status(500).json({ message: 'Failed to update suggestion' });
  }
};

export const updateStatus = async (req, res) => {
  try {
    const { status, adminComments } = req.body;
    const suggestion = await suggestionService.updateStatus(
      req.params.id,
      status,
      req.user.id,
      adminComments
    );
    res.json({ message: 'Suggestion status updated successfully', suggestion });
  } catch (error) {
    console.error('Update suggestion status error:', error);
    res.status(500).json({ message: 'Failed to update suggestion status' });
  }
};

export const deleteSuggestion = async (req, res) => {
  try {
    await suggestionService.delete(req.params.id);
    res.json({ message: 'Suggestion deleted successfully' });
  } catch (error) {
    console.error('Delete suggestion error:', error);
    res.status(500).json({ message: 'Failed to delete suggestion' });
  }
};
