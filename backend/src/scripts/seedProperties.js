require("dotenv").config();
const bcrypt = require("bcrypt");
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const { OwnerVerification, Property, Room, User } = require("../models");
const { ROLES } = require("../constants/roles");
const {
  LISTING_STATUS,
  OCCUPANCY_CATEGORY,
  PROPERTY_CATEGORY,
  VERIFICATION_STATUS,
} = require("../constants/status");

const PHOTO_POOL = [
  "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?auto=format&fit=crop&w=900&q=80",
  "https://images.unsplash.com/photo-1540518614846-7eded433c457?auto=format&fit=crop&w=900&q=80",
];

const SEED_PROPERTIES = [
  {
    name: "Sunrise Residency PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.BOYS,
    locality: "Lalpur",
    city: "Ranchi",
    state: "Jharkhand",
    pinCode: "834001",
    coords: [85.324, 23.3708],
    minRent: 6500,
    maxRent: 9500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "Power Backup", "CCTV", "RO Water", "Laundry"],
  },
  {
    name: "Emerald Girls PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.GIRLS,
    locality: "Kanke Road",
    city: "Ranchi",
    state: "Jharkhand",
    pinCode: "834008",
    coords: [85.3189, 23.3947],
    minRent: 7000,
    maxRent: 10500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "CCTV", "Biometric Entry", "Housekeeping", "Geyser"],
  },
  {
    name: "Maple Leaf Co-Living",
    category: PROPERTY_CATEGORY.HOSTEL,
    occupancyCategory: OCCUPANCY_CATEGORY.CO_ED,
    locality: "Bariatu",
    city: "Ranchi",
    state: "Jharkhand",
    pinCode: "834009",
    coords: [85.3518, 23.3924],
    minRent: 6000,
    maxRent: 9000,
    foodAvailable: false,
    amenities: ["Wi-Fi", "Study Lounge", "Parking", "CCTV", "Power Backup"],
  },
  {
    name: "Scholar's Nest PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.BOYS,
    locality: "Morabadi",
    city: "Ranchi",
    state: "Jharkhand",
    pinCode: "834008",
    coords: [85.3316, 23.3991],
    minRent: 5800,
    maxRent: 8500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "RO Water", "CCTV", "Study Table"],
  },
  {
    name: "Oakwood Stays Koramangala",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.CO_ED,
    locality: "Koramangala 4th Block",
    city: "Bengaluru",
    state: "Karnataka",
    pinCode: "560034",
    coords: [77.6271, 12.9352],
    minRent: 9500,
    maxRent: 15500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "Gym", "Power Backup", "CCTV", "Washing Machine"],
  },
  {
    name: "Indiranagar Comfort PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.GIRLS,
    locality: "Indiranagar",
    city: "Bengaluru",
    state: "Karnataka",
    pinCode: "560038",
    coords: [77.6408, 12.9784],
    minRent: 10500,
    maxRent: 16500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "Biometric Entry", "AC", "Housekeeping", "Lift"],
  },
  {
    name: "TechPark Boys Hostel",
    category: PROPERTY_CATEGORY.HOSTEL,
    occupancyCategory: OCCUPANCY_CATEGORY.BOYS,
    locality: "HSR Layout",
    city: "Bengaluru",
    state: "Karnataka",
    pinCode: "560102",
    coords: [77.6387, 12.9121],
    minRent: 8500,
    maxRent: 13000,
    foodAvailable: true,
    amenities: ["Wi-Fi", "Power Backup", "Parking", "CCTV", "RO Water"],
  },
  {
    name: "BTM Pearl Living PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.CO_ED,
    locality: "BTM Layout 2nd Stage",
    city: "Bengaluru",
    state: "Karnataka",
    pinCode: "560076",
    coords: [77.6101, 12.9166],
    minRent: 8000,
    maxRent: 12500,
    foodAvailable: false,
    amenities: ["Wi-Fi", "Common Kitchen", "Laundry", "CCTV"],
  },
  {
    name: "Deccan Haven Girls PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.GIRLS,
    locality: "Kothrud",
    city: "Pune",
    state: "Maharashtra",
    pinCode: "411038",
    coords: [73.8077, 18.5074],
    minRent: 7500,
    maxRent: 11500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "CCTV", "RO Water", "Geyser", "Housekeeping"],
  },
  {
    name: "Hinjewadi Hub Co-Living",
    category: PROPERTY_CATEGORY.HOSTEL,
    occupancyCategory: OCCUPANCY_CATEGORY.CO_ED,
    locality: "Hinjewadi Phase 1",
    city: "Pune",
    state: "Maharashtra",
    pinCode: "411057",
    coords: [73.7389, 18.5913],
    minRent: 8500,
    maxRent: 13500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "AC", "Power Backup", "Gym", "Parking"],
  },
  {
    name: "Viman Nagar Youth PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.BOYS,
    locality: "Viman Nagar",
    city: "Pune",
    state: "Maharashtra",
    pinCode: "411014",
    coords: [73.9143, 18.5679],
    minRent: 7800,
    maxRent: 11800,
    foodAvailable: true,
    amenities: ["Wi-Fi", "CCTV", "Laundry", "Two-Wheeler Parking"],
  },
  {
    name: "North Campus Scholars PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.GIRLS,
    locality: "Kamla Nagar",
    city: "New Delhi",
    state: "Delhi",
    pinCode: "110007",
    coords: [77.2044, 28.6808],
    minRent: 9000,
    maxRent: 14500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "AC", "Biometric Entry", "CCTV", "RO Water"],
  },
  {
    name: "Laxmi Nagar Study Hostel",
    category: PROPERTY_CATEGORY.HOSTEL,
    occupancyCategory: OCCUPANCY_CATEGORY.BOYS,
    locality: "Laxmi Nagar",
    city: "New Delhi",
    state: "Delhi",
    pinCode: "110092",
    coords: [77.2773, 28.6304],
    minRent: 6800,
    maxRent: 10500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "Library", "Power Backup", "CCTV"],
  },
  {
    name: "Saket Blossom PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.GIRLS,
    locality: "Saket",
    city: "New Delhi",
    state: "Delhi",
    pinCode: "110017",
    coords: [77.2116, 28.5245],
    minRent: 10000,
    maxRent: 16000,
    foodAvailable: true,
    amenities: ["Wi-Fi", "AC", "Housekeeping", "Lift", "CCTV"],
  },
  {
    name: "Gachibowli Executive PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.CO_ED,
    locality: "Gachibowli",
    city: "Hyderabad",
    state: "Telangana",
    pinCode: "500032",
    coords: [78.3489, 17.4401],
    minRent: 8500,
    maxRent: 14000,
    foodAvailable: true,
    amenities: ["Wi-Fi", "AC", "Power Backup", "Parking", "Washing Machine"],
  },
  {
    name: "Madhapur Pride Girls PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.GIRLS,
    locality: "Madhapur",
    city: "Hyderabad",
    state: "Telangana",
    pinCode: "500081",
    coords: [78.3915, 17.4483],
    minRent: 8000,
    maxRent: 12500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "Biometric Entry", "CCTV", "RO Water", "Geyser"],
  },
  {
    name: "Kondapur Boys Hostel",
    category: PROPERTY_CATEGORY.HOSTEL,
    occupancyCategory: OCCUPANCY_CATEGORY.BOYS,
    locality: "Kondapur",
    city: "Hyderabad",
    state: "Telangana",
    pinCode: "500084",
    coords: [78.3639, 17.4622],
    minRent: 7200,
    maxRent: 11000,
    foodAvailable: true,
    amenities: ["Wi-Fi", "Power Backup", "Parking", "CCTV"],
  },
  {
    name: "Malviya Heritage PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.GIRLS,
    locality: "Malviya Nagar",
    city: "Jaipur",
    state: "Rajasthan",
    pinCode: "302017",
    coords: [75.8147, 26.8549],
    minRent: 6500,
    maxRent: 9800,
    foodAvailable: true,
    amenities: ["Wi-Fi", "AC", "CCTV", "RO Water", "Housekeeping"],
  },
  {
    name: "Vaishali Comfort Boys PG",
    category: PROPERTY_CATEGORY.PG,
    occupancyCategory: OCCUPANCY_CATEGORY.BOYS,
    locality: "Vaishali Nagar",
    city: "Jaipur",
    state: "Rajasthan",
    pinCode: "302021",
    coords: [75.7418, 26.9124],
    minRent: 6000,
    maxRent: 9000,
    foodAvailable: true,
    amenities: ["Wi-Fi", "Power Backup", "Parking", "CCTV"],
  },
  {
    name: "Noida Sector 62 Co-Living",
    category: PROPERTY_CATEGORY.HOSTEL,
    occupancyCategory: OCCUPANCY_CATEGORY.CO_ED,
    locality: "Sector 62",
    city: "Noida",
    state: "Uttar Pradesh",
    pinCode: "201309",
    coords: [77.3649, 28.6279],
    minRent: 7800,
    maxRent: 12500,
    foodAvailable: true,
    amenities: ["Wi-Fi", "AC", "Gym", "Power Backup", "CCTV"],
  },
];

