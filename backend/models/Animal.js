const mongoose = require('mongoose');

const animalSchema = new mongoose.Schema(
  {
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    category: {
      type: String,
      required: true,
      trim: true
    },
    breed: {
      type: String,
      required: true,
      trim: true
    },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other'],
      default: 'Male'
    },
    age: {
      type: Number,
      default: 0
    },
    dateOfBirth: {
      type: Date,
      default: null
    },
    weight: {
      type: Number,
      default: 0
    },
    height: {
      type: Number,
      default: 0
    },
    color: {
      type: String,
      default: ''
    },
    bodyCondition: {
      type: String,
      default: ''
    },
    identificationTag: {
      type: String,
      default: ''
    },
    healthStatus: {
      type: String,
      default: 'Healthy'
    },
    vaccinationStatus: {
      type: String,
      default: 'Not Available'
    },
    lastVaccinationDate: {
      type: Date,
      default: null
    },
    medicalHistory: {
      type: String,
      default: ''
    },
    veterinaryCertificate: {
      type: String,
      default: ''
    },
    milkProducing: {
      type: Boolean,
      default: false
    },
    dailyMilkProduction: {
      type: Number,
      default: 0
    },
    morningMilk: {
      type: Number,
      default: 0
    },
    eveningMilk: {
      type: Number,
      default: 0
    },
    lactationNumber: {
      type: Number,
      default: 0
    },
    lastCalvingDate: {
      type: Date,
      default: null
    },
    numberOfCalves: {
      type: Number,
      default: 0
    },
    price: {
      type: Number,
      required: true
    },
    negotiable: {
      type: Boolean,
      default: false
    },
    location: {
      state: { type: String, default: '' },
      district: { type: String, default: '' },
      taluka: { type: String, default: '' },
      villageCity: { type: String, default: '' },
      pincode: { type: String, default: '' },
      coordinates: {
        lat: { type: Number, default: 0 },
        lng: { type: Number, default: 0 }
      }
    },
    ownerName: {
      type: String,
      default: ''
    },
    mobileNumber: {
      type: String,
      default: ''
    },
    whatsappNumber: {
      type: String,
      default: ''
    },
    images: [{ type: String }],
    video: {
      type: String,
      default: ''
    },
    title: {
      type: String,
      trim: true,
      default: ''
    },
    description: {
      type: String,
      default: '',
      trim: true
    },
    dewormed: {
      type: Boolean,
      default: false
    },
    pregnant: {
      type: Boolean,
      default: false
    },
    pregnancyMonths: {
      type: Number,
      default: 0
    },
    calfAtFoot: {
      type: String,
      enum: ['None', 'Male Calf', 'Female Calf', 'Twin Calves'],
      default: 'None'
    },
    purpose: {
      type: String,
      default: ''
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'sold', 'rejected', 'pending', 'archived'],
      default: 'active'
    },
    views: {
      type: Number,
      default: 0
    },
    approved: {
      type: Boolean,
      default: true
    }
  },
  { timestamps: true }
);

// Performance Indexes for Marketplace Queries
animalSchema.index({ status: 1, category: 1, createdAt: -1 });
animalSchema.index({ status: 1, price: 1 });
animalSchema.index({ seller: 1, createdAt: -1 });
animalSchema.index({ 'location.state': 1, status: 1 });
animalSchema.index({ name: 'text', breed: 'text', description: 'text' });

module.exports = mongoose.models.Animal || mongoose.model('Animal', animalSchema);
