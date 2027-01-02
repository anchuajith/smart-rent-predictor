import API_BASE_URL from '../config/api'

const mediaUrl = value => value?.startsWith('/uploads/') ? `${API_BASE_URL.replace(/\/api$/, '')}${value}` : value

export default function CmsSections({ page, className = 'max-w-6xl mx-auto px-6 pb-16 space-y-6' }) {
  if (!page?.sections?.length) return null
  return <section className={className}>{page.sections.slice().sort((a, b) => a.order - b.order).map((section, index) => <article key={section._id || index} className="bg-white rounded-2xl p-8 shadow-sm">{section.image && <img src={mediaUrl(section.image)} alt="" className="w-full max-h-96 object-cover rounded-xl mb-6" />}{section.heading && <h2 className="text-2xl font-bold text-gray-900 mb-3">{section.heading}</h2>}<p className="text-gray-600 leading-7 whitespace-pre-wrap">{section.body}</p></article>)}</section>
}
