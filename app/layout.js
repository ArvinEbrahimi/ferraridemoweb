import "@fontsource/barlow-condensed/latin-700-italic.css";
import "@fontsource/barlow-condensed/latin-800-italic.css";
import "@fontsource/dm-sans/latin-400.css";
import "@fontsource/dm-sans/latin-600.css";
import "@fontsource/dm-sans/latin-700.css";
import "./globals.css";
import "./exhibition.css";

export const metadata = {
  title: "ROSSO | Ferrari — The Art of Speed",
  description: "An independent Ferrari experience. Discover LaFerrari, Scuderia Ferrari and four icons from Maranello.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
