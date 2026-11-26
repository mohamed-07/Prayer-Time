import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Typography from '@mui/material/Typography';
import prayerImage from '../assets/Islamic Quotes.jpg';

export default function PrayerCard({name, time, isNext}) {
  return (
    <Card sx={{ width: { xs: "100%", sm: 220, md: 260 }, flexShrink: 0 }} style={{ border: isNext ? "3px solid green" : ""}}>
      <CardMedia
        sx={{ height: 140 }}
        image={prayerImage}
        title="عبارة إسلامية"
      />
      <CardContent>
        <h2 style={{ color: isNext ? "green" : "inherit",fontSize:"25px", fontWeight:"bold"}}>
          {name}
        </h2>
        <Typography variant="h1" sx={{ color: 'text.secondary' }}
                    style={{ color: isNext ? "green" : "inherit" }}>
            {time}
        </Typography>
      </CardContent>
    </Card>
  );
}
