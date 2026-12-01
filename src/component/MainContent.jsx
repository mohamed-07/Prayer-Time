import { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import moment from 'moment';
import 'moment/dist/locale/ar-dz';
import 'moment/dist/locale/en-gb';
import FormControl from '@mui/material/FormControl';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import { AlertCircle, Clock3, Compass, MapPin, Moon, MoonStar, Sun, Sunrise } from 'lucide-react';
import PrayerCard from './PrayerCard';

moment.locale('ar-dz');

const cityNames = [
  { ar: 'الشلف', en: 'Chlef', apiName: 'Chlef', country: 'DZ' },
  { ar: 'مكة المكرمة', en: 'Makkah', apiName: 'Makkah al Mukarramah', country: 'SA' },
  { ar: 'الجزائر', en: 'Algiers', apiName: 'Algiers', country: 'DZ' },
];

const prayerNames = [
  { key: 'Fajr', ar: 'الفجر', en: 'Fajr' },
  { key: 'Dhuhr', ar: 'الظهر', en: 'Dhuhr' },
  { key: 'Asr', ar: 'العصر', en: 'Asr' },
  { key: 'Maghrib', ar: 'المغرب', en: 'Maghrib' },
  { key: 'Isha', ar: 'العشاء', en: 'Isha' },
];

const translations = {
  ar: {
    brand: 'مواقيت',
    subtitle: 'أوقات الصلاة',
    today: 'اليوم',
    remainingFor: 'متبقي على صلاة',
    dailySchedule: 'جدول اليوم',
    prayerTimes: 'مواقيت الصلاة',
    loading: 'جار تحميل مواقيت الصلاة',
    sunrise: 'الشروق',
    timezone: 'المنطقة الزمنية',
    method: 'طريقة الحساب',
    ramadanTitle: 'الوقت المتبقي لشهر رمضان المبارك',
    accordingToCalendar: 'بحسب التقويم الهجري',
    startsOn: 'بداية متوقعة في',
    calculating: 'جارٍ حساب الموعد...',
    ramadanError: 'تعذر تحديد موعد رمضان',
    ramadanUnit: 'يوم',
    error: 'تعذر تحميل مواقيت الصلاة. تحقق من اتصال الإنترنت وحاول مرة أخرى.',
    fallbackMethod: 'طريقة حساب افتراضية',
    hijriFallback: 'التاريخ الهجري',
    cityAria: 'اختر المدينة',
    themeToLight: 'تفعيل الوضع الفاتح',
    themeToDark: 'تفعيل الوضع الداكن',
    languageButton: 'EN',
    languageAria: 'Switch to English',
    completed: 'تمت',
    next: 'القادمة',
    upcoming: 'قادمة',
  },
  en: {
    brand: 'Prayer Times',
    subtitle: 'Daily schedule',
    today: 'Today',
    remainingFor: 'Time remaining for',
    dailySchedule: 'Daily schedule',
    prayerTimes: 'Prayer Times',
    loading: 'Loading prayer times',
    sunrise: 'Sunrise',
    timezone: 'Timezone',
    method: 'Calculation Method',
    ramadanTitle: 'Time Remaining Until Ramadan',
    accordingToCalendar: 'According to the Hijri calendar',
    startsOn: 'Expected to begin on',
    calculating: 'Calculating date...',
    ramadanError: 'Unable to determine Ramadan date',
    ramadanUnit: 'days',
    error: 'Unable to load prayer times. Check your internet connection and try again.',
    fallbackMethod: 'Default calculation method',
    hijriFallback: 'Hijri date',
    cityAria: 'Choose city',
    themeToLight: 'Enable light mode',
    themeToDark: 'Enable dark mode',
    languageButton: 'ع',
    languageAria: 'التبديل إلى العربية',
    completed: 'Completed',
    next: 'Next',
    upcoming: 'Upcoming',
  },
};

export default function MainContent({ theme, language, onThemeChange, onLanguageChange }) {
  const labels = translations[language];
  const isArabic = language === 'ar';
  const availableCities = useMemo(
    () => cityNames.map((cityName) => ({
      ...cityName,
      displayName: isArabic ? cityName.ar : cityName.en,
    })),
    [isArabic],
  );
  const prayersArray = useMemo(
    () => prayerNames.map((prayer) => ({
      ...prayer,
      displayName: isArabic ? prayer.ar : prayer.en,
    })),
    [isArabic],
  );
  const [city, setCity] = useState(availableCities[0]);
  const [today, setToday] = useState('');
  const [currentTime, setCurrentTime] = useState('');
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
          method: data.meta?.method?.name || labels.fallbackMethod,
        });
      } catch (requestError) {
        if (!axios.isCancel(requestError) && requestError.name !== 'CanceledError') {
          setError(labels.error);
        }
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    getTimings();
    return () => controller.abort();
  }, [city, labels.error, labels.fallbackMethod, language]);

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
      setToday(
        now
          .locale(isArabic ? 'ar-dz' : 'en-gb')
          .format(isArabic ? 'dddd، D MMMM YYYY' : 'dddd, MMMM D, YYYY'),
      );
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
          isArabic
            ? `${days} يوم، ${ramadanHours}:${ramadanMinutes}:${ramadanSeconds}`
            : `${days} ${labels.ramadanUnit}, ${ramadanHours}:${ramadanMinutes}:${ramadanSeconds}`,
        );
      }
    }

    updatePrayerCountdown();
    const interval = window.setInterval(updatePrayerCountdown, 1000);
    return () => window.clearInterval(interval);
  }, [isArabic, labels.ramadanUnit, prayersArray, ramadanDate, timings]);

  const handleCityChange = (event) => {
    const cityObject = availableCities.find(
      (availableCity) => availableCity.apiName === event.target.value,
    );
    if (cityObject) setCity(cityObject);
  };

  const hijriDate = dateInfo?.hijri
    ? isArabic
      ? `${dateInfo.hijri.day} ${dateInfo.hijri.month?.ar || dateInfo.hijri.month?.en} ${dateInfo.hijri.year} هـ`
      : `${dateInfo.hijri.day} ${dateInfo.hijri.month?.en || dateInfo.hijri.month?.ar} ${dateInfo.hijri.year} AH`
    : labels.hijriFallback;

  const gregorianDate = dateInfo?.gregorian?.date
    ? moment(dateInfo.gregorian.date, 'DD-MM-YYYY')
      .locale(isArabic ? 'ar-dz' : 'en-gb')
      .format(isArabic ? 'dddd، D MMMM YYYY' : 'dddd, MMMM D, YYYY')
    : today;
  const ramadanStartLabel = ramadanDate
    ? moment(ramadanDate, 'DD-MM-YYYY')
      .locale(isArabic ? 'ar-dz' : 'en-gb')
      .format(isArabic ? 'D MMMM YYYY' : 'MMMM D, YYYY')
    : '';
  const selectedCityName = isArabic
    ? city.ar
    : city.en;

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
            <strong>{labels.brand}</strong>
            <span>{labels.subtitle}</span>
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
            <span>{selectedCityName}</span>
          </div>
          <button
            type="button"
            className="icon-button language-button"
            onClick={onLanguageChange}
            aria-label={labels.languageAria}
          >
            {labels.languageButton}
          </button>
          <button
            type="button"
            className="icon-button"
            onClick={onThemeChange}
            aria-label={theme === 'dark' ? labels.themeToLight : labels.themeToDark}
          >
            {theme === "dark" ? (
              <Sun size={18} strokeWidth={1.8} aria-hidden="true" />
            ) : (
              <Moon size={18} strokeWidth={1.8} aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      <section className="hero-grid" aria-label={labels.prayerTimes}>
        <div className="date-panel">
          <p className="eyebrow">{labels.today}</p>
          <h1>{gregorianDate}</h1>
          <p className="hijri-date">{hijriDate}</p>
          <div className="date-divider" />
          <div className="location-line">
            <MapPin size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{selectedCityName}</span>
            <span className="timezone">{calculationInfo.timezone}</span>
          </div>
        </div>

        <div className="countdown-panel">
          <div className="countdown-copy">
            <p>{labels.remainingFor}</p>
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
            <p className="eyebrow">{labels.dailySchedule}</p>
            <h2 id="prayer-heading">{labels.prayerTimes}</h2>
          </div>

          <FormControl size="small" className="city-select">
            <Select
              value={city.apiName}
              onChange={handleCityChange}
              inputProps={{ "aria-label": labels.cityAria }}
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
            aria-label={labels.loading}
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
                prayerKey={prayer.key}
                name={prayer.displayName}
                time={timings[prayer.key]}
                isNext={index === nextPrayerIndex}
                status={getStatus(index)}
                labels={labels}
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
            <p>{labels.sunrise}</p>
            <strong>{timings.Sunrise}</strong>
          </div>
        </div>
        <div>
          <span className="detail-icon" aria-hidden="true">
            <Clock3 size={18} strokeWidth={1.8} />
          </span>
          <div>
            <p>{labels.timezone}</p>
            <strong>{calculationInfo.timezone}</strong>
          </div>
        </div>
        <div className="method-detail">
          <span className="detail-icon" aria-hidden="true">
            <Compass size={18} strokeWidth={1.8} />
          </span>
          <div>
            <p>{labels.method}</p>
            <strong>{calculationInfo.method}</strong>
          </div>
        </div>
      </section>

      <section className="ramadan-panel" aria-label={labels.ramadanTitle}>
        <div className="ramadan-heading">
          <span className="ramadan-icon" aria-hidden="true">
            <MoonStar size={21} strokeWidth={1.7} />
          </span>
          <div>
            <h2>{labels.ramadanTitle}</h2>
            <p>
              {ramadanStatus === "ready"
                ? `${labels.startsOn} ${ramadanStartLabel}`
                : labels.accordingToCalendar}
            </p>
          </div>
        </div>
        <p className="ramadan-time" aria-live="off">
          {ramadanStatus === "loading"
            ? labels.calculating
            : ramadanStatus === "error"
              ? labels.ramadanError
              : ramadanRemaining}
        </p>
      </section>
    </main>
  );
}
