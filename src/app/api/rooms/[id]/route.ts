import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Room from "@/models/room";


export async function GET(request: Request) {
await connectDB();
const url = new URL(request.url);
const location = url.searchParams.get("location") || undefined;
const page = Number(url.searchParams.get("page") || 1);
const limit = Number(url.searchParams.get("limit") || 12);


const filter: any = {};
if (location) filter.location = { $regex: location, $options: "i" };


const rooms = await Room.find(filter).skip((page - 1) * limit).limit(limit).lean();
return NextResponse.json(rooms);
}


export async function POST(request: Request) {
await connectDB();
const body = await request.json();
const room = await Room.create(body);
return NextResponse.json(room);
}