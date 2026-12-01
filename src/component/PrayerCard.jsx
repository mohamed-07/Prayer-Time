import { MoonStarIcon, SunIcon, SunMediumIcon, SunriseIcon, SunsetIcon } from './Icons';

const prayerIcons = {
  Fajr: SunriseIcon,
  Dhuhr: SunIcon,
  Asr: SunMediumIcon,
  Maghrib: SunsetIcon,
  Isha: MoonStarIcon,
};

export default function PrayerCard({ prayerKey, name, time, isNext, status, labels }) {
  const statusLabel =
    status === 'completed' ? labels.completed : status === 'next' ? labels.next : labels.upcoming;
  const PrayerIcon = prayerIcons[prayerKey];

  return (
    <article
      className={`prayer-card prayer-card-${status}`}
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
    </article>
  );
}
