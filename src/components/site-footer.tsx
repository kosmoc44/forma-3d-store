import { Logo } from "./logo";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr_1fr]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-sm text-sm text-muted-foreground">
            Forma is a demo store made for a portfolio. The brand and products are made up, and no real orders or payments are processed.
          </p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-medium">Built with</p>
          <p className="text-muted-foreground">Next.js · TypeScript · Tailwind CSS · React Three Fiber · Zustand</p>
        </div>
        <div className="space-y-2 text-sm">
          <p className="font-medium">3D</p>
          <p className="text-muted-foreground">
            Product models: <a className="underline hover:text-foreground" href="https://github.com/KhronosGroup/glTF-Sample-Assets">Khronos glTF Sample Assets</a> (CC0 and CC BY 4.0, by Eric Chadwick and others). 3D scenes based on <a className="underline hover:text-foreground" href="https://github.com/pmndrs/examples">pmndrs examples</a> (MIT). Details in CREDITS.md.
          </p>
        </div>
      </div>
    </footer>
  );
}
