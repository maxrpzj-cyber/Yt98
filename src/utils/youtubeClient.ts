const YOUTUBE_ID_REGEX = /^[a-zA-Z0-9_-]{11}$/;

export function isValidYouTubeInput(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (YOUTUBE_ID_REGEX.test(trimmed)) return true;

  let normalized = trimmed;
  if (!/^https?:\/\//i.test(normalized)) {
    normalized = `https://${normalized}`;
  }

  try {
    const parsed = new URL(normalized);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '');
    if (host === 'youtu.be') {
      const candidate = parsed.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_REGEX.test(candidate);
    }
    if (host === 'youtube.com' || host === 'youtube-nocookie.com' || host === 'music.youtube.com') {
      const vParam = parsed.searchParams.get('v');
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) return true;
      const segments = parsed.pathname.split('/').filter(Boolean);
      if (segments.length >= 2 && ['shorts', 'embed', 'live', 'v'].includes(segments[0])) {
        return YOUTUBE_ID_REGEX.test(segments[1]);
      }
    }
  } catch {
    return false;
  }

  return false;
}

export interface SampleVideoLink {
  label: string;
  url: string;
}

export const SAMPLE_YOUTUBE_LINKS: SampleVideoLink[] = [
  {
    label: 'شبکه عصبی چیست؟ (3Blue1Brown)',
    url: 'https://www.youtube.com/watch?v=aircAruvnKk',
  },
  {
    label: 'سخنرانی استنفورد استیو جابز',
    url: 'https://www.youtube.com/watch?v=UF8uR6Z6KLc',
  },
  {
    label: 'ویدیوی کوتاه تست (۱۹ ثانیه)',
    url: 'https://www.youtube.com/watch?v=jNQXAC9IVRw',
  },
];

export function formatJalaliDateTime(isoDate: string): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(isoDate));
  } catch {
    return isoDate;
  }
}
