# Frontend Integration Guide
# Connecting your existing Aarnik Next.js app to the CMS API

## 1. Install dependencies

```bash
cd /path/to/your/aarnik-nextjs-frontend
npm install axios @tanstack/react-query
```

---

## 2. Create API client  (`src/lib/api.ts`)

```typescript
import axios from 'axios';

export const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api',
});
```

---

## 3. Wrap your app with QueryClient  (`src/app/layout.tsx`)

```tsx
'use client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const queryClient = new QueryClient();

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      </body>
    </html>
  );
}
```

---

## 4. Homepage — replace static hero with live CMS data

**Before** (`src/app/page.tsx` — static):
```tsx
const hero = {
  title: "Crafted with Care",
  subtitle: "Timeless Furniture",
};
```

**After** — API-driven:
```tsx
import { api } from '@/lib/api';
import { cache } from 'react';

// Server component (SSR / ISR)
const getHomepageSections = cache(async () => {
  const { data } = await api.get('/cms/homepage');
  return data.data;
});

export default async function HomePage() {
  const sections = await getHomepageSections();
  const hero = sections?.hero;
  const testimonials = await api.get('/cms/testimonials').then(r => r.data.data);
  const featured = await api.get('/products/featured?limit=8').then(r => r.data.data);

  return (
    <>
      {/* Hero Section */}
      {hero?.isActive && (
        <section style={{ backgroundImage: hero.backgroundImage ? `url(${hero.backgroundImage})` : undefined }}>
          <h1>{hero.title}</h1>
          <p>{hero.subtitle}</p>
          <p>{hero.description}</p>
          {hero.buttonText && <a href={hero.buttonLink}>{hero.buttonText}</a>}
        </section>
      )}

      {/* Featured Products */}
      <section>
        <h2>Featured Products</h2>
        <div className="grid grid-cols-4 gap-6">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section>
        {testimonials.map((t) => (
          <div key={t._id}>
            <p>"{t.content}"</p>
            <span>{t.name}, {t.role}</span>
          </div>
        ))}
      </section>
    </>
  );
}

// Enable ISR — regenerate every 60 seconds
export const revalidate = 60;
```

---

## 5. Products listing page  (`src/app/products/page.tsx`)

```tsx
import { api } from '@/lib/api';

interface SearchParams { category?: string; search?: string; page?: string }

export default async function ProductsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = new URLSearchParams();
  if (searchParams.category) params.set('category', searchParams.category);
  if (searchParams.search) params.set('search', searchParams.search);
  if (searchParams.page) params.set('page', searchParams.page);
  params.set('status', 'active');

  const [productsRes, categoriesRes] = await Promise.all([
    api.get(`/products?${params.toString()}`),
    api.get('/categories?tree=true'),
  ]);

  const { data: products, total, pages } = productsRes.data;
  const categories = categoriesRes.data.data;

  return (
    <div>
      {/* Category filter */}
      <nav>
        <a href="/products">All</a>
        {categories.map((cat: any) => (
          <a key={cat._id} href={`/products?category=${cat._id}`}>{cat.name}</a>
        ))}
      </nav>

      {/* Products grid */}
      <div className="grid grid-cols-3 gap-6">
        {products.map((product: any) => (
          <a key={product._id} href={`/products/${product.slug}`}>
            <img src={product.images?.[0]?.url} alt={product.name} />
            <h3>{product.name}</h3>
            <p>₹{product.price.toLocaleString()}</p>
            {product.comparePrice > product.price && (
              <span className="line-through text-muted">₹{product.comparePrice.toLocaleString()}</span>
            )}
            {product.discountPercentage > 0 && <span>{product.discountPercentage}% off</span>}
          </a>
        ))}
      </div>
    </div>
  );
}

export const revalidate = 30;
```

---

## 6. Product detail page  (`src/app/products/[slug]/page.tsx`)

```tsx
import { api } from '@/lib/api';
import { Metadata } from 'next';

export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const product = await api.get(`/products/slug/${params.slug}`).then(r => r.data.data);
  return {
    title: product.seo?.metaTitle || product.name,
    description: product.seo?.metaDescription || product.shortDescription,
    openGraph: { images: [product.images?.[0]?.url] },
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await api.get(`/products/slug/${params.slug}`).then(r => r.data.data);

  return (
    <div>
      <div className="grid grid-cols-2 gap-12">
        {/* Images */}
        <div>
          <img src={product.images?.find((i: any) => i.isMain)?.url || product.images?.[0]?.url} alt={product.name} />
          <div className="flex gap-2 mt-4">
            {product.images?.map((img: any, i: number) => (
              <img key={i} src={img.url} alt={img.alt} className="w-16 h-16 object-cover cursor-pointer" />
            ))}
          </div>
        </div>

        {/* Info */}
        <div>
          <h1>{product.name}</h1>
          <p className="text-2xl font-bold">₹{product.price.toLocaleString()}</p>
          {product.comparePrice > product.price && (
            <p className="line-through">₹{product.comparePrice.toLocaleString()}</p>
          )}
          <p>{product.shortDescription}</p>
          <div dangerouslySetInnerHTML={{ __html: product.description }} />

          {/* Inquiry form */}
          <InquiryForm productId={product._id} productName={product.name} />
        </div>
      </div>
    </div>
  );
}
```

---

## 7. Inquiry / Contact form  (`src/components/InquiryForm.tsx`)

```tsx
'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function InquiryForm({ productId, productName }: { productId: string; productName: string }) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    try {
      await api.post('/orders/inquiry', {
        customer: { name: form.name, email: form.email, phone: form.phone },
        message: form.message,
        items: [{ productName, product: productId, quantity: 1 }],
        type: 'inquiry',
      });
      setStatus('success');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'success') return <p>✅ Thank you! We'll be in touch soon.</p>;

  return (
    <form onSubmit={submit}>
      <input required placeholder="Your Name" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
      <input required type="email" placeholder="Email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
      <input placeholder="Phone" value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
      <textarea placeholder="Message" value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} />
      <button type="submit" disabled={status === 'loading'}>
        {status === 'loading' ? 'Sending...' : 'Send Inquiry'}
      </button>
    </form>
  );
}
```

---

## 8. Site settings (footer, logo, social links)

```tsx
// In your root layout or footer component
import { api } from '@/lib/api';

async function getSettings() {
  const { data } = await api.get('/settings/public');
  return data.data;
}

export default async function Footer() {
  const settings = await getSettings();
  return (
    <footer>
      <p>{settings.site_name}</p>
      <p>{settings.contact_email}</p>
      <p>{settings.contact_phone}</p>
      {settings.social_instagram && <a href={settings.social_instagram}>Instagram</a>}
      {settings.social_facebook && <a href={settings.social_facebook}>Facebook</a>}
    </footer>
  );
}
```

---

## 9. Add to `.env.local` in your Next.js project

```bash
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

For production:
```bash
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
```

---

## 10. Static page (About, Contact)

```tsx
// src/app/about/page.tsx
import { api } from '@/lib/api';

export default async function AboutPage() {
  const page = await api.get('/cms/pages/about').then(r => r.data.data).catch(() => null);

  if (!page?.isPublished) return <div>Page not found</div>;

  return (
    <article>
      <h1>{page.title}</h1>
      <div dangerouslySetInnerHTML={{ __html: page.content }} />
    </article>
  );
}

export async function generateMetadata() {
  const page = await api.get('/cms/pages/about').then(r => r.data.data).catch(() => ({}));
  return { title: page.metaTitle || page.title, description: page.metaDescription };
}
```
