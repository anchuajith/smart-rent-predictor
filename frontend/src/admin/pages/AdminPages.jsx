
import { useCallback, useEffect, useState } from 'react'
import AdminPageHeader from '../components/AdminPageHeader'
import API_BASE_URL from '../../config/api'

const blank = {
  title: '',
  slug: '',
  status: 'draft',
  heroTitle: '',
  heroSubtitle: '',
  heroImage: '',
  sections: []
}

const token = () => localStorage.getItem('homeworth_admin_token') || ''

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token()}`,
      ...(options.headers || {})
    }
  })

  const result = await response.json().catch(() => ({}))

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Request failed.')
  }

  return result
}

export default function AdminPages() {
  const [pages, setPages] = useState([])
  const [form, setForm] = useState(blank)
  const [editingId, setEditingId] = useState('')
  const [showEditor, setShowEditor] = useState(false)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const result = await request('/pages/admin')
      setPages(result.data.pages || [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  function edit(page) {
    setEditingId(page._id)

    setForm({
      ...blank,
      ...page,
      sections: (page.sections || []).map(section => ({ ...section }))
    })

    setShowEditor(true)
    setError('')
    setMessage('')
  }

  function add() {
    setEditingId('')
    setForm({ ...blank })
    setShowEditor(true)
    setError('')
    setMessage('')
  }

  function change(e) {
    setForm(old => ({
      ...old,
      [e.target.name]: e.target.value
    }))
  }

  function sectionChange(index, field, value) {
    setForm(old => ({
      ...old,
      sections: old.sections.map((section, i) =>
        i === index
          ? { ...section, [field]: value }
          : section
      )
    }))
  }

  function addSection() {
    setForm(old => ({
      ...old,
      sections: [
        ...old.sections,
        {
          heading: '',
          body: '',
          image: '',
          order: old.sections.length
        }
      ]
    }))
  }

  function moveSection(index, direction) {
    setForm(old => {
      const sections = [...old.sections]
      const target = index + direction

      if (target < 0 || target >= sections.length) {
        return old
      }

      ;[sections[index], sections[target]] = [
        sections[target],
        sections[index]
      ]

      return {
        ...old,
        sections: sections.map((section, i) => ({
          ...section,
          order: i
        }))
      }
    })
  }

  function removeSection(index) {
    setForm(old => ({
      ...old,
      sections: old.sections
        .filter((_, i) => i !== index)
        .map((section, i) => ({
          ...section,
          order: i
        }))
    }))
  }

  async function uploadImage(file, onUploaded) {
    if (!file) return

    setError('')

    try {
      const data = new FormData()
      data.append('image', file)

      const response = await fetch(
        `${API_BASE_URL}/pages/admin/upload`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${token()}`
          },
          body: data
        }
      )

      const result = await response.json().catch(() => ({}))

      if (!response.ok || !result.success) {
        throw new Error(result.message || 'Image upload failed.')
      }

      onUploaded(result.data.image)
    } catch (err) {
      setError(err.message)
    }
  }

  async function submit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setMessage('')

    try {
      const result = await request(
        editingId
          ? `/pages/admin/${editingId}`
          : '/pages/admin',
        {
          method: editingId ? 'PUT' : 'POST',
          body: JSON.stringify(form)
        }
      )

      setMessage(result.message)
      setShowEditor(false)

      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  async function remove(page) {
    if (!window.confirm(`Delete the public page “${page.title}”?`)) {
      return
    }

    try {
      const result = await request(
        `/pages/admin/${page._id}`,
        { method: 'DELETE' }
      )

      setMessage(result.message)
      await load()
    } catch (err) {
      setError(err.message)
    }
  }

  function preview() {
    const page = {
      ...form,
      sections: form.sections
    }

    const previewWindow = window.open(
      '',
      '_blank',
      'width=1000,height=800'
    )

    if (!previewWindow) {
      setError('Allow pop-ups to preview this page.')
      return
    }

    const esc = value =>
      String(value || '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      }[ch]))

    previewWindow.document.write(`
      <!doctype html>
      <html>
      <head>
        <title>${esc(page.title)}</title>
        <style>
          body {
            font: 16px Arial, sans-serif;
            color: #1e293b;
            margin: 0;
            background: #f8fafc;
          }

          header {
            padding: 70px 8%;
            background: linear-gradient(120deg, #172554, #6d28d9);
            color: white;
          }

          main {
            max-width: 900px;
            margin: 40px auto;
            padding: 0 24px;
          }

          section {
            background: white;
            padding: 28px;
            margin: 20px 0;
            border-radius: 16px;
          }

          img {
            max-width: 100%;
            max-height: 320px;
            object-fit: cover;
            border-radius: 12px;
          }

          p {
            line-height: 1.7;
            white-space: pre-wrap;
          }
        </style>
      </head>
      <body>
        <header>
          ${page.heroImage
            ? `<img src="${esc(page.heroImage)}">`
            : ''}
          <h1>${esc(page.heroTitle || page.title)}</h1>
          <p>${esc(page.heroSubtitle)}</p>
        </header>

        <main>
          ${page.sections.map(section => `
            <section>
              ${section.image
                ? `<img src="${esc(section.image)}">`
                : ''}
              <h2>${esc(section.heading)}</h2>
              <p>${esc(section.body)}</p>
            </section>
          `).join('')}
        </main>
      </body>
      </html>
    `)

    previewWindow.document.close()
  }

  return (
    <>
      <AdminPageHeader
        title="Public Pages"
        description="Manage content for public website pages only. Customer, agent and admin dashboards are not included."
        action={
          <button
            className="admin-primary-btn"
            onClick={add}
          >
            + Add Public Page
          </button>
        }
      />

      {message && (
        <div className="admin-success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="admin-error">
          {error}
        </div>
      )}

      <section className="admin-panel">
        <div className="admin-panel-heading">
          <h2>Website content</h2>

          <button
            className="admin-secondary-btn"
            onClick={load}
          >
            Refresh
          </button>
        </div>

        <p className="admin-muted-copy">
          Publish content at /pages/your-page-slug.
          Existing Home, About, How It Works and Contact
          pages can use CMS hero content while keeping
          their existing interactive features.
        </p>

        <div className="admin-table-wrapper">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Page</th>
                <th>URL</th>
                <th>Sections</th>
                <th>Status</th>
                <th>Last updated</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    Loading pages...
                  </td>
                </tr>
              ) : (
                pages.map(page => (
                  <tr key={page._id}>
                    <td>
                      <strong>{page.title}</strong>
                    </td>

                    <td>/pages/{page.slug}</td>

                    <td>
                      {page.sections?.length || 0}
                    </td>

                    <td>
                      <span className={`admin-status ${
                        page.status === 'published'
                          ? 'active'
                          : 'inactive'
                      }`}>
                        {page.status}
                      </span>
                    </td>

                    <td>
                      {new Date(page.updatedAt).toLocaleDateString()}
                    </td>

                    <td>
                      <div className="admin-action-buttons">
                        <button
                          className="admin-text-btn edit"
                          onClick={() => edit(page)}
                        >
                          Edit
                        </button>

                        <button
                          className="admin-text-btn delete"
                          onClick={() => remove(page)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}

              {!loading && pages.length === 0 && (
                <tr>
                  <td colSpan="6" className="admin-empty">
                    No CMS pages created yet. Add your first public page.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showEditor && (
        <div className="admin-modal-overlay">
          <div className="admin-modal admin-wide-modal admin-page-editor">

            <div className="admin-modal-header">
              <div>
                <h2>
                  {editingId
                    ? 'Edit Public Page'
                    : 'Create Public Page'}
                </h2>

                <p>
                  Content is stored in MongoDB and only
                  published pages are visible publicly.
                </p>
              </div>

              <button
                className="admin-modal-close"
                type="button"
                onClick={() => setShowEditor(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={submit}>
              <div className="admin-property-form-grid">

                <label>
                  Page name
                  <input
                    name="title"
                    value={form.title}
                    onChange={change}
                    required
                    maxLength="160"
                  />
                </label>

                <label>
                  URL slug
                  <input
                    name="slug"
                    value={form.slug}
                    onChange={change}
                    required
                    placeholder="about-our-company"
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  />
                </label>

                <label>
                  Publication status
                  <select
                    name="status"
                    value={form.status}
                    onChange={change}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                  </select>
                </label>

                <label className="admin-form-span">
                  Hero heading
                  <input
                    name="heroTitle"
                    value={form.heroTitle}
                    onChange={change}
                  />
                </label>

                <label className="admin-form-span">
                  Hero description
                  <textarea
                    name="heroSubtitle"
                    rows="3"
                    value={form.heroSubtitle}
                    onChange={change}
                  />
                </label>

                <label className="admin-form-span">
                  Hero image URL

                  <input
                    name="heroImage"
                    value={form.heroImage}
                    onChange={change}
                    placeholder="https://... or upload an image below"
                  />

                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    onChange={e =>
                      uploadImage(
                        e.target.files?.[0],
                        url => setForm(old => ({
                          ...old,
                          heroImage: url
                        }))
                      )
                    }
                  />

                  <small>
                    JPG, PNG, WEBP or AVIF; maximum 5 MB.
                  </small>

                  {form.heroImage && (
                    <img
                      className="admin-cms-image-preview"
                      src={
                        form.heroImage.startsWith('/uploads/')
                          ? `${API_BASE_URL.replace(/\/api$/, '')}${form.heroImage}`
                          : form.heroImage
                      }
                      alt="Hero preview"
                    />
                  )}
                </label>

              </div>

              <div className="admin-cms-section-heading">
                <div>
                  <h3>Content sections</h3>
                  <p>
                    Add, edit and reorder sections displayed
                    on the public page.
                  </p>
                </div>

                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={addSection}
                >
                  + Add Section
                </button>
              </div>

              {form.sections.map((section, index) => (
                <div
                  className="admin-cms-section"
                  key={section._id || index}
                >
                  <div className="admin-cms-section-top">
                    <strong>Section {index + 1}</strong>

                    <div>
                      <button
                        type="button"
                        className="admin-text-btn toggle"
                        onClick={() => moveSection(index, -1)}
                      >
                        ↑
                      </button>

                      <button
                        type="button"
                        className="admin-text-btn toggle"
                        onClick={() => moveSection(index, 1)}
                      >
                        ↓
                      </button>

                      <button
                        type="button"
                        className="admin-text-btn delete"
                        onClick={() => removeSection(index)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  <label>
                    Heading
                    <input
                      value={section.heading}
                      onChange={e =>
                        sectionChange(index, 'heading', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Text
                    <textarea
                      rows="4"
                      value={section.body}
                      onChange={e =>
                        sectionChange(index, 'body', e.target.value)
                      }
                    />
                  </label>

                  <label>
                    Image URL

                    <input
                      value={section.image}
                      onChange={e =>
                        sectionChange(index, 'image', e.target.value)
                      }
                      placeholder="Optional image URL"
                    />

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={e =>
                        uploadImage(
                          e.target.files?.[0],
                          url => sectionChange(index, 'image', url)
                        )
                      }
                    />

                    {section.image && (
                      <img
                        className="admin-cms-image-preview"
                        src={
                          section.image.startsWith('/uploads/')
                            ? `${API_BASE_URL.replace(/\/api$/, '')}${section.image}`
                            : section.image
                        }
                        alt="Section preview"
                      />
                    )}
                  </label>
                </div>
              ))}

              {error && (
                <p className="admin-error">
                  {error}
                </p>
              )}

              <div className="admin-form-actions">
                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={preview}
                >
                  Preview
                </button>

                <button
                  type="button"
                  className="admin-secondary-btn"
                  onClick={() => setShowEditor(false)}
                >
                  Cancel
                </button>

                <button
                  className="admin-primary-btn"
                  disabled={saving}
                >
                  {saving ? 'Saving...' : 'Save Page'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
