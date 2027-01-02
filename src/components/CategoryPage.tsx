import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PRODUCTS, type Product } from '@/data/products';
import ProductGrid from './ProductGrid';

export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export default function CategoryPage({ search, onAdd }: { search: string; onAdd: (p: Product) => void }) {
  const { name } = useParams();
  const navigate = useNavigate();
  const category = PRODUCTS.find((p) => slug(p.category) === name)?.category;

  useEffect(() => {
    if (category) document.title = `${category} in Daska | Apna Daska Mart`;
  }, [category]);

  return (
    <div className="pt-36">
      <ProductGrid
        search={search}
        activeCategory={category ?? 'All'}
        onAdd={onAdd}
        onCategory={(c) => navigate(c === 'All' ? '/' : `/category/${slug(c)}`)}
      />
    </div>
  );
}
