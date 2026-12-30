import { forwardRef } from "react";
import { FULL, useShrunk, type Focal } from "../lib/featured";

type Props = Focal & { load: boolean; className?: string; style?: React.CSSProperties; src?: string };

/**
 * One full-screen photo with a permanently blurred copy on top. Fading the copy looks like
 * pulling focus, and costs far less than animating a blur across the whole screen.
 */
const FocusPhoto = forwardRef<HTMLDivElement, Props>(function FocusPhoto({ file, focus, alt, load, src, className = "", style }, ref) {
  const shrunk = useShrunk(file, load && !src, FULL);
  const sharp = src ?? shrunk;
  const tiny = useShrunk(file, load && !src, 90);
  const objectPosition = `${focus[0]}% ${focus[1]}%`;
  return (
    <div ref={ref} className={`absolute inset-0 overflow-hidden bg-ink ${className}`} style={style}>
      <div data-zoom className="absolute inset-0 will-change-transform" style={{ transformOrigin: objectPosition }}>
        {sharp && <img src={sharp} alt={alt} decoding="async" draggable={false} className="absolute inset-0 h-full w-full object-cover" style={{ objectPosition }} />}
        {(src ?? tiny) && (
          <img data-soft src={src ?? tiny} alt="" draggable={false} className="absolute inset-0 h-full w-full scale-110 object-cover blur-[22px] will-change-[opacity]" style={{ objectPosition, transformOrigin: objectPosition }} />
        )}
      </div>
      <div data-shade className="absolute inset-0 bg-ink opacity-0" />
    </div>
  );
});

export default FocusPhoto;

/** focus: 0 blurred to 1 sharp. shade: how far the photo is darkened. */
export function setFocus(photo: HTMLElement, focus: number, zoom: number, shade = 0) {
  const soft = photo.querySelector<HTMLElement>("[data-soft]");
  if (soft) soft.style.opacity = String(1 - focus);
  photo.querySelector<HTMLElement>("[data-zoom]")!.style.transform = `scale(${zoom})`;
  photo.querySelector<HTMLElement>("[data-shade]")!.style.opacity = String(shade);
}
