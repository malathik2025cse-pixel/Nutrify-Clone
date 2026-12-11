const express = require('express')
const router = express.Router()

const {Foods,Search,AddNewFood} = require('../controllers/foodController')

const {middleware,adminMiddleware} = require('../middlewares/Authmiddleware')

router.get("/foods",middleware,Foods)
router.get("/foods/:name",middleware,Search)
router.post("/addNewDish",middleware,adminMiddleware,AddNewFood)

module.exports = router