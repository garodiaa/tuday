import logo from "../assets/logo.png";

export function LoadingScreen({ label = "Loading..." }) {
  return (
    <div className="min-h-dvh grid place-items-center bg-base-200 text-base-content/60">
      <div className="flex flex-col items-center gap-3 animate-pulse">
        <img src={logo} alt="Loading" className="w-16 h-16 object-contain rounded-2xl opacity-80" />
        <p className="text-sm font-medium">{label}</p>
      </div>
    </div>
  );
}
