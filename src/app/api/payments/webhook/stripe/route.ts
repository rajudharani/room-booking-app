import { NextResponse } from "next/server";
import Stripe from "stripe";
import { buffer } from "micro";
import { connectDB } from "@/lib/db";
import Booking from "@/models/booking";


export const runtime = "nodejs"; // ensure webhook runs on node


const stripe = new Stripe(process.env.STRIPE_SECRET!, { apiVersion: "2023-10-16" });


export async function POST(req: Request) {
const signature = req.headers.get("stripe-signature") || "";
const bodyBuf = await req.arrayBuffer();
const raw = Buffer.from(bodyBuf);


let event: Stripe.Event;
try {
event = stripe.webhooks.constructEvent(raw, signature, process.env.STRIPE_WEBHOOK_SECRET!);
} catch (err) {
return new Response(`Webhook Error: ${(err as Error).message}`, { status: 400 });
}


// handle event
if (event.type === "payment_intent.succeeded") {
const pi = event.data.object as Stripe.PaymentIntent;
const paymentIntentId = pi.id;


await connectDB();
// find the booking with this paymentIntentId
const booking = await Booking.findOne({ paymentIntentId });
if (booking) {
booking.status = "confirmed";
await booking.save();
}
}


return NextResponse.json({ received: true });
}