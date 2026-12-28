import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db/mongo";

// GET /api/health: process and database check.
export async function GET() {
  await connectDB();
  return NextResponse.json({ ok: true, db: mongoose.connection.name });
}
