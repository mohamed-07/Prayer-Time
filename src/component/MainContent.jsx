import { useEffect, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import 'moment/dist/locale/ar-dz';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { AlertCircle, Clock3, Compass, MapPin, Moon, MoonStar, Sun, Sunrise } from 'lucide-react';
import PrayerCard from './PrayerCard';

moment.locale('ar-dz');

const availableCities = [
  { displayName: 'الشلف', apiName: 'Chlef', country: 'DZ' },
  { displayName: 'مكة المكرمة', apiName: 'Makkah al Mukarramah', country: 'SA' },
  { displayName: 'الجزائر', apiName: 'Algiers', country: 'DZ' },
];

const prayersArray = [
  { key: 'Fajr', displayName: 'الفجر' },
  { key: 'Dhuhr', displayName: 'الظهر' },
  { key: 'Asr', displayName: 'العصر' },
  { key: 'Maghrib', displayName: 'المغرب' },
  { key: 'Isha', displayName: 'العشاء' },
];

export default function MainContent({ theme, onThemeChange }) {
  const [today, setToday] = useState('');
  const [currentTime, setCurrentTime] = useState('');
  const [city, setCity] = useState(availableCities[0]);
  const [nextPrayerIndex, setNextPrayerIndex] = useState(0);
  const [timings, setTimings] = useState({
    Fajr: '04:50',
    Sunrise: '06:12',
    Dhuhr: '12:57',
    Asr: '16:39',
    Maghrib: '19:32',
    Isha: '20:58',
  });
  const [dateInfo, setDateInfo] = useState(null);
  const [calculationInfo, setCalculationInfo] = useState({
    timezone: 'Africa/Algiers',
    method: 'Algerian Ministry of Religious Affairs',
  });
  const [remainingTime, setRemainingTime] = useState('');
  const [ramadanDate, setRamadanDate] = useState('');
  const [ramadanRemaining, setRamadanRemaining] = useState('');
  const [ramadanStatus, setRamadanStatus] = useState('loading');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const hijriYear = Number(dateInfo?.hijri?.year);
  const hijriMonth = Number(dateInfo?.hijri?.month?.number);

  useEffect(() => {
    const controller = new AbortController();

    async function getTimings() {
      setIsLoading(true);
      setError('');

      try {
        const response = await axios.get('https://api.aladhan.com/v1/timingsByCity', {
          params: { country: city.country, city: city.apiName },
          signal: controller.signal,
        });
        const data = response.data.data;
        setTimings(data.timings);
        setDateInfo(data.date);
        setCalculationInfo({
          timezone: data.meta?.timezone || '—',
          method: data.meta?.method?.name || 'طريقة حساب افتراضية',
        });
      } catch (requestError) {
        if (!axios.isCancel(requestError) && requestError.name !== 'CanceledError') {
          setError('تعذر تحميل مواقيت الصلاة. تحقق من اتصال الإنترنت وحاول مرة أخرى.');
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    getTimings();
    return () => controller.abort();
  }, [city]);

  useEffect(() => {
    if (!hijriYear || !hijriMonth) return undefined;

    const controller = new AbortController();
    const ramadanYear = hijriMonth >= 9 ? hijriYear + 1 : hijriYear;

    async function getRamadanDate() {
      setRamadanStatus('loading');
      setRamadanDate('');

      try {
        const response = await axios.get(
          `https://api.aladhan.com/v1/hToG/1-9-${ramadanYear}`,
          { signal: controller.signal },
        );
        const convertedDate = response.data?.data?.gregorian?.date;
        if (!convertedDate) {
          throw new Error('Ramadan date was missing from the calendar response.');
        }
        setRamadanDate(convertedDate);
        setRamadanStatus('ready');
      } catch (requestError) {
        if (!axios.isCancel(requestError) && requestError.name !== 'CanceledError') {
          setRamadanStatus('error');
        }
      }
    }

    getRamadanDate();
    return () => controller.abort();
  }, [hijriMonth, hijriYear]);

  useEffect(() => {
    function updatePrayerCountdown() {
      const now = moment();
      setToday(now.locale('ar-dz').format('dddd، D MMMM YYYY'));
      setCurrentTime(now.format('HH:mm:ss'));

      let nextIndex = 0;
      let nextPrayerTime = null;

      for (let index = 0; index < prayersArray.length; index += 1) {
        const prayerTime = moment(timings[prayersArray[index].key], 'HH:mm');
        if (prayerTime.isAfter(now)) {
          nextIndex = index;
          nextPrayerTime = prayerTime;
          break;
        }
      }

      if (!nextPrayerTime) {
        nextPrayerTime = moment(timings.Fajr, 'HH:mm').add(1, 'day');
      }

      setNextPrayerIndex(nextIndex);
      const duration = moment.duration(nextPrayerTime.diff(now));
      const hours = String(Math.floor(duration.asHours())).padStart(2, '0');
      const minutes = String(duration.minutes()).padStart(2, '0');
      const seconds = String(duration.seconds()).padStart(2, '0');
      setRemainingTime(`${hours}:${minutes}:${seconds}`);

      if (ramadanDate) {
        const ramadanStart = moment(ramadanDate, 'DD-MM-YYYY').startOf('day');
        const ramadanDuration = moment.duration(Math.max(0, ramadanStart.diff(now)));
        const days = Math.floor(ramadanDuration.asDays());
        const ramadanHours = String(ramadanDuration.hours()).padStart(2, '0');
        const ramadanMinutes = String(ramadanDuration.minutes()).padStart(2, '0');
        const ramadanSeconds = String(ramadanDuration.seconds()).padStart(2, '0');
        setRamadanRemaining(
          `${days} يوم، ${ramadanHours}:${ramadanMinutes}:${ramadanSeconds}`,
        );
      }
    }

    updatePrayerCountdown();
    const interval = window.setInterval(updatePrayerCountdown, 1000);
    return () => window.clearInterval(interval);
  }, [ramadanDate, timings]);

  const handleCityChange = (event) => {
    const cityObject = availableCities.find(
      (availableCity) => availableCity.apiName === event.target.value,
    );
    if (cityObject) setCity(cityObject);
  };

  const hijriDate = dateInfo?.hijri
    ? `${dateInfo.hijri.day} ${dateInfo.hijri.month?.ar || dateInfo.hijri.month?.en} ${dateInfo.hijri.year} هـ`
    : 'التاريخ الهجري';

  const gregorianDate = dateInfo?.gregorian?.date
    ? moment(dateInfo.gregorian.date, 'DD-MM-YYYY')
      .locale('ar-dz')
      .format('dddd، D MMMM YYYY')
    : today;
  const ramadanStartLabel = ramadanDate
    ? moment(ramadanDate, 'DD-MM-YYYY').locale('ar-dz').format('D MMMM YYYY')
    : '';

  const getStatus = (index) => {
    const now = moment();
    const ishaTime = moment(timings.Isha, 'HH:mm');
    if (now.isSameOrAfter(ishaTime) && nextPrayerIndex === 0) {
      return index === 0 ? 'next' : 'completed';
    }
    if (index < nextPrayerIndex) return 'completed';
    if (index === nextPrayerIndex) return 'next';
    return 'upcoming';
  };

  return (
    <main className="dashboard">
      <header className="topbar">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <MoonStar size={23} strokeWidth={1.6} />
          </div>
          <div>
            <strong>مواقيت</strong>
            <span>أوقات الصلاة</span>
          </div>
        </div>

        <div className="header-actions">
          <div className="current-time">
            <Clock3 size={16} strokeWidth={1.8} aria-hidden="true" />
            <time dir="ltr" aria-label="الوقت الآن">
              {currentTime}
            </time>
          </div>
          <div className="location-chip">
            <span className="location-dot" aria-hidden="true" />
            <span>{city.displayName}</span>
          </div>
          <button
            type="button"
            className="icon-button"
            onClick={onThemeChange}
            aria-label={
              theme === "dark" ? "تفعيل الوضع الفاتح" : "تفعيل الوضع الداكن"
            }
          >
            {theme === "dark" ? (
              <Sun size={18} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Moon size={18} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <section className="hero-grid" aria-label="ملخص مواقيت اليوم">
        <div className="date-panel">
          <p className="eyebrow">اليوم</p>
          <h1>{gregorianDate}</h1>
          <p className="hijri-date">{hijriDate}</p>
          <div className="date-divider" />
          <div className="location-line">
            <MapPin size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{city.displayName}</span>
            <span className="timezone">{calculationInfo.timezone}</span>
          </div>
        </div>

        <div className="countdown-panel">
          <div className="countdown-copy">
            <p>متبقي على صلاة</p>
            <h2>{prayersArray[nextPrayerIndex].displayName}</h2>
          </div>
          <time className="countdown-time" aria-live="polite">
            {remainingTime}
          </time>
        </div>
      </section>

      {error && (
        <div className="error-banner" role="alert">
          <AlertCircle size={20} strokeWidth={1.8} aria-hidden="true" />
          <p>{error}</p>
        </div>
      )}

      <section className="prayer-section" aria-labelledby="prayer-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">جدول اليوم</p>
            <h2 id="prayer-heading">مواقيت الصلاة</h2>
          </div>

          <FormControl size="small" className="city-select">
            <Select
              value={city.apiName}
              onChange={handleCityChange}
              inputProps={{ "aria-label": "اختر المدينة" }}
              MenuProps={{ disableScrollLock: true }}
            >
              {availableCities.map((availableCity) => (
                <MenuItem
                  key={availableCity.apiName}
                  value={availableCity.apiName}
                >
                  {availableCity.displayName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </div>

        {isLoading ? (
          <div
            className="prayer-grid"
            aria-label="جار تحميل مواقيت الصلاة"
            aria-busy="true"
          >
            {prayersArray.map((prayer) => (
              <div className="prayer-skeleton" key={prayer.key} />
            ))}
          </div>
        ) : (
          <div className="prayer-grid">
            {prayersArray.map((prayer, index) => (
              <PrayerCard
                key={prayer.key}
                name={prayer.displayName}
                time={timings[prayer.key]}
                isNext={index === nextPrayerIndex}
                status={getStatus(index)}
              />
            ))}
          </div>
        )}
      </section>

      <section className="details-strip" aria-label="معلومات إضافية">
        <div>
          <span className="detail-icon" aria-hidden="true">
            <Sunrise size={18} strokeWidth={1.8} />
          </span>
          <div>
            <p>الشروق</p>
            <strong>{timings.Sunrise}</strong>
          </div>
        </div>
        <div>
          <span className="detail-icon" aria-hidden="true">
            <Clock3 size={18} strokeWidth={1.8} />
          </span>
          <div>
            <p>المنطقة الزمنية</p>
            <strong>{calculationInfo.timezone}</strong>
          </div>
        </div>
        <div className="method-detail">
          <span className="detail-icon" aria-hidden="true">
            <Compass size={18} strokeWidth={1.8} />
          </span>
          <div>
            <p>طريقة الحساب</p>
            <strong>{calculationInfo.method}</strong>
          </div>
        </div>
      </section>

      <section className="ramadan-panel" aria-label="العد التنازلي لشهر رمضان">
        <div className="ramadan-heading">
          <span className="ramadan-icon" aria-hidden="true">
            <MoonStar size={21} strokeWidth={1.7} />
          </span>
          <div>
            <h2>الوقت المتبقي لشهر رمضان المبارك</h2>
            <p>
              {ramadanStatus === "ready"
                ? `بداية متوقعة في ${ramadanStartLabel}`
                : "بحسب التقويم الهجري"}
            </p>
          </div>
        </div>
        <p className="ramadan-time" aria-live="off">
          {ramadanStatus === "loading"
            ? "جارٍ حساب الموعد..."
            : ramadanStatus === "error"
              ? "تعذر تحديد موعد رمضان"
              : ramadanRemaining}
        </p>
      </section>
    </main>
  );
}
