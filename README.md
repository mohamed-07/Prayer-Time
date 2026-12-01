# Prayer Time | مواقيت الصلاة

<div dir="rtl">

تطبيق ويب حديث ومتكيف لعرض مواقيت الصلاة اليومية باللغة العربية، مع عد تنازلي للصلاة القادمة، وإمكانية اختيار المدينة والتبديل بين الوضع الداكن والفاتح.

</div>

## Overview

**Prayer Time** is a responsive React application that retrieves accurate daily prayer times for selected cities using the Aladhan API. It presents Gregorian and Hijri dates, displays the next prayer countdown, identifies completed and upcoming prayers, and includes a Ramadan countdown.

## Live Demo

[View the live application](https://prayer-taiming.netlify.app/)

## Features

- Daily prayer times for Fajr, Dhuhr, Asr, Maghrib, and Isha
- Live countdown to the next prayer
- Gregorian and Hijri date display
- Sunrise time, timezone, and calculation method information
- City selection for Chlef, Algiers, and Makkah
- Estimated Ramadan countdown
- Dark and light themes
- Arabic right-to-left interface
- Loading, error, and no-data states
- Responsive layout for desktop and mobile devices

## Tech Stack

- React 19
- Vite 7
- Material UI 7
- Axios
- Moment.js
- Lucide React
- Aladhan API
- ESLint

## Screenshots

Add an application screenshot to this section when available:

```text
docs/screenshots/prayer-time.png
```

## Getting Started

### Prerequisites

- Node.js 18 or newer
- npm 9 or newer

### Installation

```bash
git clone https://github.com/mohamed-07/Prayer-Time.git
cd Prayer-Time
npm install
```

### Development

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Production Build

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

### Linting

```bash
npm run lint
```

## Available Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Starts the Vite development server |
| `npm run build` | Builds the application for production |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Runs ESLint checks |

## Project Structure

```text
Prayer-Time/
├── public/
├── src/
│   ├── assets/
│   ├── component/
│   │   ├── MainContent.jsx
│   │   └── PrayerCard.jsx
│   ├── App.css
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js
```

## How It Works

1. The application sends a city and country request to the Aladhan API.
2. The returned timings and calendar metadata update the dashboard.
3. Moment.js calculates and updates the live prayer countdown every second.
4. The Hijri date is used to request and estimate the next Ramadan start date.
5. Theme and locale preferences are applied from the application state.

## API

This project uses the public Aladhan API:

- **Prayer timings:** `https://api.aladhan.com/v1/timingsByCity`
- **Hijri-to-Gregorian conversion:** `https://api.aladhan.com/v1/hToG/{day}-{month}-{year}`

An active internet connection is required to receive the latest prayer times and calendar data.

## Browser Support

The application supports modern browsers, including recent versions of:

- Google Chrome
- Microsoft Edge
- Mozilla Firefox
- Safari

## Contributing

Contributions are welcome.

1. Fork the repository.
2. Create a feature branch:

   ```bash
   git checkout -b feature/your-feature-name
   ```

3. Commit your changes with a clear message.
4. Push the branch and open a pull request.

Please keep changes focused and run `npm run lint` and `npm run build` before submitting.

## License

License information has not yet been specified for this project.

## Author

Created and maintained by [mohamed-07](https://github.com/mohamed-07).

## Data Disclaimer

Prayer times are provided for convenience and should be verified against the official local mosque or competent religious authority, especially for Ramadan and Eid dates.
