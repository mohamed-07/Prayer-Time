import Grid from '@mui/material/Grid';
import Divider from '@mui/material/Divider';
import Stack from '@mui/material/Stack';
import PrayerCard from './PrayerCard';
import InputLabel from '@mui/material/InputLabel';
import MenuItem from '@mui/material/MenuItem';
import FormControl from '@mui/material/FormControl';
import Select from '@mui/material/Select';
import CircularProgress from '@mui/material/CircularProgress';
import Alert from '@mui/material/Alert';
import axios from 'axios';
import moment from 'moment';
import "moment/dist/locale/ar-dz";
import { useEffect, useState } from 'react';

moment.locale('ar-dz');

const availableCities = [
    { displayName: "الشلف", apiName: "Chlef", country: "DZ" },
    { displayName: "مكة المكرمة", apiName: "Makkah al Mukarramah", country: "SA" },
    { displayName: "الجزائر", apiName: "Algiers", country: "DZ" },
];

const prayersArray = [
    { key: "Fajr", displayName: "الفجر" },
    { key: "Dhuhr", displayName: "الظهر" },
    { key: "Asr", displayName: "العصر" },
    { key: "Maghrib", displayName: "المغرب" },
    { key: "Isha", displayName: "العشاء" },
];

export default function MainContent() {
    const [today, setToday] = useState("");
    const [city, setCity] = useState(availableCities[0]);
    const [nextPrayerIndex, setNextPrayerIndex] = useState(0);
  const [timings, setTimings] = useState({
    "Fajr": "04:50",
    "Dhuhr": "12:57",
    "Asr": "16:39",
    "Maghrib": "19:32",
    "Isha": "20:58",
    });
    const [remainingTime, setRemainingTime] = useState("");
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");

  useEffect(() => {
      const controller = new AbortController();

      async function getTimings() {
        setIsLoading(true);
        setError("");

        try {
          const response = await axios.get(
            "https://api.aladhan.com/v1/timingsByCity",
            {
              params: { country: city.country, city: city.apiName },
              signal: controller.signal,
            },
          );
          setTimings(response.data.data.timings);
        } catch (requestError) {
          if (!axios.isCancel(requestError) && requestError.name !== "CanceledError") {
            setError("تعذر تحميل مواقيت الصلاة. تحقق من اتصال الإنترنت وحاول مرة أخرى.");
          }
        } finally {
          if (!controller.signal.aborted) {
            setIsLoading(false);
          }
      }
      }

      getTimings();
      return () => controller.abort();
    }, [city]);

    useEffect(() => {
      function updatePrayerCountdown() {
        const now = moment();
        setToday(now.format("D MMMM YYYY | h:mm:ss"));

        let nextIndex = 0;
        let nextPrayerTime = null;

        for (let index = 0; index < prayersArray.length; index += 1) {
          const prayerTime = moment(timings[prayersArray[index].key], "HH:mm");
          if (prayerTime.isAfter(now)) {
            nextIndex = index;
            nextPrayerTime = prayerTime;
            break;
          }
        }

        if (!nextPrayerTime) {
          nextIndex = 0;
          nextPrayerTime = moment(timings.Fajr, "HH:mm").add(1, "day");
        }

        setNextPrayerIndex(nextIndex);
        const duration = moment.duration(nextPrayerTime.diff(now));
        const hours = String(Math.floor(duration.asHours())).padStart(2, "0");
        const minutes = String(duration.minutes()).padStart(2, "0");
        const seconds = String(duration.seconds()).padStart(2, "0");
        setRemainingTime(`${hours}:${minutes}:${seconds}`);
      }

      updatePrayerCountdown();
      const interval = window.setInterval(updatePrayerCountdown, 1000);
      return () => window.clearInterval(interval);
    }, [timings]);

    const handleCityChange = (event) => {
      const cityObject = availableCities.find(
        (availableCity) => availableCity.apiName === event.target.value,
      );
      if (cityObject) setCity(cityObject);
    };

  return (
    <>
      <Grid container spacing={2} alignItems="center">
      <Grid size={{ xs: 12, md: 6 }}>
        <div>
            <h2>{today}</h2>
            <h1> مواقيت الصلاة {city.displayName}</h1>
        </div>
    </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <div>
            <h2>متبقي على صلاة {prayersArray[nextPrayerIndex].displayName}</h2>
            <h1>{remainingTime}</h1>
        </div>
    </Grid>
    </Grid>
    <Divider style={{borderColor:'white',opacity:'0.2'}} />
      {error && (
        <Alert severity="error" sx={{ mt: 3, direction: "rtl" }}>
          {error}
        </Alert>
      )}
      {isLoading ? (
        <Stack alignItems="center" sx={{ my: 4 }}>
          <CircularProgress color="inherit" aria-label="جار تحميل مواقيت الصلاة" />
        </Stack>
      ) : (
      <Stack direction={{ xs: "column", sm: "row" }} flexWrap="wrap" spacing={2} justifyContent="space-around" sx={{ mt: 3 }}>
        <PrayerCard name="الفجر" time={timings.Fajr} isNext={nextPrayerIndex === 0}/>
        <PrayerCard name="الظهر" time={timings.Dhuhr} isNext ={nextPrayerIndex === 1}/>
        <PrayerCard name="العصر" time={timings.Asr} isNext ={nextPrayerIndex === 2}/>
        <PrayerCard name="المغرب" time={timings.Maghrib} isNext ={nextPrayerIndex === 3}/>
        <PrayerCard name="العشاء" time={timings.Isha} isNext ={nextPrayerIndex === 4}/>
    </Stack>
      )}
      <Stack direction='row' justifyContent={'center'} sx={{ mt: 3 }}>
            <FormControl sx={{ width: { xs: "80%", sm: "40%", md: "20%" } }}>
        <InputLabel id="demo-simple-select-label">
            <span style={{color:"white"}}>المدينة</span>
        </InputLabel>
        <Select
          dir='ltr'
          style={{color:"white"}}
          labelId="demo-simple-select-label"
          id="demo-simple-select"
          value={city.apiName}
          label="المدينة"
          onChange={handleCityChange}
        >
          {availableCities.map((availableCity) =>{
            return (
              <MenuItem 
                  key={availableCity.apiName}
                  value={availableCity.apiName}>
                  {availableCity.displayName}
              </MenuItem>
            )
          })}
        </Select>
      </FormControl>
    </Stack>
    {/* END SELECT CITY */}
    </>
  )
}