const seedProperties = async () => {
  try {
    await connectDB();

    const ownerEmail = "owner.demo@roomsplits.in";
    let owner = await User.findOne({ email: ownerEmail });
    if (!owner) {
      const passwordHash = await bcrypt.hash("Owner@12345", 12);
      owner = await User.create({
        fullName: "RoomSplits Verified Partner",
        email: ownerEmail,
        phone: "9876543210",
        passwordHash,
        role: ROLES.OWNER,
        isEmailVerified: true,
      });
      console.log(`Created demo owner: ${ownerEmail}`);
    }

    await OwnerVerification.findOneAndUpdate(
      { ownerId: owner._id },
      {
        ownerId: owner._id,
        legalName: owner.fullName,
        contactPhone: "9876543210",
        address: {
          line1: "42 Station Road",
          city: "Ranchi",
          state: "Jharkhand",
          pinCode: "834001",
        },
        panMasked: "ABXXXX123F",
        aadhaarLast4: "4321",
        bankDetails: {
          accountHolderName: owner.fullName,
          accountNumberMasked: "XXXXXX7890",
          ifscCode: "SBIN0000123",
        },
        profilePhoto: {
          url: PHOTO_POOL[0],
          publicId: "seed:owner-profile",
        },
        status: VERIFICATION_STATUS.VERIFIED,
        reviewedAt: new Date(),
      },
      { upsert: true, new: true }
    );

    let createdCount = 0;
    for (let i = 0; i < SEED_PROPERTIES.length; i += 1) {
      const item = SEED_PROPERTIES[i];
      const existing = await Property.findOne({
        name: item.name,
        ownerId: owner._id,
      });
      if (existing) {
        continue;
      }

      const photo1 = PHOTO_POOL[i % PHOTO_POOL.length];
      const photo2 = PHOTO_POOL[(i + 1) % PHOTO_POOL.length];

      const property = await Property.create({
        ownerId: owner._id,
        name: item.name,
        category: item.category,
        description: `${item.name} in ${item.locality}, ${item.city} offers clean, well-ventilated rooms with transparent monthly rent, zero brokerage, and reliable daily essentials for students and working professionals.`,
        occupancyCategory: item.occupancyCategory,
        address: {
          line1: `Plot ${10 + i}, Main Road`,
          landmark: `Near ${item.locality} Chowk`,
          locality: item.locality,
          city: item.city,
          state: item.state,
          pinCode: item.pinCode,
        },
        location: {
          type: "Point",
          coordinates: item.coords,
        },
        photos: [
          { url: photo1, publicId: `seed:prop-${i + 1}-1`, category: "Room" },
          { url: photo2, publicId: `seed:prop-${i + 1}-2`, category: "Common Area" },
        ],
        amenities: item.amenities,
        food: {
          available: item.foodAvailable,
          planType: item.foodAvailable ? "Breakfast & Dinner" : "",
          monthlyCharge: item.foodAvailable ? 2500 : 0,
        },
        rules: {
          visitorPolicy: "Daytime visitors allowed at reception with valid ID.",
          gateTiming: "10:30 PM",
        },
        minRent: item.minRent,
        maxRent: item.maxRent,
        totalAvailableBeds: 8,
        verificationStatus: VERIFICATION_STATUS.VERIFIED,
        listingStatus: LISTING_STATUS.PUBLISHED,
        reviewedAt: new Date(),
        publishedAt: new Date(),
      });

      await Room.insertMany([
        {
          propertyId: property._id,
          ownerId: owner._id,
          roomType: "Double Sharing",
          totalBeds: 6,
          availableBeds: 5,
          monthlyRent: item.minRent,
          securityDeposit: item.minRent,
          hasAttachedBathroom: true,
          isAc: false,
          isFurnished: true,
        },
        {
          propertyId: property._id,
          ownerId: owner._id,
          roomType: "Single Private",
          totalBeds: 4,
          availableBeds: 3,
          monthlyRent: item.maxRent,
          securityDeposit: item.maxRent,
          hasAttachedBathroom: true,
          isAc: true,
          isFurnished: true,
        },
      ]);

      createdCount += 1;
    }

    console.log(`Seed complete. Created ${createdCount} new PG/Hostel listings.`);
    await mongoose.disconnect();
  } catch (error) {
    console.error("Failed to seed properties:", error);
    process.exit(1);
  }
};

seedProperties();
