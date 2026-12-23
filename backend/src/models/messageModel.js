const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Message = sequelize.define('Message', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  senderId: {
    type: DataTypes.INTEGER,
    allowNull: false
  },
  receiverType: {
    type: DataTypes.STRING(50),
    allowNull: false
  },
  receiverId: {
    type: DataTypes.STRING,
    allowNull: true
  },
  subject: {
    type: DataTypes.STRING(255),
    allowNull: false
  },
  message: {
    type: DataTypes.TEXT,
    allowNull: false
  },
  category: {
    type: DataTypes.STRING(100),
    defaultValue: 'General'
  }
}, {
  tableName: 'messages',
  timestamps: true
});

// Ku darida hababka (methods) uu Controller-ku ka soo yeerayo si aysan u dhicin cilad 'is not a function'
Message.createMessage = async function(sender_id, receiver_type, receiver_id, subject, message, category) {
  return await this.create({
    senderId: sender_id,
    receiverType: receiver_type,
    receiverId: receiver_id || null,
    subject,
    message,
    category
  });
};

Message.getAllMessages = async function() {
  return await this.findAll({ order: [['createdAt', 'DESC']] });
};

Message.getMessagesByCategory = async function(categoryName) {
  return await this.findAll({
    where: { category: categoryName },
    order: [['createdAt', 'DESC']]
  });
};

Message.updateMessage = async function(id, subject, message, category, receiver_type) {
  const record = await this.findByPk(id);
  if (!record) return null;
  
  return await record.update({
    subject,
    message,
    category,
    receiverType: receiver_type
  });
};

Message.deleteMessage = async function(id) {
  const record = await this.findByPk(id);
  if (!record) return null;
  
  await record.destroy();
  return record;
};

module.exports = Message;