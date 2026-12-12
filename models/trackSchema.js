const mongoose = require('mongoose');

function formatTodayTrackDate() {
  const now = new Date();
  return `${now.getDate()}/${now.getMonth() + 1}/${now.getFullYear()}`;
}

const trackSchema = mongoose.Schema(
  {
    UserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: [true, 'UserId is Required'],
    },
    foodId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'foods',
      required: [true, 'foodId is Reqired'],
    },
    date: {
      type: String,
      required: [true, 'Date is Required'],
      default: formatTodayTrackDate,
    },
    quantity: {
      type: Number,
      required: [true, 'Quantity is Mandatory'],
      min: [0.01, 'Quantity must be greater than 0'],
    },
  },
  { timestamps: true }
);

const trackModel = mongoose.model('tracks', trackSchema);

module.exports = trackModel;