'use client';

import { useEffect, useState } from 'react';

export function HomeScrollReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>('.home-v2 [data-reveal]');
    if (items.length === 0) return;

    if (!('IntersectionObserver' in window)) {
      items.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14, rootMargin: '0px 0px -30px 0px' }
    );

    items.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return null;
}

const FAQ_ITEMS = [
  {
    q: 'Berapa lama estimasi pengerjaan laundry?',
    a: 'Tergantung jenis layanan yang dipilih — Reguler sekitar 1 hari, Express 2–8 jam, dan item khusus seperti bed cover atau karpet menyesuaikan konfirmasi tim.',
  },
  {
    q: 'Apakah harus login untuk cek status pesanan?',
    a: 'Tidak perlu. Cukup buka halaman Cek Status lalu masukkan Kode Pesanan dan nomor WhatsApp yang terdaftar.',
  },
  {
    q: 'Apakah tersedia layanan antar jemput?',
    a: 'Ketersediaan antar jemput di area Palopo dapat ditanyakan langsung melalui WhatsApp kami sesuai jadwal operasional.',
  },
  {
    q: 'Kapan jam operasional dWarna Laundry?',
    a: 'Kami buka setiap hari pukul 07.00 – 22.00 WITA di Jl. Tociung, Kel. Surutanga, Kec. Wara Timur, Palopo.',
  },
];

export function HomeFaqAccordion() {
  const [openIndex, setOpenIndex] = useState<number>(0);

  return (
    <div className="home-v2-faq-list">
      {FAQ_ITEMS.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={item.q}
            className={`home-v2-faq-item${isOpen ? ' is-open' : ''}`}
          >
            <button
              type="button"
              className="home-v2-faq-q"
              aria-expanded={isOpen}
              onClick={() => setOpenIndex(isOpen ? -1 : idx)}
            >
              <span>{item.q}</span>
              <i
                className="fa-solid fa-plus home-v2-faq-icon"
                aria-hidden="true"
              />
            </button>
            <div className="home-v2-faq-a-wrap">
              <p className="home-v2-faq-a">{item.a}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
