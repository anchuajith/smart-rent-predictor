
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import API_BASE_URL from '../config/api'

const API_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, '')

const mediaUrl = value => {
  if (!value) return ''
  return value.startsWith('/uploads/') ? `${API_ORIGIN}${value}` : value
}

function updateMeta(name, content) {
  let meta = document.querySelector(`meta[name="${name}"]`)

  if (!meta) {
    meta = document.createElement('meta')
    meta.name = name
    document.head.appendChild(meta)
  }

  meta.content = content || ''
}

export default function PublicCmsPage() {
  const { slug } = useParams()
  const [page, setPage] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    setPage(null)
    setLoading(true)

    fetch(`${API_BASE_URL}/pages/public/${encodeURIComponent(slug)}`)
      .then(async response => {
        const result = await response.json().catch(() => ({}))

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Page not found.')
        }

        return result.data.page
      })
      .then(value => {
        if (cancelled) return

        setPage(value)

        document.title = value.seoTitle || value.title || 'HomeWorth'
        updateMeta('description', value.seoDescription)
        updateMeta('keywords', value.seoKeywords)
      })
      .catch(() => {
        if (!cancelled) {
          setPage(null)
          document.title = 'Page not found | HomeWorth'
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [slug])

  if (loading) {
    return (
      <main className="min-h-[55vh] flex items-center justify-center text-gray-500">
        Loading page...
      </main>
    )
  }

  if (!page) {
    return (
      <main className="min-h-[55vh] flex flex-col items-center justify-center gap-3 text-gray-500">
        <h1 className="text-3xl font-bold text-gray-800">Page not found</h1>
        <p>This page may be unpublished or no longer available.</p>
      </main>
    )
  }

  const sections = [...(page.sections || [])].sort(
    (a, b) => (a.order || 0) - (b.order || 0)
  )

  return (
    <main className="bg-gray-50 min-h-screen">
      <section className="bg-gradient-to-r from-indigo-950 via-indigo-800 to-purple-800 text-white px-6 py-20 text-center">
        <div className="max-w-4xl mx-auto">
          {page.heroImage && (
            <img
              src={mediaUrl(page.heroImage)}
              alt=""
              className="w-full max-h-80 object-cover rounded-2xl mb-8"
            />
          )}

          <h1 className="text-4xl md:text-5xl font-bold">
            {page.heroTitle || page.title}
          </h1>

          {page.heroSubtitle && (
            <p className="text-indigo-100 text-lg mt-5 leading-relaxed">
              {page.heroSubtitle}
            </p>
          )}
        </div>
      </section>

      <div className="max-w-5xl mx-auto px-6 py-12 space-y-7">
        {sections.map((section, index) => (
          <section
            key={section._id || index}
            className="bg-white rounded-2xl shadow-sm p-7"
          >
            {section.image && (
              <img
                src={mediaUrl(section.image)}
                alt=""
                className="w-full max-h-96 object-cover rounded-xl mb-6"
              />
            )}

            {section.heading && (
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {section.heading}
              </h2>
            )}

            {section.body && (
              <p className="text-gray-600 leading-8 whitespace-pre-wrap">
                {section.body}
              </p>
            )}
          </section>
        ))}
      </div>
    </main>
  )
}
