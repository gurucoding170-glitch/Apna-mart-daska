import { FAQS } from './data/faqs';
export default function FAQ() {
  const faqs = FAQS;

  return (
    <div className="min-h-screen bg-cocoa-950 text-gold-50 pt-20 px-4 md:px-8 max-w-3xl mx-auto">
      <h1 className="text-4xl font-bold gold-gradient-text mb-8">Frequently Asked Questions</h1>
      <div className="space-y-6">
        {faqs.map((faq, i) => (
          <div key={i} className="bg-black/30 p-6 rounded-xl border border-gold-300/10">
            <h3 className="text-lg font-bold text-gold-300 mb-2">{faq.q}</h3>
            <p className="text-gold-100/70">{faq.a}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
