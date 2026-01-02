'use client'

import { useState } from 'react'
import { jsPDF } from 'jspdf'

export default function HomePage() {
  const [url, setUrl] = useState('')
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [transcript, setTranscript] = useState('')
  const [summary, setSummary] = useState('') // State untuk ringkasan

  // 1. Fungsi untuk Transkripsi via Link (YouTube/URL)
  const handleLinkTranscribe = async () => {
    if (!url) return alert("Masukkan link dulu, bos!")
    
    setLoading(true)
    setTranscript('')
    setSummary('')
    setStatus('Sedang memproses link...')

    try {
      const res = await fetch('/api/transcribe', {
        method: 'POST',
        body: JSON.stringify({ youtubeUrl: url }),
        headers: { 'Content-Type': 'application/json' }
      })
      const data = await res.json()
      if (data.id) {
        checkStatus(data.id)
      } else {
        throw new Error(data.error || 'Gagal dapet ID')
      }
    } catch (err: any) {
      alert("Error: " + err.message)
      setLoading(false)
    }
  }

  // 2. Fungsi untuk Transkripsi via Upload File Langsung
  const handleFileUpload = async () => {
    if (!file) return alert("Pilih file dulu!")
    
    setLoading(true)
    setTranscript('')
    setSummary('')
    setStatus('Sedang mengunggah file...')

    try {
      const formData = new FormData()
      formData.append('file', file)

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData
      })
      const data = await res.json()

      if (data.id) {
        checkStatus(data.id)
      } else {
        throw new Error(data.error || 'Gagal upload')
      }
    } catch (err: any) {
      alert("Error: " + err.message)
      setLoading(false)
    }
  }

  // 3. Fungsi Polling (Cek status berkala)
  const checkStatus = async (transcriptId: string) => {
    const interval = setInterval(async () => {
      try {
        setStatus('AI sedang menyimak suara & merangkum...')
        const res = await fetch(`https://api.assemblyai.com/v2/transcript/${transcriptId}`, {
          headers: {
            authorization: '674a094f172844159d1fc8945823742c' 
          }
        })
        const data = await res.json()

        if (data.status === 'completed') {
          setTranscript(data.text)
          setSummary(data.summary || '') // Ambil ringkasan jika ada
          setLoading(false)
          setStatus('')
          clearInterval(interval)
        } else if (data.status === 'error') {
          alert("Gagal: " + data.error)
          setLoading(false)
          clearInterval(interval)
        }
      } catch (err) {
        console.error("Gagal cek status:", err)
      }
    }, 3000)
  }

  // 4. Fungsi Download PDF
  const downloadPDF = () => {
    const doc = new jsPDF()
    doc.setFont("helvetica", "bold")
    doc.text("HASIL TRANSKRIPSI AI", 10, 10)
    
    doc.setFont("helvetica", "normal")
    doc.setFontSize(10)
    
    let currentY = 20
    
    if (summary) {
      doc.setFont("helvetica", "bold")
      doc.text("Ringkasan:", 10, currentY)
      doc.setFont("helvetica", "italic")
      const splitSummary = doc.splitTextToSize(summary, 180)
      doc.text(splitSummary, 10, currentY + 7)
      currentY += (splitSummary.length * 5) + 15
    }

    doc.setFont("helvetica", "bold")
    doc.text("Teks Lengkap:", 10, currentY)
    doc.setFont("helvetica", "normal")
    const splitTranscript = doc.splitTextToSize(transcript, 180)
    doc.text(splitTranscript, 10, currentY + 7)
    
    doc.save("hasil-transkrip.pdf")
  }

  return (
    <main className="min-h-screen bg-slate-50 flex flex-col items-center py-12 px-4 text-black">
      <div className="max-w-3xl w-full bg-white p-8 rounded-2xl shadow-xl border border-slate-200">
        <h1 className="text-3xl font-bold text-slate-800 mb-2 text-center font-sans">SuaraKeTeks AI 🎙️</h1>
        <p className="text-slate-600 mb-8 text-center font-medium">Ubah suara menjadi teks & ringkasan otomatis.</p>

        {/* INPUT LINK */}
        <div className="space-y-4">
          <label className="block text-sm font-bold text-slate-700">Opsi 1: Pakai Link/ Audio URL</label>
          <div className="flex gap-2">
            <input 
              type="text" 
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Tempel link YouTube di sini..." 
              className="flex-1 p-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button 
              onClick={handleLinkTranscribe}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-bold disabled:bg-slate-400 transition shadow-md"
            >
              Proses Link
            </button>
          </div>
        </div>

        <div className="my-8 flex items-center before:flex-1 before:border-t before:border-slate-300 after:flex-1 after:border-t after:border-slate-300">
          <span className="px-4 text-slate-400 text-sm font-medium uppercase">Atau</span>
        </div>

        {/* UPLOAD FILE */}
        <div className="space-y-4">
          <label className="block text-sm font-bold text-slate-700">Opsi 2: Unggah File (MP3, MP4, WAV, dll)</label>
          <div className="p-6 border-2 border-dashed border-slate-300 rounded-xl bg-slate-50 text-center">
            <input 
              type="file" 
              accept="audio/*,video/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="mb-4 block w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100 cursor-pointer"
            />
            <button 
              onClick={handleFileUpload}
              disabled={loading || !file}
              className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-bold disabled:bg-slate-400 transition shadow-md"
            >
              Unggah & Transkrip
            </button>
          </div>
        </div>

        {/* STATUS PROSES */}
        {loading && (
          <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg animate-pulse">
            <p className="text-blue-700 font-medium text-center">⏳ {status}</p>
          </div>
        )}

        {/* HASIL AKHIR */}
        {transcript && (
          <div className="mt-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold text-slate-800">Hasil Transkrip:</h2>
              <button 
                onClick={downloadPDF}
                className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-sm font-bold shadow transition"
              >
                📕 Download PDF
              </button>
            </div>

            {/* RINGKASAN */}
            {summary && (
              <div className="mb-6 p-5 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-xl shadow-sm">
                <h3 className="font-bold text-yellow-800 mb-2 font-serif">✨ Ringkasan AI:</h3>
                <p className="text-yellow-900 leading-relaxed italic">{summary}</p>
              </div>
            )}

            {/* TRANSKRIP ASLI */}
            <div className="p-5 bg-slate-900 text-slate-100 rounded-xl leading-relaxed whitespace-pre-wrap shadow-inner overflow-auto max-h-[400px] border border-slate-700 font-mono text-sm">
              {transcript}
            </div>
            
            <button 
              onClick={() => {
                navigator.clipboard.writeText(transcript);
                alert("Teks berhasil disalin!");
              }}
              className="mt-4 text-blue-600 font-semibold hover:underline text-sm flex items-center gap-1"
            >
              📋 Salin Semua Teks
            </button>
          </div>
        )}
      </div>
    </main>
  )
}