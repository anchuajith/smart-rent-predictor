
import { useState } from 'react'
import { properties } from '../data/properties'

function Compare() {
  const [selected, setSelected] = useState(['1', '2'])

  const selectedProperties = properties.filter(p =>
    selected.includes(String(p.id))
  )

  const fields = [
    ['Monthly Rent', p => `₹${p.price.toLocaleString('en-IN')}`],
    ['Location', p => p.location],
    ['Property Type', p => p.type],
    ['Bedrooms', p => p.bedrooms],
    ['Bathrooms', p => p.bathrooms],
    ['Area', p => `${p.area} sq. ft.`],
    ['Rating', p => `★ ${p.rating}`],
    ['Amenities', p => p.amenities.join(', ')]
  ]

  const toggleProperty = (id) => {
    setSelected(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : prev.length < 3 ? [...prev, id] : prev
    )
  }

  return (
    <main className="bg-gray-50 min-h-screen py-16 px-6">
      <div className="max-w-7xl mx-auto">

        <h1 className="text-3xl md:text-4xl font-bold text-gray-900">
          Compare Properties
        </h1>
        <p className="text-gray-500 mt-3 mb-9">
          Compare up to three properties to find the right home.
        </p>

        <div className="bg-white rounded-2xl p-6 mb-8">
          <h2 className="font-bold mb-4">Select Properties</h2>

          <div className="flex flex-wrap gap-3">
            {properties.map(p => (
              <button
                key={p.id}
                onClick={() => toggleProperty(String(p.id))}
                className={`px-4 py-2 rounded-full border text-sm ${
                  selected.includes(String(p.id))
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-white text-gray-700'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>
          <p className="text-gray-400 text-xs mt-3">
            Select up to 3 properties.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead>
              <tr className="border-b">
                <th className="p-5 text-gray-500">Specifications</th>
                {selectedProperties.map(p => (
                  <th key={p.id} className="p-5 min-w-48">
                    <img src={p.image} alt={p.title} className="w-full h-32 object-cover rounded-xl mb-3" />
                    <span className="font-bold text-gray-900">{p.title}</span>
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {fields.map(([label, getValue]) => (
                <tr key={label} className="border-b last:border-0">
                  <td className="p-5 font-semibold text-gray-600">{label}</td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-5 text-gray-800 text-sm">
                      {getValue(p)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>

          {selectedProperties.length === 0 && (
            <p className="p-8 text-center text-gray-500">
              Select properties above to compare.
            </p>
          )}
        </div>

      </div>
    </main>
  )
}

export default Compare
