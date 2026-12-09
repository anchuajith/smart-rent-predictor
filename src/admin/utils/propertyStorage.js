
import { properties as initialProperties } from '../../data/properties'

const STORAGE_KEY = 'homeworth_admin_properties'

export function getProperties() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)

    if (saved) {
      return JSON.parse(saved)
    }
  } catch (error) {
    console.error('Unable to read properties:', error)
  }

  return initialProperties.map(property => ({
    ...property,
    active: true,
  }))
}

export function saveProperties(properties) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(properties))
}

export function addProperty(property) {
  const properties = getProperties()

  const newProperty = {
    ...property,
    id: Date.now(),
    active: true,
  }

  const updated = [...properties, newProperty]
  saveProperties(updated)

  return updated
}

export function updateProperty(id, changes) {
  const updated = getProperties().map(property =>
    String(property.id) === String(id)
      ? { ...property, ...changes }
      : property
  )

  saveProperties(updated)
  return updated
}

export function deleteProperty(id) {
  const updated = getProperties().filter(
    property => String(property.id) !== String(id)
  )

  saveProperties(updated)
  return updated
}
