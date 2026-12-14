require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Animal = require('../models/Animal');
const Message = require('../models/Message');
const Favorite = require('../models/Favorite');
const Report = require('../models/Report');

const seedData = async () => {
  try {
    await connectDB();
    console.log('[Seed] Connected to database. Clearing existing records...');

    await Promise.all([
      User.deleteMany({}),
      Animal.deleteMany({}),
      Message.deleteMany({}),
      Favorite.deleteMany({}),
      Report.deleteMany({})
    ]);

    console.log('[Seed] Cleared collections. Creating users...');

    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@12345', salt);
    const sellerPassword = await bcrypt.hash('Seller@123', salt);
    const buyerPassword = await bcrypt.hash('Buyer@123', salt);

    const users = await User.create([
      {
        fullName: 'Marketplace Administrator',
        email: 'admin@pashubazaar.in',
        mobile: '9876543210',
        password: adminPassword,
        location: 'Karnal, Haryana',
        role: 'admin',
        isVerifiedSeller: true,
        bio: 'Official PashuBazaar Platform Moderation Team.'
      },
      {
        fullName: 'Ramesh Yadav',
        email: 'ramesh.yadav@example.com',
        mobile: '9812345678',
        password: sellerPassword,
        location: 'Rohtak, Haryana',
        role: 'seller',
        isVerifiedSeller: true,
        bio: 'Breeder of pure Murrah buffaloes and Hariana cows with 18 years of farming experience.'
      },
      {
        fullName: 'Gurpreet Singh',
        email: 'gurpreet.singh@example.com',
        mobile: '9876501234',
        password: sellerPassword,
        location: 'Ludhiana, Punjab',
        role: 'seller',
        isVerifiedSeller: true,
        bio: 'Progressive dairy farmer and cattle breeder specializing in high-yield dairy stock.'
      },
      {
        fullName: 'Kailash Patel',
        email: 'kailash.patel@example.com',
        mobile: '9823456789',
        password: sellerPassword,
        location: 'Anand, Gujarat',
        role: 'seller',
        isVerifiedSeller: true,
        bio: 'Indigenous Gir cow conservationist and goat breeder near Amul dairy belt.'
      },
      {
        fullName: 'Suresh Kumar',
        email: 'suresh.kumar@example.com',
        mobile: '9834567890',
        password: buyerPassword,
        location: 'Jaipur, Rajasthan',
        role: 'buyer',
        bio: 'Looking for healthy indigenous dairy cows and breeding goats.'
      },
      {
        fullName: 'Anita Sharma',
        email: 'anita.sharma@example.com',
        mobile: '9845678901',
        password: buyerPassword,
        location: 'Meerut, Uttar Pradesh',
        role: 'buyer',
        bio: 'Farmer looking to expand dairy herd.'
      }
    ]);

    const [admin, sellerRamesh, sellerGurpreet, sellerKailash, buyerSuresh] = users;

    console.log('[Seed] Users seeded successfully. Creating authentic Indian livestock listings...');

    const sampleAnimals = [
      {
        seller: sellerKailash._id,
        name: 'Pure Gir Indigenous Dairy Cow',
        title: 'Pure Gir Indigenous Dairy Cow - 2nd Lactation',
        category: 'Cow',
        breed: 'Gir',
        gender: 'Female',
        age: 4,
        price: 65000,
        negotiable: true,
        weight: 385,
        height: 132,
        milkProducing: true,
        dailyMilkProduction: 18,
        morningMilk: 10,
        eveningMilk: 8,
        lactationNumber: 2,
        pregnant: true,
        pregnancyMonths: 3,
        calfAtFoot: 'Female Calf',
        healthStatus: 'Healthy',
        vaccinationStatus: 'Fully Vaccinated (FMD, HS & BQ)',
        dewormed: true,
        purpose: 'Dairy',
        ownerName: 'Kailash Patel',
        mobileNumber: '9823456789',
        whatsappNumber: '9823456789',
        description: 'Authentic pure Gir cow with prominent curved horns and broad forehead. Very gentle temperament, high fat milk content (4.8% fat). Regular veterinary checkups, vaccinated on schedule.',
        location: {
          state: 'Gujarat',
          district: 'Rajkot',
          taluka: 'Gondal',
          villageCity: 'Gondal',
          pincode: '360311'
        },
        images: [
          'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 48
      },
      {
        seller: sellerGurpreet._id,
        name: 'Sahiwal Pedigree Dairy Cow',
        title: 'High-Yield Sahiwal Dairy Cow',
        category: 'Cow',
        breed: 'Sahiwal',
        gender: 'Female',
        age: 3.5,
        price: 58000,
        negotiable: true,
        weight: 360,
        height: 128,
        milkProducing: true,
        dailyMilkProduction: 16,
        morningMilk: 9,
        eveningMilk: 7,
        lactationNumber: 1,
        pregnant: false,
        calfAtFoot: 'Male Calf',
        healthStatus: 'Healthy',
        vaccinationStatus: 'Vaccinated (FMD & Brucellosis)',
        dewormed: true,
        purpose: 'Dairy',
        ownerName: 'Gurpreet Singh',
        mobileNumber: '9876501234',
        whatsappNumber: '9876501234',
        description: 'First lactation Sahiwal cow, reddish-brown coat with loose dewlap. High heat tolerance and disease resistance. Produces rich A2 milk with verified pedigree record.',
        location: {
          state: 'Punjab',
          district: 'Ludhiana',
          taluka: 'Samrala',
          villageCity: 'Samrala',
          pincode: '141114'
        },
        images: [
          'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 62
      },
      {
        seller: sellerRamesh._id,
        name: 'Murrah Champion Grade Buffalo',
        title: 'Murrah Black Gold Dairy Buffalo - 22L Daily Capacity',
        category: 'Buffalo',
        breed: 'Murrah',
        gender: 'Female',
        age: 5,
        price: 95000,
        negotiable: false,
        weight: 520,
        height: 142,
        milkProducing: true,
        dailyMilkProduction: 22,
        morningMilk: 12,
        eveningMilk: 10,
        lactationNumber: 3,
        pregnant: true,
        pregnancyMonths: 4,
        calfAtFoot: 'None',
        healthStatus: 'Healthy',
        vaccinationStatus: 'Fully Vaccinated & Dewormed',
        dewormed: true,
        purpose: 'Commercial Dairy',
        ownerName: 'Ramesh Yadav',
        mobileNumber: '9812345678',
        whatsappNumber: '9812345678',
        description: 'Jet black Murrah buffalo with tightly curled horns and deep body. Top dairy performance with 7.2% fat milk. Fed on organic green fodder and balanced silage.',
        location: {
          state: 'Haryana',
          district: 'Rohtak',
          taluka: 'Meham',
          villageCity: 'Meham',
          pincode: '124112'
        },
        images: [
          'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 94
      },
      {
        seller: sellerKailash._id,
        name: 'Jaffarabadi Heavy Dairy Buffalo',
        title: 'Heavyweight Jaffarabadi Dairy Buffalo',
        category: 'Buffalo',
        breed: 'Jaffarabadi',
        gender: 'Female',
        age: 6,
        price: 88000,
        negotiable: true,
        weight: 580,
        height: 146,
        milkProducing: true,
        dailyMilkProduction: 20,
        morningMilk: 11,
        eveningMilk: 9,
        lactationNumber: 3,
        pregnant: false,
        calfAtFoot: 'Female Calf',
        healthStatus: 'Healthy',
        vaccinationStatus: 'Up to Date',
        dewormed: true,
        purpose: 'Dairy',
        ownerName: 'Kailash Patel',
        mobileNumber: '9823456789',
        whatsappNumber: '9823456789',
        description: 'Large frame Gir coastal Jaffarabadi buffalo with drooping wide horns. Renowned for consistent yield even in warm seasons. Clean veterinary history.',
        location: {
          state: 'Gujarat',
          district: 'Junagadh',
          taluka: 'Malia',
          villageCity: 'Malia Hatina',
          pincode: '362245'
        },
        images: [
          'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 39
      },
      {
        seller: sellerRamesh._id,
        name: 'Jamnapari Dual-Purpose Dairy Goat',
        title: 'Pure Jamnapari Goat - High Milk & Breeding',
        category: 'Goat',
        breed: 'Jamnapari',
        gender: 'Female',
        age: 2,
        price: 18500,
        negotiable: true,
        weight: 48,
        height: 85,
        milkProducing: true,
        dailyMilkProduction: 3.5,
        morningMilk: 2,
        eveningMilk: 1.5,
        lactationNumber: 2,
        pregnant: true,
        pregnancyMonths: 2,
        calfAtFoot: 'None',
        healthStatus: 'Healthy',
        vaccinationStatus: 'PPR & Enterotoxemia Vaccinated',
        dewormed: true,
        purpose: 'Dual (Milk & Breeding)',
        ownerName: 'Ramesh Yadav',
        mobileNumber: '9812345678',
        whatsappNumber: '9812345678',
        description: 'Long pendulous ears, convex roman nose, white coat with tan patches. Excellent udder development for goat milk production, delivered twin kids in previous kidding.',
        location: {
          state: 'Uttar Pradesh',
          district: 'Etawah',
          taluka: 'Chakarnagar',
          villageCity: 'Etawah',
          pincode: '206001'
        },
        images: [
          'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80',
          'https://images.unsplash.com/photo-1560807707-8cc77767d783?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 73
      },
      {
        seller: sellerKailash._id,
        name: 'Sirohi Stud Breeding Buck',
        title: 'Heavy Sirohi Breeding He-Goat (Buck)',
        category: 'Goat',
        breed: 'Sirohi',
        gender: 'Male',
        age: 1.5,
        price: 16000,
        negotiable: true,
        weight: 54,
        height: 82,
        milkProducing: false,
        healthStatus: 'Healthy',
        vaccinationStatus: 'Vaccinated (ET & FMD)',
        dewormed: true,
        purpose: 'Breeding & Meat',
        ownerName: 'Kailash Patel',
        mobileNumber: '9823456789',
        whatsappNumber: '9823456789',
        description: 'Spotted brown-and-white coat, strong muscular build with excellent stamina. Prime age for commercial goat farm stud breeding.',
        location: {
          state: 'Rajasthan',
          district: 'Sirohi',
          taluka: 'Abu Road',
          villageCity: 'Sirohi',
          pincode: '307001'
        },
        images: [
          'https://images.unsplash.com/photo-1535083783855-76ae62b2914e?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 55
      },
      {
        seller: sellerGurpreet._id,
        name: 'Beetal Dairy Goat Pair',
        title: 'Pure Beetal Mother with Female Kid',
        category: 'Goat',
        breed: 'Beetal',
        gender: 'Female',
        age: 2.5,
        price: 25000,
        negotiable: true,
        weight: 52,
        height: 86,
        milkProducing: true,
        dailyMilkProduction: 3.8,
        lactationNumber: 2,
        pregnant: false,
        calfAtFoot: 'Female Calf',
        healthStatus: 'Healthy',
        vaccinationStatus: 'Fully Vaccinated',
        dewormed: true,
        purpose: 'Dairy',
        ownerName: 'Gurpreet Singh',
        mobileNumber: '9876501234',
        whatsappNumber: '9876501234',
        description: 'Golden-brown coat, high milk capacity Beetal goat known as the "mini cow" of Punjab. Comes along with a healthy 2-month old female kid.',
        location: {
          state: 'Punjab',
          district: 'Gurdaspur',
          taluka: 'Batala',
          villageCity: 'Batala',
          pincode: '143505'
        },
        images: [
          'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 41
      },
      {
        seller: sellerRamesh._id,
        name: 'Nellore Meat Ram (Mutton Breed)',
        title: 'Tall Nellore Jodipi Sheep Ram',
        category: 'Sheep',
        breed: 'Nellore',
        gender: 'Male',
        age: 2,
        price: 22000,
        negotiable: true,
        weight: 64,
        height: 84,
        milkProducing: false,
        healthStatus: 'Healthy',
        vaccinationStatus: 'Enterotoxemia & Sheep Pox',
        dewormed: true,
        purpose: 'Breeding & Meat',
        ownerName: 'Ramesh Yadav',
        mobileNumber: '9812345678',
        whatsappNumber: '9812345678',
        description: 'The tallest mutton sheep breed in India with white coat and black muzzle markings. Fast growth rate and ideal for commercial flock improvement.',
        location: {
          state: 'Andhra Pradesh',
          district: 'Nellore',
          taluka: 'Kavali',
          villageCity: 'Kavali',
          pincode: '524201'
        },
        images: [
          'https://images.unsplash.com/photo-1484557052118-f32bd25b45b5?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 31
      },
      {
        seller: sellerKailash._id,
        name: 'Kankrej Heavy Working Bull',
        title: 'Majestic Kankrej Stud & Draft Bull',
        category: 'Bull',
        breed: 'Kankrej',
        gender: 'Male',
        age: 4,
        price: 72000,
        negotiable: true,
        weight: 490,
        height: 150,
        milkProducing: false,
        healthStatus: 'Healthy',
        vaccinationStatus: 'Fully Vaccinated',
        dewormed: true,
        purpose: 'Breeding / Draft',
        ownerName: 'Kailash Patel',
        mobileNumber: '9823456789',
        whatsappNumber: '9823456789',
        description: 'Huge lyre-shaped horns with energetic "Sawai Chaal" stride. Silver-grey coat with dark shoulders. Ideal as a herd breeding sire.',
        location: {
          state: 'Gujarat',
          district: 'Banaskantha',
          taluka: 'Tharad',
          villageCity: 'Tharad',
          pincode: '385565'
        },
        images: [
          'https://images.unsplash.com/photo-1546445317-29f4545e9d53?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 88
      },
      {
        seller: sellerRamesh._id,
        name: 'Nagori Heavy Plowing Ox Pair',
        title: 'Trained Nagori Working Ox Pair',
        category: 'Ox',
        breed: 'Nagori',
        gender: 'Male',
        age: 4.5,
        price: 85000,
        negotiable: true,
        weight: 460,
        height: 144,
        milkProducing: false,
        healthStatus: 'Healthy',
        vaccinationStatus: 'FMD & Anthrax Vaccinated',
        dewormed: true,
        purpose: 'Agricultural Tillage & Carting',
        ownerName: 'Ramesh Yadav',
        mobileNumber: '9812345678',
        whatsappNumber: '9812345678',
        description: 'Pair of well-trained Nagori bullocks, pure white with black tail switch. Obedient, strong hooves, and accustomed to heavy farm plowing and cart operations.',
        location: {
          state: 'Rajasthan',
          district: 'Nagaur',
          taluka: 'Jayal',
          villageCity: 'Nagaur',
          pincode: '341001'
        },
        images: [
          'https://images.unsplash.com/photo-1500595046743-cd271d694d30?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 52
      },
      {
        seller: sellerKailash._id,
        name: 'Tharparkar Drought-Hardy Cow',
        title: 'Tharparkar White Sindhi Dairy Cow',
        category: 'Cow',
        breed: 'Tharparkar',
        gender: 'Female',
        age: 4,
        price: 52000,
        negotiable: true,
        weight: 340,
        height: 126,
        milkProducing: true,
        dailyMilkProduction: 14,
        morningMilk: 8,
        eveningMilk: 6,
        lactationNumber: 2,
        pregnant: true,
        pregnancyMonths: 5,
        calfAtFoot: 'None',
        healthStatus: 'Healthy',
        vaccinationStatus: 'All vaccinations completed',
        dewormed: true,
        purpose: 'Dairy',
        ownerName: 'Kailash Patel',
        mobileNumber: '9823456789',
        whatsappNumber: '9823456789',
        description: 'Complete white coat, medium size, well-adapted to hot and arid climates. Very low maintenance feed requirement with consistent sweet milk yield.',
        location: {
          state: 'Rajasthan',
          district: 'Barmer',
          taluka: 'Balotra',
          villageCity: 'Balotra',
          pincode: '344022'
        },
        images: [
          'https://images.unsplash.com/photo-1527153857715-3908f2bae5e8?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 43
      },
      {
        seller: sellerGurpreet._id,
        name: 'Murrah Young Heifer (Breeding)',
        title: 'Murrah Pedigree Pregnant Heifer',
        category: 'Buffalo',
        breed: 'Murrah',
        gender: 'Female',
        age: 2.8,
        price: 78000,
        negotiable: true,
        weight: 440,
        height: 136,
        milkProducing: false,
        pregnant: true,
        pregnancyMonths: 7,
        healthStatus: 'Healthy',
        vaccinationStatus: 'Fully Vaccinated & Certified',
        dewormed: true,
        purpose: 'Future Dairy',
        ownerName: 'Gurpreet Singh',
        mobileNumber: '9876501234',
        whatsappNumber: '9876501234',
        description: 'Daughter of national champion 26L dam. Due for 1st calving in 2 months. Exceptional genetic potential for commercial dairy owners.',
        location: {
          state: 'Haryana',
          district: 'Karnal',
          taluka: 'Gharaunda',
          villageCity: 'Gharaunda',
          pincode: '132114'
        },
        images: [
          'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
        ],
        status: 'active',
        approved: true,
        views: 67
      }
    ];

    const animals = await Animal.insertMany(sampleAnimals);
    console.log(`[Seed] Successfully seeded ${animals.length} animals!`);

    // Create a sample inquiry from buyer to seller
    const sampleInquiry = await Message.create({
      buyer: buyerSuresh._id,
      seller: sellerKailash._id,
      animal: animals[0]._id,
      content: 'Namaste Kailash ji, I am interested in the Gir cow. Is the lactation yield certified and is transport to Jaipur possible?',
      sender: buyerSuresh._id,
      phone: '9834567890',
      offerPrice: 62000,
      status: 'pending'
    });

    // Create a sample favorite
    await Favorite.create({
      user: buyerSuresh._id,
      animal: animals[0]._id
    });

    console.log('[Seed] Database seeding completed successfully!');
    console.log('----------------------------------------------------');
    console.log('Sample Credentials:');
    console.log('Admin:  admin@pashubazaar.in / Admin@12345');
    console.log('Seller: ramesh.yadav@example.com / Seller@123');
    console.log('Seller: gurpreet.singh@example.com / Seller@123');
    console.log('Buyer:  suresh.kumar@example.com / Buyer@123');
    console.log('----------------------------------------------------');

    process.exit(0);
  } catch (error) {
    console.error('[Seed Error]:', error);
    process.exit(1);
  }
};

seedData();
