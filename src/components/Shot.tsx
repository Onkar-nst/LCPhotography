import { useShrunk } from "../lib/featured";

/** A photo from Supabase Storage, shrunk in the browser and faded in once ready. */
export default function Shot({ file, load, alt = "", className = "" }: { file: string; load: boolean; alt?: string; className?: string }) {
  const src = useShrunk(file, load);
  return (
    <img src={src} alt={alt} draggable={false} className={`h-full w-full object-cover transition-opacity duration-700 ${src ? "opacity-100" : "opacity-0"} ${className}`} />
  );
}
