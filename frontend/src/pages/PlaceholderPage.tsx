
import { Construction } from "lucide-react";

interface PlaceholderPageProps {
  title: string;
}

export default function PlaceholderPage({
  title,
}: PlaceholderPageProps) {
  return (
    <section className="placeholder-page">
      <Construction size={48} />

      <h1>{title}</h1>

      <p>این بخش در مراحل بعدی توسعه تکمیل خواهد شد.</p>
    </section>
  );
}
