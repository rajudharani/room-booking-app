import mongoose, { Schema } from "mongoose";


const BookingSchema = new Schema({
user: { type: Schema.Types.ObjectId, ref: "User", required: true },
room: { type: Schema.Types.ObjectId, ref: "Room", required: true },
startDate: { type: Date, required: true },
endDate: { type: Date, required: true },
totalAmount: { type: Number, required: true },
status: { type: String, enum: ["pending","confirmed","cancelled","completed"], default: "pending" },
paymentIntentId: String,
}, { timestamps: true });


export default mongoose.models.Booking || mongoose.model("Booking", BookingSchema);