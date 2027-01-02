import { Truck } from 'lucide-react';

export default function Hero() {
  return (
    <section className="max-w-7xl mx-auto px-4 pt-28">
      <div className="rounded-3xl p-6 md:p-10 text-cocoa-900" style={{ background: 'linear-gradient(135deg,#f3d77a,#b8901f)' }}>
        <h1 className="text-3xl md:text-5xl font-extrabold">Ghar ka saman, ghar tak</h1>
        <p className="mt-2 font-medium">Apna Daska Mart: Daska ki online grocery.</p>
        <a href="#shop" className="mt-4 inline-block rounded-xl bg-cocoa-900 px-5 py-3 font-bold text-gold-200">Khareedari shuru karein</a>
      </div>
      <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs text-gold-100/70">
        <span className="flex flex-col items-center gap-1"><Truck className="w-5 h-5 text-gold-300" />Poore Pakistan mein delivery</span>
        <span>Cash on<br />delivery</span>
        <span>Charges wazan<br />ke hisaab se</span>
      </div>
    </section>
  );
}
