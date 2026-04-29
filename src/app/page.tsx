import { QrGenerator } from "@/components/qr-generator";

export default function Home() {
  return (
    <main className="min-h-dvh bg-muted/30 px-4 py-12">
      <QrGenerator />
    </main>
  );
}
