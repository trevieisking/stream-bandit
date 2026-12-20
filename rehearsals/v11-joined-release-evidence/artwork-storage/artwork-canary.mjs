// Draft only. HEAD of one prepared, non-sensitive PNG in the existing public
// artwork bucket. This does not grant access to any protected image or upload.
const pattern = /^v11-rehearsal\/[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}\.png$/;
export function makeArtworkCanary({objectKey, size, request} = {}) {
  const configured = typeof objectKey === 'string' && pattern.test(objectKey) &&
    Number.isInteger(size) && size > 0 && size <= 65536 && typeof request === 'function';
  return async function check({token, verifyActiveOwner, stillCurrent} = {}) {
    if (!configured || typeof token !== 'string' || !token ||
        typeof verifyActiveOwner !== 'function' || typeof stillCurrent !== 'function') return false;
    try {
      if (!stillCurrent()) return false;
      const owner = await verifyActiveOwner(token);
      if (!owner || !stillCurrent()) return false;
      const response = await request('/storage/v1/object/authenticated/stream-bandit-images/' + objectKey,
        {method:'HEAD',token});
      if (response.status !== 200 || !stillCurrent() ||
          response.headers.get('content-type') !== 'image/png' ||
          response.headers.get('content-length') !== String(size)) return false;
      return await verifyActiveOwner(token) === owner && stillCurrent();
    } catch { return false; }
  };
}
