import type { VideoLink } from '../lib/video'

export function WatchLink({
  video,
  name,
  prominent = false,
}: {
  video: VideoLink
  name: string
  prominent?: boolean
}) {
  return (
    <a
      className={prominent ? 'watch' : 'watch-link'}
      href={video.url}
      target="_blank"
      rel="noreferrer"
      aria-label={`${video.label}: ${name}`}
    >
      {video.label} ↗
    </a>
  )
}
