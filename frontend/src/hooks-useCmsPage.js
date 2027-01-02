import { useEffect, useState } from 'react'
import API_BASE_URL from './config/api'

export default function useCmsPage(slug) {
  const [page, setPage] = useState(null)
  useEffect(() => {
    let cancelled = false
    fetch(`${API_BASE_URL}/pages/public/${encodeURIComponent(slug)}`)
      .then(response => response.ok ? response.json() : null)
      .then(result => {
        if (cancelled || !result?.success) return
        setPage(result.data.page)
        document.title = result.data.page.seoTitle || result.data.page.title || 'HomeWorth'
        let meta = document.querySelector('meta[name="description"]')
        if (!meta) { meta = document.createElement('meta'); meta.name = 'description'; document.head.appendChild(meta) }
        meta.content = result.data.page.seoDescription || ''
        let keywords = document.querySelector('meta[name="keywords"]')
        if (!keywords) { keywords = document.createElement('meta'); keywords.name = 'keywords'; document.head.appendChild(keywords) }
        keywords.content = result.data.page.seoKeywords || ''
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [slug])
  return page
}
