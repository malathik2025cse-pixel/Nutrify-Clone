const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../models/userSchema');
const { getJwtSecret } = require('../middlewares/Authmiddleware');

function serializeUser(doc) {
  return {
    id: doc._id,
    name: doc.name,
    email: doc.email,
    Age: doc.Age,
    height: doc.height,
    weight: doc.weight,
    role: doc.role,
  };
}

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
    const assignedRole = role === 'admin' ? 'admin' : 'user';

    await userModel.create({
      name: typeof name === 'string' ? name.trim() : name,
      Age,
      email: normalizedEmail,
      password: hashedPassword,
      height,
      weight,
      role: assignedRole,
    });

    return res.status(201).send({ message: 'User created successfully' });
  } catch (err) {
    if (err.name === 'ValidationError') {
      const messages = Object.values(err.errors)
        .map((e) => e.message)
        .join(', ');
      return res.status(400).send({ message: messages });
    }
    if (err.code === 11000) {
      return res.status(409).send({ message: 'Email already registered' });
    }
    console.log(err);
    return res.status(500).send({ message: 'Server failed to register user' });
  }
};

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

    const secret = getJwtSecret();
    if (!secret) {
      return res.status(500).send({ message: 'Server JWT configuration is missing' });
    }

    const token = jwt.sign(
      { id: data._id, role: data.role, email: data.email },
      secret,
      { expiresIn: '7d' }
    );

    return res.status(200).send({
      message: 'Login successfull',
      token,
      user: serializeUser(data),
    });
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: 'Server failed to login' });
  }
};

const GetProfile = async (req, res) => {
  try {
    const user = await userModel.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).send({ message: 'User not found' });
    }
    return res.status(200).send(serializeUser(user));
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: 'Server failed to load profile' });
  }
};

const GetAllUsers = async (req, res) => {
  try {
    const users = await userModel.find().select('-password');
    return res.status(200).send(users);
  } catch (err) {
    console.log(err);
    return res.status(500).send({ message: 'Server failed to load users' });
  }
};

module.exports = { Login, Register, GetProfile, GetAllUsers };