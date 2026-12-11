const mongoose = require('mongoose')
const trackModel = require('../models/trackSchema')

const AddFoodTrack = async (req, res) => {
    const userData = req.body || {};
    try {
        if (req.user && req.user.role !== 'admin' && String(userData.UserId) !== String(req.user.id)) {
            return res.status(403).send({ message: 'Forbidden: cannot log tracks for another user' });
        }

        const data = await trackModel.create(userData);
        return res.status(201).send({ message: 'Food Item Added To Your Track', track: data });
    } catch (err) {
        console.log(err);
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res.status(400).send({ message: err.message });
        }
        return res.status(500).send({ message: 'Server Failed to Load' });
    }
}

const TrackById = async (req, res) => {
    const userId = req.params.id;
    try {
        if (!mongoose.Types.ObjectId.isValid(userId)) {
            return res.status(400).send({ message: 'Invalid user ID' });
        }
        if (req.user && req.user.role !== 'admin' && String(req.user.id) !== String(userId)) {
            return res.status(403).send({ message: 'Forbidden: cannot access another user tracks' });
        }

        const data = await trackModel.find({ UserId: userId });
        return res.status(200).send(data);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Server Failed To Load' });
    }
}

const TrackByDate = async (req, res) => {
    const id = req.params.id;
    const rawDate = req.params.date;

    try {
        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).send({ message: 'Invalid user ID' });
        }
        if (req.user && req.user.role !== 'admin' && String(req.user.id) !== String(id)) {
            return res.status(403).send({ message: 'Forbidden: cannot access another user tracks' });
        }

        let stringDate;
        if (/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
            const [year, month, day] = rawDate.split('-').map(Number);
            stringDate = `${day}/${month}/${year}`;
        } else {
            const userDate = new Date(rawDate);
            if (Number.isNaN(userDate.getTime())) {
                return res.status(400).send({ message: 'Invalid date format' });
            }
            stringDate = `${userDate.getDate()}/${userDate.getMonth() + 1}/${userDate.getFullYear()}`;
        }

        const data = await trackModel
            .find({ UserId: id, date: stringDate })
            .populate('UserId')
            .populate('foodId');
        return res.status(200).send(data);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Server Failed To Load' });
    }
}

module.exports = { AddFoodTrack, TrackById, TrackByDate }

