import { useState, useRef } from 'react'
import Head from 'next/head'

const STYLES = [
  { id: 'white',     label: 'خلفية بيضاء', icon: '⬜', prompt: 'on a pure white background, professional product photography, clean minimal' },
  { id: 'lifestyle', label: 'Lifestyle',    icon: '🛋️', prompt: 'lifestyle photography, modern home setting, warm natural light, cozy' },
  { id: 'studio',    label: 'Studio',       icon: '📸', prompt: 'professional studio photography, dramatic lighting, dark background, high-end commercial' },
  { id: 'flatlay',   label: 'Flat Lay',     icon: '🔲', prompt: 'flat lay photography, top-down view, marble surface, aesthetically arranged, pastel tones' },
  { id: 'outdoor',   label: 'في الطبيعة',  icon: '☀️', prompt: 'outdoor natural setting, golden hour sunlight, bokeh background, lifestyle' },
  { id: 'luxury',    label: 'Luxury',       icon: '💎', prompt: 'luxury editorial photography, dark moody background, gold accents, high-end fashion magazine' },
]

export default function Home() {
  const [selectedStyle, setSelectedStyle] = useState(STYLES[0])
  const [prompt, setPrompt] = useState('')
  const [imageB64, setImageB64] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [count, setCount] = useState(1)
  const fileRef = useRef()

  function handleFile(e) {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      setImageB64(ev.target.result)
      setImagePreview(ev.target.result)
    }
    reader.readAsDataURL(file)
  }

  async function handleGenerate() {
    if (!prompt.trim() && !imageB64) {
      setError('أدخل وصف المنتج أو ارفع صورة')
      return
    }
    setError(null)
    setLoading(true)

    const newResults = []
    for (let i = 0; i < count; i++) {
      try {
        const res = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            prompt: prompt || 'product',
            image_url: imageB64 || null,
            style: selectedStyle.prompt,
          }),
        })
        const data = await res.json()
        if (!res.ok) throw new Error(data.error)
        newResults.push({ url: data.imageUrl, style: selectedStyle.label, id: Date.now() + i })
      } catch (err) {
        setError(err.message || 'حدث خطأ')
      }
    }

    setResults((prev) => [...newResults, ...prev])
    setLoading(false)
  }

  return (
    <>
      <Head>
        <title>AI Designer — توليد صور المنتجات</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div style={s.page}>
        {/* Header */}
        <div style={s.header}>
          <div style={s.headerInner}>
            <span style={s.logo}>✦ AI Designer</span>
            <span style={s.liveBadge}>Fal.ai Live</span>
          </div>
        </div>

        <div style={s.container}>
          <div style={s.grid}>
            {/* Sidebar */}
            <div style={s.sidebar}>
              <div style={s.card}>
                <p style={s.sectionTitle}>صورة المنتج</p>
                <div style={s.uploadZone} onClick={() => fileRef.current.click()}>
                  {imagePreview
                    ? <img src={imagePreview} alt="product" style={s.previewImg} />
                    : <>
                        <span style={{ fontSize: 32 }}>📤</span>
                        <p style={{ fontSize: 13, color: '#666', marginTop: 6 }}>ارفع صورة المنتج</p>
                        <p style={{ fontSize: 11, color: '#999' }}>PNG أو JPG</p>
                      </>
                  }
                </div>
                <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} style={{ display: 'none' }} />

                <p style={s.sectionTitle}>وصف المنتج</p>
                <textarea
                  style={s.textarea}
                  placeholder="مثال: حقيبة جلد بنية فاخرة للرجال..."
                  value={prompt}
                  onChange={e => setPrompt(e.target.value)}
                />

                <p style={s.sectionTitle}>الزاوية التسويقية</p>
                <div style={s.styleGrid}>
                  {STYLES.map(style => (
                    <button
                      key={style.id}
                      style={{ ...s.styleBtn, ...(selectedStyle.id === style.id ? s.styleBtnActive : {}) }}
                      onClick={() => setSelectedStyle(style)}
                    >
                      <span style={{ fontSize: 20 }}>{style.icon}</span>
                      <span style={{ fontSize: 11, marginTop: 3 }}>{style.label}</span>
                    </button>
                  ))}
                </div>

                <div style={s.countRow}>
                  <span style={{ fontSize: 13, color: '#555' }}>عدد الصور</span>
                  <div style={s.countCtrl}>
                    <button style={s.countBtn} onClick={() => setCount(c => Math.max(1, c - 1))}>−</button>
                    <span style={{ fontWeight: 500, minWidth: 20, textAlign: 'center' }}>{count}</span>
                    <button style={s.countBtn} onClick={() => setCount(c => Math.min(4, c + 1))}>+</button>
                  </div>
                </div>

                {error && <div style={s.errBox}>{error}</div>}

                <button style={{ ...s.genBtn, ...(loading ? s.genBtnDisabled : {}) }} onClick={handleGenerate} disabled={loading}>
                  {loading ? '⏳ جاري التوليد...' : '✦ توليد الصورة'}
                </button>
                <p style={s.costNote}>~$0.003 للصورة عبر Fal.ai</p>
              </div>
            </div>

            {/* Results */}
            <div style={s.results}>
              {results.length === 0 && !loading && (
                <div style={s.emptyState}>
                  <span style={{ fontSize: 48 }}>🖼️</span>
                  <p style={{ fontSize: 15, color: '#888', marginTop: 12 }}>لا توجد صور بعد</p>
                  <p style={{ fontSize: 13, color: '#aaa' }}>ارفع صورة أو أدخل وصفاً لبدء التوليد</p>
                </div>
              )}

              {loading && (
                <div style={s.loadingCard}>
                  <div style={s.spinner} />
                  <p style={{ fontSize: 13, color: '#666', marginTop: 12 }}>جاري إرسال الطلب إلى Fal.ai...</p>
                </div>
              )}

              <div style={s.imagesGrid}>
                {results.map(result => (
                  <div key={result.id} style={s.imgCard}>
                    <img src={result.url} alt={result.style} style={s.resultImg} />
                    <div style={s.imgMeta}>
                      <span style={{ fontSize: 12, color: '#555' }}>{result.style}</span>
                      <a href={result.url} download target="_blank" rel="noreferrer" style={s.downloadBtn}>
                        ⬇ تحميل
                      </a>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        .upload-zone:hover { background: #f0f0f0 !important; }
      `}</style>
    </>
  )
}

const s = {
  page: { minHeight: '100vh', background: '#f5f5f7' },
  header: { background: '#fff', borderBottom: '1px solid #e5e5e5', padding: '14px 24px' },
  headerInner: { maxWidth: 1100, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 12 },
  logo: { fontSize: 18, fontWeight: 600, color: '#1a1a2e' },
  liveBadge: { fontSize: 11, background: '#e1f5ee', color: '#0f6e56', padding: '3px 10px', borderRadius: 20 },
  container: { maxWidth: 1100, margin: '0 auto', padding: '24px 16px' },
  grid: { display: 'grid', gridTemplateColumns: '270px 1fr', gap: 20 },
  sidebar: {},
  card: { background: '#fff', borderRadius: 14, border: '1px solid #e5e5e5', padding: '1rem' },
  sectionTitle: { fontSize: 11, fontWeight: 600, color: '#999', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: 8, marginTop: 14 },
  uploadZone: { border: '2px dashed #ddd', borderRadius: 10, padding: '1.2rem', textAlign: 'center', cursor: 'pointer', minHeight: 110, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', transition: 'background .15s', marginBottom: 4 },
  previewImg: { width: '100%', maxHeight: 130, objectFit: 'contain', borderRadius: 8 },
  textarea: { width: '100%', fontSize: 13, border: '1px solid #e0e0e0', borderRadius: 8, padding: '8px 10px', resize: 'none', height: 65, fontFamily: 'inherit', direction: 'rtl', marginBottom: 4 },
  styleGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6, marginBottom: 12 },
  styleBtn: { border: '1px solid #e5e5e5', borderRadius: 8, padding: '8px 5px', cursor: 'pointer', background: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', transition: 'all .15s' },
  styleBtnActive: { border: '2px solid #185FA5', background: '#E6F1FB' },
  countRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
  countCtrl: { display: 'flex', alignItems: 'center', gap: 10 },
  countBtn: { width: 28, height: 28, border: '1px solid #ddd', borderRadius: 6, background: '#fff', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  errBox: { background: '#fff0f0', border: '1px solid #fcc', borderRadius: 8, padding: '8px 12px', fontSize: 12, color: '#c00', marginBottom: 10 },
  genBtn: { width: '100%', padding: '11px', background: '#185FA5', color: '#fff', border: 'none', borderRadius: 10, fontSize: 15, fontWeight: 600, cursor: 'pointer' },
  genBtnDisabled: { background: '#aaa', cursor: 'not-allowed' },
  costNote: { fontSize: 11, color: '#aaa', textAlign: 'center', marginTop: 6 },
  results: { background: '#fff', borderRadius: 14, border: '1px solid #e5e5e5', padding: '1rem', minHeight: 400 },
  emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 300 },
  loadingCard: { display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '2rem' },
  spinner: { width: 36, height: 36, border: '3px solid #e0e0e0', borderTop: '3px solid #185FA5', borderRadius: '50%', animation: 'spin 0.8s linear infinite' },
  imagesGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 12 },
  imgCard: { border: '1px solid #e5e5e5', borderRadius: 10, overflow: 'hidden' },
  resultImg: { width: '100%', aspectRatio: '1', objectFit: 'cover', display: 'block' },
  imgMeta: { padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  downloadBtn: { fontSize: 11, color: '#185FA5', cursor: 'pointer' },
}
