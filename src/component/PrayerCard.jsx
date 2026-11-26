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
    <Card className={`prayer-card prayer-card-${status}`} elevation={0}>
      <div className="prayer-card__top">
        <span className="prayer-icon" aria-hidden="true">
          <PrayerIcon size={20} strokeWidth={1.75} />
        </span>
        {isNext && <span className="next-pill">{statusLabel}</span>}
        {!isNext && <span className="status-label">{statusLabel}</span>}
      </div>
      <h2>{name}</h2>
      <time className="prayer-time" dateTime={time}>{time}</time>
    </Card>
  );
}
