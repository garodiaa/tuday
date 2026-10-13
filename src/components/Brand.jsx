import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";

export function Brand({ className }) {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <img
        src={logo}
        alt=""
        width="36"
        height="36"
        className="size-9 object-contain"
      />
      <span className="translate-y-0.5 font-brand text-2xl font-semibold leading-none tracking-normal">
        tuday<span className="text-primary">.</span>
      </span>
    </div>
  );
}
