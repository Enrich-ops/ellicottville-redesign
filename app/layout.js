import './globals.css';
import Analytics from './components/Analytics';

export const metadata = {
  metadataBase: new URL('https://ellicottvillerental.com'),
  title: 'The Maples | Ellicottville Vacation Rental',
  description: 'A private 8-acre Ellicottville retreat for groups up to 12 with pond, hot tub, fireplace, and room to gather.'
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}<Analytics /></body></html>;
}
