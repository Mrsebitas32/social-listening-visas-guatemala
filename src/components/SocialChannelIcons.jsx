import React, { useId } from 'react';
import { Globe, MessageCircle, Newspaper } from 'lucide-react';

export const CHANNEL_BRAND_COLORS = {
  Noticias: '#662B81',
  'X (Twitter)': '#111827',
  TikTok: '#00B8A9',
  'YouTube/Videos': '#DC2626',
  'Blogs/Web': '#D97706',
  'Otras redes': '#4F46E5',
  Facebook: '#1877F2',
  Instagram: '#E1306C',
};

export function getChannelColor(platform = '') {
  return CHANNEL_BRAND_COLORS[platform] || '#662B81';
}

export const EMOTION_FACES = {
  joy: { label: 'Alegría', emoji: '😄', polarity: 'positive' },
  anticipation: { label: 'Expectativa', emoji: '🤩', polarity: 'positive' },
  trust: { label: 'Confianza', emoji: '🤝', polarity: 'positive' },
  surprise: { label: 'Sorpresa', emoji: '😮', polarity: 'positive' },
  anger: { label: 'Enojo', emoji: '😠', polarity: 'negative' },
  disgust: { label: 'Rechazo', emoji: '🤢', polarity: 'negative' },
  distrust: { label: 'Desconfianza', emoji: '🤨', polarity: 'negative' },
  fear: { label: 'Preocupación', emoji: '😨', polarity: 'negative' },
  sadness: { label: 'Tristeza', emoji: '😢', polarity: 'negative' },
  irony: { label: 'Ironía', emoji: '😏', polarity: 'negative' },
};

export function getEmotionFace(key = '', fallback = '') {
  return EMOTION_FACES[key] || { label: fallback || key, emoji: '🙂', polarity: 'negative' };
}

/**
 * Íconos SVG oficiales a color (estándar Siero / Brum) para cada plataforma digital.
 */
export function SocialChannelIcon({
  platform = '',
  className = 'h-4 w-4',
  brandColor = true,
  color,
}) {
  const gradId = useId();
  const key = String(platform).toLowerCase();

  if (key.includes('facebook')) {
    const fill = color || (brandColor ? '#1877F2' : 'currentColor');
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Facebook">
        <path
          fill={fill}
          d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.62H6.61v3.56h3.07V22h3.68v-9.12h3.06l.46-3.56h-3.52V7.05c0-1.05.28-1.73 1.76-1.73Z"
        />
      </svg>
    );
  }

  if (key.includes('instagram')) {
    const stroke = color || (brandColor ? `url(#${gradId})` : 'currentColor');
    const dotFill = color || (brandColor ? '#E1306C' : 'currentColor');
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="Instagram">
        {!color && brandColor && (
          <defs>
            <linearGradient id={gradId} x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FCAF45" />
              <stop offset="50%" stopColor="#E1306C" />
              <stop offset="100%" stopColor="#833AB4" />
            </linearGradient>
          </defs>
        )}
        <rect x="2.75" y="2.75" width="18.5" height="18.5" rx="5.25" stroke={stroke} strokeWidth="2.1" />
        <circle cx="12" cy="12" r="4.1" stroke={stroke} strokeWidth="2.1" />
        <circle cx="17.3" cy="6.7" r="1.2" fill={dotFill} />
      </svg>
    );
  }

  if (key.includes('tiktok')) {
    return (
      <svg viewBox="0 0 24 24" fill="none" className={className} aria-label="TikTok">
        {!color && brandColor && (
          <>
            <path
              fill="#25F4EE"
              d="M18.6 6.2a4.6 4.6 0 0 1-3.5-4h-.7v13.2a2.75 2.75 0 1 1-2-2.64V9.3a6.1 6.1 0 0 0-.8-.05 6.15 6.15 0 1 0 6.15 6.15V8.7a7.9 7.9 0 0 0 4.55 1.44V6.8a4.5 4.5 0 0 1-3.7-.6Z"
              opacity="0.85"
              transform="translate(-0.7, -0.5)"
            />
            <path
              fill="#FE2C55"
              d="M18.6 6.2a4.6 4.6 0 0 1-3.5-4h-.7v13.2a2.75 2.75 0 1 1-2-2.64V9.3a6.1 6.1 0 0 0-.8-.05 6.15 6.15 0 1 0 6.15 6.15V8.7a7.9 7.9 0 0 0 4.55 1.44V6.8a4.5 4.5 0 0 1-3.7-.6Z"
              opacity="0.85"
              transform="translate(0.7, 0.5)"
            />
          </>
        )}
        <path
          fill={color || (brandColor ? '#0F766E' : 'currentColor')}
          d="M18.6 6.2a4.6 4.6 0 0 1-3.5-4h-3.1v13.2a2.75 2.75 0 1 1-2-2.64V9.3a6.1 6.1 0 0 0-.8-.05 6.15 6.15 0 1 0 6.15 6.15V8.7a7.9 7.9 0 0 0 4.55 1.44V6.8a4.5 4.5 0 0 1-1.3-.6Z"
        />
      </svg>
    );
  }

  if (key === 'x' || key.includes('twitter') || key.startsWith('x ')) {
    const fill = color || 'currentColor';
    return (
      <svg
        viewBox="0 0 24 24"
        fill={fill}
        className={`${className} ${!color && brandColor ? 'text-slate-900 dark:text-white' : ''}`}
        aria-label="X (Twitter)"
      >
        <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
      </svg>
    );
  }

  if (key.includes('youtube') || key.includes('video')) {
    const fill = color || (brandColor ? '#DC2626' : 'currentColor');
    return (
      <svg viewBox="0 0 24 24" fill={fill} className={className} aria-label="YouTube / Videos">
        <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2 31.4 31.4 0 0 0 0 12a31.4 31.4 0 0 0 .5 5.8 3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1c.4-1.9.5-3.8.5-5.8s-.1-3.9-.5-5.8zM9.6 15.6V8.4l6.3 3.6-6.3 3.6z" />
      </svg>
    );
  }

  if (key.includes('notic') || key.includes('news')) {
    return (
      <Newspaper
        className={className}
        style={color ? { color } : brandColor ? { color: '#662B81' } : undefined}
        aria-label="Noticias"
      />
    );
  }

  if (key.includes('blog') || key.includes('web')) {
    return (
      <Globe
        className={className}
        style={color ? { color } : brandColor ? { color: '#D97706' } : undefined}
        aria-label="Blogs y Web"
      />
    );
  }

  return (
    <MessageCircle
      className={className}
      style={color ? { color } : brandColor ? { color: '#4F46E5' } : undefined}
      aria-label="Otras redes"
    />
  );
}
