const express = require('express')
const router = express.Router()

const {AddFoodTrack,TrackById,TrackByDate} = require('../controllers/trackController')

const {middleware} = require('../middlewares/Authmiddleware')

router.post("/addfoodTrack",middleware,AddFoodTrack)
router.get("/mytrack/:id",middleware,TrackById)
router.get("/mytrack/:id/:date",middleware,TrackByDate)

module.exports = router;
