import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";

export function AnimatedLogo({ loading = false, className }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "logo-reveal relative isolate size-20",
        loading && "logo-loading",
        className,
      )}
    >
      <span className="logo-halo absolute -inset-3 -z-10 rounded-[2rem] bg-primary/10" />
      <img
        src={logo}
        alt=""
        width="96"
        height="96"
        className="logo-art size-full object-contain drop-shadow-sm"
      />
    </div>
  );
}
