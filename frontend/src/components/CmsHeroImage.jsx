import API_BASE_URL from '../config/api'

export default function CmsHeroImage({ page }) {
  if (!page?.heroImage) return null
  const source = page.heroImage.startsWith('/uploads/') ? `${API_BASE_URL.replace(/\/api$/, '')}${page.heroImage}` : page.heroImage
  return <div className="max-w-7xl mx-auto px-6 pt-8"><img src={source} alt="" className="w-full max-h-96 object-cover rounded-2xl shadow-sm" /></div>
}
