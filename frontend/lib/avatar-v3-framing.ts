// Keep the same vertical FOV on all screens; account for narrow portrait viewports.
export type AvatarView = 'full' | 'face'
export const AVATAR_FOV = 34

export function avatarFraming(view: AvatarView, width: number, height: number) {
  const aspect = Number.isFinite(width) && Number.isFinite(height) && width > 0 && height > 0
    ? Math.max(.2, width / height) : 1
  // Conservative envelopes for the standing figure with equipment, and the head/shoulders.
  // The depth margin accounts for perspective and rotations; not a collision guarantee.
  const bounds = view === 'face'
    ? { width: .48, height: .48, targetY: 1.69, depth: .18 }
    : { width: 1.75, height: 2.12, targetY: .99, depth: .32 }
  const visibleHeight = Math.max(bounds.height, bounds.width / aspect)
  const distance = visibleHeight / (2 * Math.tan(AVATAR_FOV * Math.PI / 360)) + bounds.depth
  return { distance, targetY: bounds.targetY }
}
