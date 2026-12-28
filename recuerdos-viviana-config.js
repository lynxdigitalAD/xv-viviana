window.VIVIANA_RECUERDOS_CONFIG = {
  storage: {
    provider: 'cloudflare-r2',
    apiBaseUrl: 'https://viviana-recuerdos-api.lynxdigitalad.workers.dev'
  },
  paths: {
    photos: 'viviana-xv',
    originalsVideos: 'viviana-xv/videos',
    thumbnailsVideos: 'viviana-xv/thumbnails'
  },
  maxPhotoProcessedSize: 50 * 1024 * 1024,
  maxPhotoInputSize: 50 * 1024 * 1024,
  maxVideoSize: 250 * 1024 * 1024,
  optimizedMaxDimension: 1600,
  webpQuality: 0.82,
  thumbnailMaxDimension: 480,
  thumbnailQuality: 0.76,
  pageSize: 10
};
