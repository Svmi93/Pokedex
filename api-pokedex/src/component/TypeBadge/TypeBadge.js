import React from 'react';
import { TYPE_META } from '../../data/pokemonConstants';

export default function TypeBadge({ typeKey, size = 'md' }) {
  const meta = TYPE_META[typeKey] || {
    fr: typeKey,
    color: '#64748b',
    text: '#ffffff',
  };

  return (
    <span
      className={`type-badge type-badge--${size}`}
      style={{
        backgroundColor: meta.color,
        color: meta.text,
      }}
    >
      {meta.fr}
    </span>
  );
}
