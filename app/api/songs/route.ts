import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const soundsDirectory = path.join(process.cwd(), 'public', 'sounds');
    
    // Check if directory exists
    if (!fs.existsSync(soundsDirectory)) {
      return NextResponse.json({ songs: [] });
    }

    const files = fs.readdirSync(soundsDirectory);

    const songs = files.filter(file => file.toLowerCase().endsWith('.mp3'));

    return NextResponse.json({ songs });
  } catch (error) {
    console.error("Error reading sounds directory:", error);
    return NextResponse.json({ error: "Failed to load songs" }, { status: 500 });
  }
}
