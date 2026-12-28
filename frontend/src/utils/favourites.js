const FAVOURITES_KEY = 'homeworth_favourites'

export function getFavourites() {
  try {
    const value = JSON.parse(localStorage.getItem(FAVOURITES_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

export function isFavourite(property) {
  const id = String(property?._id || property?.id || '')
  return Boolean(id) && getFavourites().some(item => String(item?._id || item?.id || '') === id)
}

export function toggleFavourite(property) {
  const id = String(property?._id || property?.id || '')
  if (!id) return { favourite: false, favourites: getFavourites() }

  const favourites = getFavourites()
  const exists = favourites.some(item => String(item?._id || item?.id || '') === id)
  const updated = exists
    ? favourites.filter(item => String(item?._id || item?.id || '') !== id)
    : [...favourites, property]

  localStorage.setItem(FAVOURITES_KEY, JSON.stringify(updated))
  window.dispatchEvent(new CustomEvent('homeworth:favourites-changed', { detail: updated }))
  return { favourite: !exists, favourites: updated }
}
