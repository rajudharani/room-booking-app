import { NextResponse } from "next/server";
import Stripe from "stripe";


const stripe = new Stripe(process.env.STRIPE_SECRET!, { apiVersion: "2023-10-16" });


export async function POST(request: Request) {
const body = await request.json();
const { amount, currency = "inr", metadata = {} } = body;


const paymentIntent = await stripe.paymentIntents.create({
amount,
currency,
metadata,
});


return NextResponse.json({ clientSecret: paymentIntent.client_secret, id: paymentIntent.id });
}