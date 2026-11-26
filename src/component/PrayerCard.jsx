import Card from '@mui/material/Card';

const prayerIcons = {
  الفجر: '◒',
  الظهر: '☀',
  العصر: '◐',
  المغرب: '◡',
  العشاء: '☾',
};

export default function PrayerCard({ name, time, isNext, status }) {
  const statusLabel = status === 'completed' ? 'أتمت' : status === 'next' ? 'القادمة' : 'قادمة';

  return (
    <Card className={`prayer-card prayer-card-${status}`} elevation={0}>
      <div className="prayer-card__top">
        <span className="prayer-icon" aria-hidden="true">{prayerIcons[name]}</span>
        {isNext && <span className="next-pill">{statusLabel}</span>}
        {!isNext && <span className="status-label">{statusLabel}</span>}
      </div>
      <h2>{name}</h2>
      <time className="prayer-time" dateTime={time}>{time}</time>
    </Card>
  );
}
