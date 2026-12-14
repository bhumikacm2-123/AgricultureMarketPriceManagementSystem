
const mongoose = require("mongoose");
require("dotenv").config();

const Market = require("./models/Market");

const markets = [
  { marketName: "Yeshwanthpur APMC", district: "Bengaluru Urban", state: "Karnataka", address: "Yeshwanthpur, Bengaluru" },
  { marketName: "Davangere APMC", district: "Davangere", state: "Karnataka", address: "Davangere" },
  { marketName: "Hubballi APMC", district: "Dharwad", state: "Karnataka", address: "Hubballi" },
  { marketName: "Belagavi APMC", district: "Belagavi", state: "Karnataka", address: "Belagavi" },
  { marketName: "Mysuru APMC", district: "Mysuru", state: "Karnataka", address: "Mysuru" },
  { marketName: "Shivamogga APMC", district: "Shivamogga", state: "Karnataka", address: "Shivamogga" },
  { marketName: "Tumakuru APMC", district: "Tumakuru", state: "Karnataka", address: "Tumakuru" },
  { marketName: "Chitradurga APMC", district: "Chitradurga", state: "Karnataka", address: "Chitradurga" },
  { marketName: "Ballari APMC", district: "Ballari", state: "Karnataka", address: "Ballari" },
  { marketName: "Raichur APMC", district: "Raichur", state: "Karnataka", address: "Raichur" },
  { marketName: "Kalaburagi APMC", district: "Kalaburagi", state: "Karnataka", address: "Kalaburagi" },
  { marketName: "Bidar APMC", district: "Bidar", state: "Karnataka", address: "Bidar" },
  { marketName: "Vijayapura APMC", district: "Vijayapura", state: "Karnataka", address: "Vijayapura" },
  { marketName: "Bagalkot APMC", district: "Bagalkot", state: "Karnataka", address: "Bagalkot" },
  { marketName: "Gadag APMC", district: "Gadag", state: "Karnataka", address: "Gadag" },
  { marketName: "Koppal APMC", district: "Koppal", state: "Karnataka", address: "Koppal" },
  { marketName: "Hassan APMC", district: "Hassan", state: "Karnataka", address: "Hassan" },
  { marketName: "Mandya APMC", district: "Mandya", state: "Karnataka", address: "Mandya" },
  { marketName: "Chikkamagaluru APMC", district: "Chikkamagaluru", state: "Karnataka", address: "Chikkamagaluru" },
  { marketName: "Udupi APMC", district: "Udupi", state: "Karnataka", address: "Udupi" }
];

async function seedMarkets() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected successfully!");

    for (const market of markets) {
      await Market.updateOne(
        {
          marketName: market.marketName,
          district: market.district,
          state: market.state
        },
        { $setOnInsert: market },
        { upsert: true }
      );
    }

    const total = await Market.countDocuments();

    console.log("Markets added successfully!");
    console.log("Total markets in database:", total);

    await mongoose.disconnect();
  } catch (error) {
    console.error("Error adding markets:", error.message);
    await mongoose.disconnect();
    process.exitCode = 1;
  }
}

seedMarkets();
