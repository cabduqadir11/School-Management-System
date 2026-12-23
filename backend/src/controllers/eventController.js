const { Event } = require('../models'); // Hubi inuu sidaan u soo jiidanayo model-ka

// Soo hel dhammaan dhacdooyinka
exports.getAllEvents = async (req, res) => {
  try {
    const events = await Event.findAll();
    res.status(200).json({ success: true, data: events });
  } catch (err) {
    console.error('Error fetching events:', err);
    res.status(500).json({ success: false, message: 'Database error: ' + err.message });
  }
};

// Ku dar dhacdo cusub
exports.addEvent = async (req, res) => {
  try {
    const { title, description, event_date, location, organizer } = req.body;
    
    if (!title || !event_date) {
      return res.status(400).json({ success: false, message: 'Cinwaanka iyo Taariikhda waa qasab.' });
    }

    const newEvent = await Event.create({ title, description, event_date, location, organizer });
    
    res.status(201).json({ 
      success: true, 
      message: 'Dhacdada si guul leh ayaa loo diiwaangeliyey!',
      eventId: newEvent.id 
    });
  } catch (err) {
    console.error('Error adding event:', err);
    res.status(500).json({ success: false, message: 'Database error: ' + err.message });
  }
};

// Wax ka beddel dhacdada
exports.updateEvent = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, event_date, location, organizer } = req.body;

    const [updated] = await Event.update(
      { title, description, event_date, location, organizer },
      { where: { id } }
    );

    if (updated === 0) {
      return res.status(404).json({ success: false, message: 'Dhacdadan lama helin!' });
    }

    res.status(200).json({ success: true, message: 'Dhacdadii si guul leh ayaa loo beddelay!' });
  } catch (err) {
    console.error('Error updating event:', err);
    res.status(500).json({ success: false, message: 'Database error: ' + err.message });
  }
};

// Tirtir dhacdada
exports.deleteEvent = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Event.destroy({ where: { id } });

    if (deleted === 0) {
      return res.status(404).json({ success: false, message: 'Dhacdadan lama helin!' });
    }

    res.status(200).json({ success: true, message: 'Dhacdada si guul leh ayaa loo tirtiray!' });
  } catch (err) {
    console.error('Error deleting event:', err);
    res.status(500).json({ success: false, message: 'Database error: ' + err.message });
  }
};