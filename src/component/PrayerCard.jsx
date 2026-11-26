import Card from '@mui/material/Card';
import { MoonStar, Sun, SunMedium, Sunrise, Sunset } from 'lucide-react';

const prayerIcons = {
  الفجر: Sunrise,
  الظهر: Sun,
  العصر: SunMedium,
  المغرب: Sunset,
  العشاء: MoonStar,
};

export default function PrayerCard({ name, time, isNext, status }) {
  const statusLabel = status === 'completed' ? 'أتمت' : status === 'next' ? 'القادمة' : 'قادمة';
  const PrayerIcon = prayerIcons[name];

  return (
    <Card
      className={`prayer-card prayer-card-${status}`}
      elevation={0}
      sx={isNext ? {
        backgroundColor: '#dfc891',
        borderColor: '#cdb272',
        color: '#000',
        '& h2, & .prayer-time': {
          color: '#000',
          opacity: 1,
          visibility: 'visible',
        },
        '& .prayer-icon': {
          color: '#082a24',
          backgroundColor: 'rgba(8, 42, 36, 0.08)',
        },
        '& .next-pill': {
          color: '#fff',
          backgroundColor: '#0d3a31',
        },
      } : undefined}
    >
      <div className="prayer-card__top">
        <span className="prayer-icon" aria-hidden="true">
          <PrayerIcon size={20} strokeWidth={1.75} />
        </span>
        {isNext && <span className="next-pill">{statusLabel}</span>}
        {!isNext && <span className="status-label">{statusLabel}</span>}
      </div>
      <h2 style={isNext ? { color: '#000', opacity: 1, visibility: 'visible' } : undefined}>
        {name}
      </h2>
      <time
        className="prayer-time"
        dateTime={time}
        style={isNext ? { color: '#000', opacity: 1, visibility: 'visible' } : undefined}
      >
        {time}
      </time>
    </Card>
  );
}
