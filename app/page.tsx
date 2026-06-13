// app/page.tsx

import Navbar from "@/components/navbar"
import Footer from "@/components/footer"

export default function HomePage() {
  return (
    <main className="min-h-screen bg-black flex flex-col">
      <Navbar />

      <section className="flex-1 flex items-center justify-center">
        <h1 className="text-white text-4xl font-bold">Welcome to CricCity</h1>
      </section>

      <Footer />
    </main>
  )
}