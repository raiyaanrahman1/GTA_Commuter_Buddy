import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ColorSchemeScript, MantineProvider, mantineHtmlProps } from "@mantine/core";
import { Navbar } from "@/components/Navbar/Navbar";
import { appTheme } from "./theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GTA CommuterBuddy",
  description:
    "Find the fastest mix of Highway 407 ETR and toll-free roads in the Greater Toronto Area that fits your exact trip budget.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      {...mantineHtmlProps}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <meta name="color-scheme" content="dark light" />
        <ColorSchemeScript defaultColorScheme="dark" />
      </head>
      <body className="min-h-dvh flex flex-col bg-app-backdrop text-ink">
        <MantineProvider theme={appTheme} defaultColorScheme="dark">
          <Navbar />
          <div className="flex-1 flex flex-col">
            {children}
          </div>
        </MantineProvider>
      </body>
    </html>
  );
}
