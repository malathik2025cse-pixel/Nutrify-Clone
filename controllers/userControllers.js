const bcrypt = require('bcrypt')
const jwt = require('jsonwebtoken')
const userModel = require('../models/userSchema')

const Register = async (req, res) => {
    try {
        const { name, Age, email, password, height, weight, role } = req.body || {};

        if (!password || typeof password !== 'string' || password.length < 8) {
            return res.status(400).send({ message: 'Password must be at least 8 characters long' });
        }

        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
        if (!normalizedEmail) {
            return res.status(400).send({ message: 'Email is required' });
        }

        const existingUser = await userModel.findOne({ email: normalizedEmail });
        if (existingUser) {
            return res.status(409).send({ message: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);
        await userModel.create({
            name: typeof name === 'string' ? name.trim() : name,
            Age,
            email: normalizedEmail,
            password: hashedPassword,
            height,
            weight,
            role: role || 'user',
        });

        return res.status(201).send({ message: 'User created successfully' });
    } catch (err) {
        if (err.name === 'ValidationError') {
            const messages = Object.values(err.errors).map((e) => e.message).join(', ');
            return res.status(400).send({ message: messages });
        }
        if (err.code === 11000) {
            return res.status(409).send({ message: 'Email already registered' });
        }
        console.log(err);
        return res.status(500).send({ message: 'Server failed to register user' });
    }
}

const Login = async (req, res) => {
    try {
        const { email, password } = req.body || {};
        const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';

        if (!normalizedEmail || !password) {
            return res.status(400).send({ message: 'Email and password are required' });
        }

        const data = await userModel.findOne({ email: normalizedEmail });
        if (!data) {
            return res.status(401).send({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, data.password);
        if (!isMatch) {
            return res.status(401).send({ message: 'Incorrect Password' });
        }

        const token = jwt.sign(
            { id: data._id, role: data.role, email: data.email },
            process.env.secret_Key,
            { expiresIn: '7d' }
        );

        return res.status(200).send({
            message: 'Login successfull',
            token,
        });
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: 'Server failed to login' });
    }
}

module.exports = { Login, Register }