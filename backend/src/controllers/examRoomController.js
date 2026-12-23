const ExamRoom = require('../models/ExamRoom');

// 1. Create - Abuurid Qol Cusub
exports.createRoom = async (req, res) => {
  try {
    const { roomName, capacity, buildingBlock, status } = req.body;

    if (!roomName || !capacity) {
      return res.status(400).json({ message: 'Fadlan soo geli roomName iyo capacity' });
    }

    const newRoom = await ExamRoom.create({
      roomName,
      capacity,
      buildingBlock: buildingBlock || null,
      status: status || 'Available'
    });

    return res.status(201).json({ message: 'Qolka waa la abuuray si guul ah', data: newRoom });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 2. Read All - Soo kaxayn dhammaan Qolalka
exports.getAllRooms = async (req, res) => {
  try {
    const rooms = await ExamRoom.findAll({ order: [['createdAt', 'DESC']] });
    return res.status(200).json(rooms);
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 3. Read Single - Soo kaxayn hal Qol
exports.getRoomById = async (req, res) => {
  try {
    const room = await ExamRoom.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Qolkan ma jiro' });
    }
    return res.status(200).json(room);
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 4. Update - Wax ka baddalida Qolka
exports.updateRoom = async (req, res) => {
  try {
    const room = await ExamRoom.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Qolkan la cusbooneysiinayo ma jiro' });
    }

    const { roomName, capacity, buildingBlock, status } = req.body;

    await room.update({
      roomName: roomName || room.roomName,
      capacity: capacity !== undefined ? capacity : room.capacity,
      buildingBlock: buildingBlock !== undefined ? buildingBlock : room.buildingBlock,
      status: status || room.status
    });

    return res.status(200).json({ message: 'Qolka waa la cusbooneysiiyay', data: room });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 5. Delete - Tirida Qolka
exports.deleteRoom = async (req, res) => {
  try {
    const room = await ExamRoom.findByPk(req.params.id);
    if (!room) {
      return res.status(404).json({ message: 'Qolkan la tirayo ma jiro' });
    }

    await room.destroy();
    return res.status(200).json({ message: 'Qolka waa la tiray si guul ah' });
  } catch (error) {
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};