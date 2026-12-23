const MessageModel = require('../models/messageModel');

const MessageController = {
  // Dirista fariin cusub
  sendMessage: async (req, res) => {
    try {
      const { sender_id, receiver_type, receiver_id, subject, message, category } = req.body;
      const newMessage = await MessageModel.createMessage(sender_id, receiver_type, receiver_id, subject, message, category);
      res.status(201).json({ success: true, message: 'Fariinta si guul leh ayaa loo diray', data: newMessage });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: 'Cilad ayaa ka dhacday dirista fariinta' });
    }
  },

  // Soo akhriska dhammaan fariimaha (Inbox)
  getInbox: async (req, res) => {
    try {
      const messages = await MessageModel.getAllMessages();
      res.status(200).json({ success: true, data: messages });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: 'Cilad ayaa ka dhacday soo akhriska fariimaha' });
    }
  },

  // Warbixinta biilasha
  getFeesReports: async (req, res) => {
    try {
      const reports = await MessageModel.getMessagesByCategory('Fees Report');
      res.status(200).json({ success: true, data: reports });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: 'Cilad ayaa dhacday' });
    }
  },

  // Warbixinta ardayda
  getStudentReports: async (req, res) => {
    try {
      const reports = await MessageModel.getMessagesByCategory('Student Report');
      res.status(200).json({ success: true, data: reports });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: 'Cilad ayaa dhacday' });
    }
  },

  // **CUSUB: Wax ka beddelidda fariinta (Update)**
  updateMessage: async (req, res) => {
    try {
      const { id } = req.params;
      const { subject, message, category, receiver_type } = req.body;
      
      const updated = await MessageModel.updateMessage(id, subject, message, category, receiver_type);
      if (!updated) {
        return res.status(404).json({ success: false, error: 'Fariinta la rabay in la beddelo lama helin' });
      }

      res.status(200).json({ success: true, message: 'Fariinta si guul leh ayaa loo beddelay', data: updated });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: 'Cilad ayaa ka dhacday update-ka fariinta' });
    }
  },

  // **CUSUB: Tirtiridda fariinta (Delete)**
  deleteMessage: async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await MessageModel.deleteMessage(id);
      
      if (!deleted) {
        return res.status(404).json({ success: false, error: 'Fariinta la tirtirayay lama helin' });
      }

      res.status(200).json({ success: true, message: 'Fariinta si guul leh ayaa loo tirtiray' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ success: false, error: 'Cilad ayaa ka dhacday tirtiridda fariinta' });
    }
  }
};

module.exports = MessageController;