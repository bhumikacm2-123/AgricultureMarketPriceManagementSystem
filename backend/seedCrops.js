
const mongoose = require("mongoose");
require("dotenv").config();

const Crop = require("./models/crop");

const crops = [
  { cropName: "Rice", category: "Cereal", description: "Paddy cultivated across Karnataka", defaultUnit: "Quintal" },
  { cropName: "Ragi", category: "Millet", description: "Finger millet", defaultUnit: "Quintal" },
  { cropName: "Jowar", category: "Millet", description: "Sorghum", defaultUnit: "Quintal" },
  { cropName: "Maize", category: "Cereal", description: "Maize crop", defaultUnit: "Quintal" },
  { cropName: "Wheat", category: "Cereal", description: "Wheat crop", defaultUnit: "Quintal" },
  { cropName: "Bajra", category: "Millet", description: "Pearl millet", defaultUnit: "Quintal" },
  { cropName: "Tur Dal", category: "Pulse", description: "Pigeon pea", defaultUnit: "Quintal" },
  { cropName: "Green Gram", category: "Pulse", description: "Moong bean", defaultUnit: "Quintal" },
  { cropName: "Black Gram", category: "Pulse", description: "Urad bean", defaultUnit: "Quintal" },
  { cropName: "Bengal Gram", category: "Pulse", description: "Chickpea", defaultUnit: "Quintal" },
  { cropName: "Horse Gram", category: "Pulse", description: "Kulthi bean", defaultUnit: "Quintal" },
  { cropName: "Cowpea", category: "Pulse", description: "Cowpea crop", defaultUnit: "Quintal" },
  { cropName: "Groundnut", category: "Oilseed", description: "Peanut crop", defaultUnit: "Quintal" },
  { cropName: "Sunflower", category: "Oilseed", description: "Sunflower seeds", defaultUnit: "Quintal" },
  { cropName: "Soybean", category: "Oilseed", description: "Soybean crop", defaultUnit: "Quintal" },
  { cropName: "Sesame", category: "Oilseed", description: "Sesame seeds", defaultUnit: "Quintal" },
  { cropName: "Sugarcane", category: "Cash Crop", description: "Sugarcane cultivation", defaultUnit: "Quintal" },
  { cropName: "Cotton", category: "Cash Crop", description: "Cotton crop", defaultUnit: "Quintal" },
  { cropName: "Tobacco", category: "Cash Crop", description: "Tobacco cultivation", defaultUnit: "Quintal" },
  { cropName: "Tomato", category: "Vegetable", description: "Fresh tomatoes", defaultUnit: "Quintal" },
  { cropName: "Onion", category: "Vegetable", description: "Onion crop", defaultUnit: "Quintal" },
  { cropName: "Potato", category: "Vegetable", description: "Potato crop", defaultUnit: "Quintal" },
  { cropName: "Brinjal", category: "Vegetable", description: "Eggplant", defaultUnit: "Quintal" },
  { cropName: "Green Chilli", category: "Vegetable", description: "Green chilli", defaultUnit: "Quintal" },
  { cropName: "Cabbage", category: "Vegetable", description: "Cabbage crop", defaultUnit: "Quintal" },
  { cropName: "Cauliflower", category: "Vegetable", description: "Cauliflower crop", defaultUnit: "Quintal" },
  { cropName: "Carrot", category: "Vegetable", description: "Carrot crop", defaultUnit: "Quintal" },
  { cropName: "Beans", category: "Vegetable", description: "Common beans", defaultUnit: "Quintal" },
  { cropName: "Banana", category: "Fruit", description: "Banana cultivation", defaultUnit: "Quintal" },
  { cropName: "Mango", category: "Fruit", description: "Mango cultivation", defaultUnit: "Quintal" },
  { cropName: "Grapes", category: "Fruit", description: "Grape cultivation", defaultUnit: "Quintal" },
  { cropName: "Pomegranate", category: "Fruit", description: "Pomegranate cultivation", defaultUnit: "Quintal" },
  { cropName: "Coconut", category: "Plantation Crop", description: "Coconut cultivation", defaultUnit: "Quintal" },
  { cropName: "Arecanut", category: "Plantation Crop", description: "Betel nut cultivation", defaultUnit: "Quintal" },
  { cropName: "Coffee", category: "Plantation Crop", description: "Coffee cultivation", defaultUnit: "Quintal" }
];

async function seedCrops() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected!");

    for (const crop of crops) {
      await Crop.updateOne(
        { cropName: crop.cropName },
        { $setOnInsert: crop },
        { upsert: true }
      );
    }

    const total = await Crop.countDocuments();

    console.log("Crop data added successfully!");
    console.log("Total crops in database:", total);

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error adding crops:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
}

seedCrops();
