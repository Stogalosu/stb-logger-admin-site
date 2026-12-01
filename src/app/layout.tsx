import type { Metadata } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  navigationMenuTriggerStyle
} from "@/components/ui/navigation-menu";
import Link from "next/link";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toast";

const inter = Inter({subsets:['latin'],variable:'--font-sans'});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "STB Logger Admin Site",
  description: "A site to manage STB Logger lines.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("h-full", "antialiased", geistSans.variable, geistMono.variable, "font-sans", inter.variable)}
    >
      <body className="h-full flex flex-col overflow-hidden" suppressHydrationWarning>
        <ThemeProvider
            attribute="class"
            defaultTheme="system"
            enableSystem
            disableTransitionOnChange
        >
          <header className="sticky top-0 z-50 flex items-center w-full bg-background border-b h-14 p-6">
            <NavigationMenu>
              <NavigationMenuList>
                <NavigationMenuItem>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()} render={<Link href="/">Dashboard</Link>} />
                </NavigationMenuItem>
                {/*<NavigationMenuItem>*/}
                {/*  <NavigationMenuLink className={navigationMenuTriggerStyle()} render={<Link href="/edit">Edit</Link>} />*/}
                {/*</NavigationMenuItem>*/}
                <NavigationMenuItem>
                  <NavigationMenuLink className={navigationMenuTriggerStyle()} render={<Link href="/manage-stops">Manage stops</Link>} />
                </NavigationMenuItem>
              </NavigationMenuList>
            </NavigationMenu>
          </header>
          <main className="flex-1 min-h-0">
            {children}
          </main>
          <Toaster/>
        </ThemeProvider>
      </body>
    </html>
  );
}
