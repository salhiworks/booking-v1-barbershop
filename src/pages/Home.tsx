import { useRef } from "react";
import { Navbar } from "@/components/public/Navbar";
import { Hero } from "@/components/public/Hero";
import { Services } from "@/components/public/Services";
import { About } from "@/components/public/About";
import { Booking, type BookingHandle } from "@/components/public/Booking";
import { Footer } from "@/components/public/Footer";
import type { Service } from "@/lib/types";

export default function Home() {
  const bookingRef = useRef<BookingHandle>(null);

  function handleSelectService(s: Service) {
    bookingRef.current?.selectService(s);
  }

  return (
    <main className="relative">
      <Navbar />
      <Hero />
      <Services onSelectService={handleSelectService} />
      <About />
      <Booking ref={bookingRef} />
      <Footer />
    </main>
  );
}
