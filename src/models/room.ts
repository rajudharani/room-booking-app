import mongoose, { Schema } from "mongoose";


const RoomSchema = new Schema({
name: { type: String, required: true },
slug: { type: String, required: true, unique: true },
location: { type: String, required: true },
address: String,
description: String,
images: [String],
amenities: [String],
pricePerNight: { type: Number, required: true },
capacity: { type: Number, default: 2 },
roomsAvailable: { type: Number, default: 1 },
rating: { type: Number, default: 0 },
reviewsCount: { type: Number, default: 0 },
}, { timestamps: true });


export default mongoose.models.Room || mongoose.model("Room", RoomSchema);