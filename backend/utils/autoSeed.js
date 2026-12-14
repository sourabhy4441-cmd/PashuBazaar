const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Animal = require('../models/Animal');
const Message = require('../models/Message');
const Favorite = require('../models/Favorite');

const autoSeedIfEmpty = async () => {
  try {
    const animalCount = await Animal.countDocuments();
    if (animalCount > 0) {
      console.log(`[Database] Found ${animalCount} existing animal listings.`);
      return;
    }

    console.log('[Database] Empty database detected. Auto-seeding initial marketplace data...');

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
        bio: 'Breeder of pure Murrah buffaloes and Hariana cows.'
      },
      {
        fullName: 'Gurpreet Singh',
        email: 'gurpreet.singh@example.com',
        mobile: '9876501234',
        password: sellerPassword,
        location: 'Ludhiana, Punjab',
        role: 'seller',
        isVerifiedSeller: true,
        bio: 'Progressive dairy farmer and cattle breeder.'
      },
      {
        fullName: 'Kailash Patel',
        email: 'kailash.patel@example.com',
        mobile: '9823456789',
        password: sellerPassword,
        location: 'Anand, Gujarat',
        role: 'seller',
        isVerifiedSeller: true,
        bio: 'Indigenous Gir cow conservationist.'
      },
      {
        fullName: 'Suresh Kumar',
        email: 'suresh.kumar@example.com',
        mobile: '9834567890',
        password: buyerPassword,
        location: 'Jaipur, Rajasthan',
        role: 'buyer',
        bio: 'Dairy farmer and livestock buyer.'
      }
    ]);

    const [, sellerRamesh, sellerGurpreet, sellerKailash, buyerSuresh] = users;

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
        description: 'Authentic pure Gir cow with prominent curved horns and broad forehead. Very gentle temperament, high fat milk content (4.8% fat). Regular veterinary checkups.',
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
        description: 'First lactation Sahiwal cow, reddish-brown coat with loose dewlap. High heat tolerance and disease resistance. Rich A2 milk.',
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
        description: 'Jet black Murrah buffalo with tightly curled horns and deep body. Top dairy performance with 7.2% fat milk.',
        location: {
          state: 'Haryana',
          district: 'Rohtak',
          taluka: 'Meham',
          villageCity: 'Meham',
          pincode: '124112'
        },
        images: [
          'https://images.unsplash.com/photo-1570042225831-d98fa7577f1e?auto=format&fit=crop&w=800&q=80'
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
        description: 'Large frame Gir coastal Jaffarabadi buffalo with drooping wide horns. Renowned for consistent yield even in warm seasons.',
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
        description: 'Long pendulous ears, convex roman nose, white coat with tan patches. Excellent udder development for goat milk production.',
        location: {
          state: 'Uttar Pradesh',
          district: 'Etawah',
          taluka: 'Chakarnagar',
          villageCity: 'Etawah',
          pincode: '206001'
        },
        images: [
          'https://images.unsplash.com/photo-1524024973431-2ad916746881?auto=format&fit=crop&w=800&q=80'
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
        description: 'Spotted brown-and-white coat, strong muscular build with excellent stamina. Prime age for stud breeding.',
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
        seller: sellerRamesh._id,
        name: 'Nellore Meat Ram',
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
        description: 'The tallest mutton sheep breed in India with white coat and black muzzle markings. Fast growth rate.',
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
        description: 'Huge lyre-shaped horns with energetic stride. Silver-grey coat with dark shoulders. Ideal as a herd breeding sire.',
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
        description: 'Pair of well-trained Nagori bullocks, pure white with black tail switch. Accustomed to heavy farm plowing.',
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
      }
    ];

    const insertedAnimals = await Animal.insertMany(sampleAnimals);
    if (insertedAnimals.length > 0) {
      await Favorite.create({ user: buyerSuresh._id, animal: insertedAnimals[0]._id });
    }
    console.log('[Database] Auto-seeding completed with 9 listings.');
  } catch (error) {
    console.error('[AutoSeed Error]:', error.message);
  }
};

module.exports = { autoSeedIfEmpty };
