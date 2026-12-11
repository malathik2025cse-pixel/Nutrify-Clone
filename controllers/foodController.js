const foodModel = require('../models/foodSchema')

const Foods = async (req, res) => {
    try {
        const data = await foodModel.find();
        return res.status(200).send(data);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Server Failed to Load' });
    }
}

const Search = async (req, res) => {
    const userFood = (req.params.name || '').trim();
    const escaped = userFood.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
        const data = await foodModel.find({ name: { $regex: escaped, $options: 'i' } });
        return res.status(200).send(data);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Server Failed to Load' });
    }
}

const AddNewFood = async (req, res) => {
    const newdata = req.body;
    try {
        const data = await foodModel.create(newdata);
        return res.status(201).send({ message: 'New Food added Successfully', food: data });
    } catch (err) {
        console.log(err);
        if (err.name === 'ValidationError' || err.name === 'CastError') {
            return res.status(400).send({ message: err.message });
        }
        return res.status(500).send({ message: 'Server Couldnot load' });
    }
}

module.exports = { Foods, Search, AddNewFood }