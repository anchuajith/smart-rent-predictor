
import { useState } from 'react'

function Contact() {
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = (e) => {
    e.preventDefault()
    setSubmitted(true)
    e.target.reset()
  }

  return (
    <main className="bg-gray-50 min-h-screen py-20 px-6">

      <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">

        <div>
          <span className="text-indigo-600 font-semibold text-sm">
            GET IN TOUCH
          </span>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mt-4">
            We'd Love to Hear From You
          </h1>

          <p className="text-gray-500 mt-6 leading-relaxed">
            Have questions about property listings, rent predictions
            or the HomeWorth platform? Send us a message.
          </p>

          <div className="space-y-6 mt-10">
            <div>
              <h3 className="font-bold text-gray-900">📧 Email</h3>
              <p className="text-gray-500 mt-1">support@homeworth.com</p>
            </div>

            <div>
              <h3 className="font-bold text-gray-900">📍 Location</h3>
              <p className="text-gray-500 mt-1">Kerala, India</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow-sm">

          <h2 className="text-2xl font-bold mb-7">Send Us a Message</h2>

          <div className="space-y-5">
            <input required placeholder="Your Name" className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500" />

            <input required type="email" placeholder="Email Address" className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500" />

            <input required placeholder="Subject" className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500" />

            <textarea required rows="5" placeholder="Your Message" className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-indigo-500" />

            <button className="w-full bg-indigo-600 text-white py-3 rounded-lg font-semibold hover:bg-indigo-700">
              Send Message
            </button>
          </div>

          {submitted && (
            <p className="text-green-600 text-sm mt-4">
              Form submitted in this demo. Connect a backend to send messages.
            </p>
          )}

        </form>

      </div>
    </main>
  )
}

export default Contact
