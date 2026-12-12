
const express = require('express');
const router = express.Router();

const { Foods, Search, AddNewFood } = require('../controllers/foodController');

const { middleware, adminMiddleware } = require('../middlewares/Authmiddleware');

router.get("/", middleware, Foods);

router.get("/:name", middleware, Search);

router.post("/addNewDish", middleware, adminMiddleware, AddNewFood);

module.exports = router;
