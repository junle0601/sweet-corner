import type { SecretVideo as SecretVideoData } from '../types';

interface SecretVideoProps {
  video: SecretVideoData;
  title: string;
}

export default function SecretVideo({ video, title }: SecretVideoProps) {
  if (video.kind === 'youtube') {
    return (
      <div className="secret-video secret-video--youtube">
        <iframe
          // nocookie domain = YouTube's privacy-enhanced embed; rel=0 limits
          // the end-of-video suggestions to your own channel.
          src={`https://www.youtube-nocookie.com/embed/${video.id}?rel=0`}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
          // YouTube embeds can refuse to play (error 153) when no referrer is sent.
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    );
  }

  return (
    <div className="secret-video">
      {/* preload="metadata" fetches just the length/first frame, not all of a 10-minute file, until she presses play */}
      <video src={video.src} controls preload="metadata" playsInline />
    </div>
  );
}