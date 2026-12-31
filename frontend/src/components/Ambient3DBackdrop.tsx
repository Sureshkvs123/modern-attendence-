/**
 * Subtle, GPU-accelerated True-3D ambient spatial layer rendered behind the workspace.
 * Gives the entire website unmistakable 3D spatial depth (rotating 6-face glass prism cube,
 * tilted orbital halo, and soft blue/orange volumetric glows) without obstructing content.
 */
export function Ambient3DBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {/* Soft Volumetric Ocean Blue & Warm Orange Corner Glows */}
      <div className="wt-float-orb-1 absolute -right-24 -top-24 h-96 w-96 rounded-full bg-gradient-to-br from-[#0273A8]/12 via-[#38BDF8]/12 to-transparent blur-3xl" />
      <div className="wt-float-orb-2 absolute -bottom-28 left-1/4 h-96 w-96 rounded-full bg-gradient-to-tr from-[#F58220]/10 via-[#0273A8]/8 to-transparent blur-3xl" />

      {/* Rotating True 6-Face CSS 3D Glass Prism Cube (Top-Right) */}
      <div className="wt-3d-stage absolute right-10 top-24 hidden opacity-55 xl:block">
        <div className="wt-3d-cube relative h-16 w-16">
          <span className="wt-cube-face wt-cube-front" />
          <span className="wt-cube-face wt-cube-back" />
          <span className="wt-cube-face wt-cube-right" />
          <span className="wt-cube-face wt-cube-left" />
          <span className="wt-cube-face wt-cube-top" />
          <span className="wt-cube-face wt-cube-bottom" />
        </div>
      </div>

      {/* Secondary Small 3D Rotating Diamond Prism (Bottom-Right) */}
      <div className="wt-3d-stage absolute bottom-16 right-16 hidden opacity-45 lg:block">
        <div className="wt-3d-cube-slow relative h-10 w-10">
          <span className="wt-cube-face-sm wt-cube-front-sm" />
          <span className="wt-cube-face-sm wt-cube-back-sm" />
          <span className="wt-cube-face-sm wt-cube-right-sm" />
          <span className="wt-cube-face-sm wt-cube-left-sm" />
          <span className="wt-cube-face-sm wt-cube-top-sm" />
          <span className="wt-cube-face-sm wt-cube-bottom-sm" />
        </div>
      </div>
    </div>
  );
}
