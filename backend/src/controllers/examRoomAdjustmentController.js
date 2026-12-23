const { ExamRoomAdjustment, ExamRoom, Student } = require('../models');

// 1. Assign Student to Room - Qoondeyn Kursi iyo Qol
exports.createAdjustment = async (req, res) => {
  try {
    let { examId, roomId, studentId, seatNumber, remarks } = req.body;

    if (!examId || !roomId || !studentId) {
      return res.status(400).json({ message: 'Fadlan soo geli examId, roomId, iyo studentId' });
    }

    const room = await ExamRoom.findByPk(roomId);
    if (!room) {
      return res.status(404).json({ message: 'Qolka la doortay ma jiro' });
    }

    // Nadiifi ID-ga haddii uu wato magac
    let cleanStudentId = studentId;
    if (typeof studentId === 'string' && studentId.includes('(')) {
      const match = studentId.match(/\(([^)]+)\)/);
      if (match) {
        cleanStudentId = match[1];
      }
    }

    const student = await Student.findOne({ where: { studentId: cleanStudentId } });
    if (!student) {
      return res.status(404).json({ message: 'Ardayga la doortay ma jiro' });
    }

    const existingAdjustment = await ExamRoomAdjustment.findOne({
      where: { examId, studentId: cleanStudentId }
    });

    if (existingAdjustment) {
      return res.status(400).json({ message: 'Ardaygan mar hore ayaa loo qoondeeyay qol imtixaan!' });
    }

    const newAdjustment = await ExamRoomAdjustment.create({
      examId,
      roomId,
      studentId: cleanStudentId,
      seatNumber: seatNumber || null,
      remarks: remarks || null
    });

    const fullAdjustment = await ExamRoomAdjustment.findByPk(newAdjustment.id, {
      include: [
        { model: ExamRoom, as: 'room', attributes: ['id', 'roomName', 'capacity', 'buildingBlock'] },
        { model: Student, as: 'student', attributes: ['studentId', 'firstName', 'lastName', 'email', 'phone'] }
      ]
    });

    return res.status(201).json({ 
      message: 'Ardayda waa loo qoondeeyay qolka si guul ah', 
      data: fullAdjustment 
    });
  } catch (error) {
    console.error('Create Adjustment Error:', error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 2. Read All Adjustments
exports.getAllAdjustments = async (req, res) => {
  try {
    const adjustments = await ExamRoomAdjustment.findAll({
      include: [
        {
          model: ExamRoom,
          as: 'room',
          attributes: ['id', 'roomName', 'capacity', 'buildingBlock', 'status']
        },
        {
          model: Student,
          as: 'student',
          attributes: ['studentId', 'firstName', 'lastName', 'email', 'phone']
        }
      ],
      order: [['createdAt', 'DESC']]
    });
    return res.status(200).json(adjustments);
  } catch (error) {
    console.error('Get Adjustments Error:', error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 3. Update Adjustment - Wax ka beddelka kursiga ama qolka
exports.updateAdjustment = async (req, res) => {
  try {
    const adjustment = await ExamRoomAdjustment.findByPk(req.params.id);
    if (!adjustment) {
      return res.status(404).json({ message: 'Xogtan ma jirto' });
    }

    let { examId, roomId, studentId, seatNumber, remarks } = req.body;

    // 🟢 Halkan ayaan ku darnay in ID-ga la nadiifiyo inta aanaan update samayn
    let cleanStudentId = studentId;
    if (studentId && typeof studentId === 'string' && studentId.includes('(')) {
      const match = studentId.match(/\(([^)]+)\)/);
      if (match) {
        cleanStudentId = match[1];
      }
    }

    // Haddii arday cusub la dooray, hubi inuu jiro
    if (cleanStudentId) {
      const student = await Student.findOne({ where: { studentId: cleanStudentId } });
      if (!student) {
        return res.status(404).json({ message: 'Ardayga la doortay ma jiro' });
      }
    }

    await adjustment.update({
      examId: examId !== undefined ? examId : adjustment.examId,
      roomId: roomId !== undefined ? roomId : adjustment.roomId,
      studentId: cleanStudentId !== undefined ? cleanStudentId : adjustment.studentId,
      seatNumber: seatNumber !== undefined ? seatNumber : adjustment.seatNumber,
      remarks: remarks !== undefined ? remarks : adjustment.remarks
    });

    const updatedAdjustment = await ExamRoomAdjustment.findByPk(adjustment.id, {
      include: [
        { model: ExamRoom, as: 'room', attributes: ['id', 'roomName', 'capacity', 'buildingBlock'] },
        { model: Student, as: 'student', attributes: ['studentId', 'firstName', 'lastName', 'email', 'phone'] }
      ]
    });

    return res.status(200).json({ message: 'Xogta waa la cusbooneysiiyay', data: updatedAdjustment });
  } catch (error) {
    console.error('Update Adjustment Error:', error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};

// 4. Delete Adjustment
exports.deleteAdjustment = async (req, res) => {
  try {
    const adjustment = await ExamRoomAdjustment.findByPk(req.params.id);
    if (!adjustment) {
      return res.status(404).json({ message: 'Xogtan ma jirto' });
    }

    await adjustment.destroy();
    return res.status(200).json({ message: 'Xogta waa la tiray si guul ah' });
  } catch (error) {
    console.error('Delete Adjustment Error:', error);
    return res.status(500).json({ message: 'Server Error', error: error.message });
  }
};