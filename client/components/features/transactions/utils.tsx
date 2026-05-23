'use client';

import Link from 'next/link';

export function dateStr(d: string) {
  return new Date(d).toLocaleDateString('tr-TR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function renderProducts(items: any[] | undefined) {
  if (!items || items.length === 0) return <span className="text-muted-foreground">—</span>;

  const first = items[0];
  const name =
    'bulkProduct' in first && first.bulkProduct
      ? `${first.bulkProduct.brand} ${first.bulkProduct.model}`
      : 'singleDevice' in first && first.singleDevice?.name
        ? first.singleDevice.name
        : '—';

  const href =
    'bulkProduct' in first && first.bulkProduct
      ? `/devices?search=${first.bulkProduct.barcode}`
      : 'singleDevice' in first && first.singleDevice && first.singleDevice.id
        ? `/devices/${first.singleDevice.id}`
        : null;

  const content =
    items.length > 1 ? (
      <div className="flex flex-col">
        <span className="text-sm font-medium truncate max-w-[180px]">{name}</span>
        <span className="text-[10px] text-muted-foreground">ve {items.length - 1} ürün daha</span>
      </div>
    ) : (
      <span className="text-sm font-medium truncate max-w-[180px] block">{name}</span>
    );

  if (href) {
    return (
      <Link href={href} className="hover:text-primary transition-colors cursor-pointer">
        {content}
      </Link>
    );
  }

  return content;
}
