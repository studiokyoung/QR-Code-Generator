import { QrGenerator } from "@/components/qr-generator";

export default function Home() {
  return (
    <main className="flex min-h-dvh items-start justify-center bg-muted/30 px-4 py-12 sm:py-20">
      <QrGenerator />
    </main>
  );
}
