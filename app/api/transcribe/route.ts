import { NextResponse } from 'next/server';
import axios from 'axios';

export async function POST(req: Request) {
  try {
    const { youtubeUrl } = await req.json();
    const apiKey = process.env.ASSEMBLY_AI_API_KEY;

    // STRATEGI: Gunakan layanan pihak ketiga yang lebih stabil untuk extract audio
    // Di sini kita coba gunakan Cobalt API (Public Instance)
    const cobaltResponse = await axios.post('https://api.cobalt.tools/api/json', {
      url: youtubeUrl,
      downloadMode: 'audio',
      audioFormat: 'mp3',
    }, {
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
        'User-Agent': 'Mozilla/5.0'
      }
    });

    const directAudioUrl = cobaltResponse.data.url;

    if (!directAudioUrl) {
      return NextResponse.json({ error: 'YouTube menolak akses. Gunakan fitur Unggah File sementara.' }, { status: 403 });
    }

    // Kirim ke AssemblyAI
    const assemblyResponse = await axios.post(
      'https://api.assemblyai.com/v2/transcript',
      {
        audio_url: directAudioUrl,
        language_code: 'id',
        summarization: true,
        summary_model: 'informative',
        summary_type: 'bullets'
      },
      { headers: { authorization: apiKey, 'content-type': 'application/json' } }
    );

    return NextResponse.json({ id: assemblyResponse.data.id });
  } catch (error: any) {
    console.error('YouTube Error:', error.message);
    return NextResponse.json({ error: 'Server sibuk. Silakan gunakan Opsi 2 (Unggah File).' }, { status: 500 });
  }
}