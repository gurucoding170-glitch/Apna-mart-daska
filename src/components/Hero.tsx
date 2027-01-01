import { Truck } from 'lucide-react';

export default function Hero() {
  return (
    <section className="px-4 pt-28 pb-10 text-center">
      <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
        <span className="gold-gradient-text">Apna Daska Mart</span>
      </h1>
      <p className="mt-4 text-lg text-gold-100/70">Daska ki online grocery, ghar tak delivery. Cash on delivery.</p>
      <div className="mt-6 inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-gold-300/30 text-gold-200 text-sm">
        <Truck className="w-4 h-4" />
        <span>Rs 2000 ya zyada ke order pe delivery free</span>
      </div>
    </section>
  );
}
