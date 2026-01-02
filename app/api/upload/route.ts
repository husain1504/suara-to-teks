import { NextResponse } from 'next/server';
import { v2 as cloudinary } from 'cloudinary';
import axios from 'axios';

// Konfigurasi Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
    }

    // 1. Convert file ke Buffer
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 2. Upload ke Cloudinary menggunakan Promise agar stabil
    const uploadResponse: any = await new Promise((resolve, reject) => {
      cloudinary.uploader.upload_stream(
        { resource_type: 'auto', folder: 'suara-ke-teks' },
        (error, result) => {
          if (error) reject(error);
          else resolve(result);
        }
      ).end(buffer);
    });

    const fileUrl = uploadResponse.secure_url;

    // 3. Kirim URL file ke AssemblyAI
    const assemblyResponse = await axios.post(
      'https://api.assemblyai.com/v2/transcript',
      { 
        audio_url: fileUrl,
        language_code: 'id' // Otomatis Bahasa Indonesia
      },
      { 
        headers: { 
          authorization: process.env.ASSEMBLY_AI_API_KEY,
          'content-type': 'application/json'
        } 
      }
    );

    return NextResponse.json({ id: assemblyResponse.data.id });

  } catch (error: any) {
    console.error('Upload Error:', error.message);
    return NextResponse.json({ error: 'Gagal mengunggah atau memproses file' }, { status: 500 });
  }
}