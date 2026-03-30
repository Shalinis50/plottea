import "./globals.css";

export const metadata = {
  title: "PlotTea",
  description: "Spoiler-safe AI reading companion for BookTok readers."
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
