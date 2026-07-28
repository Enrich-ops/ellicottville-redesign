import './globals.css';

export const metadata = {
  title: 'The Maples | Ellicottville Luxury Rental',
  description: 'A private 8-acre Ellicottville retreat for groups up to 12 with pond, hot tub, fireplace, and room to gather.'
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
