import mongoose from "mongoose";

const productSchema = new mongoose.Schema({
  publicId: { type: String, required: true, unique: true },
  name: { type: String, required: true, trim: true, maxlength: 80 },
  category: { type: String, required: true, enum: ["Watches", "Eyewear", "Cosmetics", "Purses", "Belts", "Jewelry", "Combo Packs"] },
  price: { type: Number, required: true, min: 1 },
  oldPrice: { type: Number, default: null, min: 1 },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  reviews: { type: Number, default: 0, min: 0 },
  badge: { type: String, default: "" },
  imageUrl: { type: String, default: "" },
  color: { type: String, default: "#d5bbb0" },
  icon: { type: String, default: "✦" },
  position: { type: Number, default: 0 }
}, { timestamps: true });

export default mongoose.models.Product || mongoose.model("Product", productSchema);
