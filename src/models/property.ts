import mongoose, { Schema, models, model } from 'mongoose';

const PropertySchema = new Schema({
  ownerName: { type: String, required: true },
  ownerEmail: { type: String, required: true },
  ownerPhone: { type: String, required: true },
  city: { type: String, required: true },
  propertyName: { type: String, required: true },
  address: { type: String, required: true },
  rooms: { type: Number, default: 0 },
  basePrice: { type: Number, default: 0 },
  amenities: [{ type: String }],
}, { timestamps: true });

const Property = models.Property || model('Property', PropertySchema);
export default Property;


