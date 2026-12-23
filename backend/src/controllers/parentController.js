const Parent = require('../models/Parent');
const bcrypt = require('bcryptjs'); // 👈 Waa in la soo dhiibaa bcrypt

exports.getAllParents = async (req, res) => {
    try {
        const parents = await Parent.findAll();
        res.json(parents);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createParent = async (req, res) => {
    try {
        let parentData = { ...req.body };
        
        // Haddii uusan password lahayn, ka dhig '123456' oo hash-garee
        const rawPassword = parentData.password || parentData.phone || '123456';
        const salt = await bcrypt.genSalt(10);
        parentData.password = await bcrypt.hash(rawPassword, salt);

        const parent = await Parent.create(parentData);
        res.status(201).json(parent);
    } catch (error) {
        res.status(400).json({ message: error.message });
    }
};

exports.deleteParent = async (req, res) => {
    try {
        await Parent.destroy({ where: { id: req.params.id } });
        res.json({ message: "Waalidka waa la tirtiray" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.updateParent = async (req, res) => {
    try {
        const { id } = req.params;
        let updateData = { ...req.body };

        if (updateData.password && updateData.password.trim() !== '') {
            const salt = await bcrypt.genSalt(10);
            updateData.password = await bcrypt.hash(updateData.password, salt);
        } else {
            delete updateData.password;
        }

        const [updatedRows] = await Parent.update(updateData, {
            where: { id: id }
        });

        if (updatedRows === 0) {
            return res.status(404).json({ message: "Waalidka lama helin!" });
        }

        const updatedData = await Parent.findByPk(id);
        res.json(updatedData);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};