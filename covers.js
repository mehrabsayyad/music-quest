// Reads the cover art embedded inside an audio file, with no dependencies.
// Supports ID3v2 tags (mp3) and the "covr" atom of MP4/M4A files.
// Exposes window.extractCover(file) -> Promise<Blob|null>.
(function () {
  const MAX_BYTES = 2 * 1024 * 1024;
  const CONTAINERS = ['moov', 'udta', 'meta', 'ilst', 'trak', 'mdia', 'minf', 'stbl'];

  function readU32(bytes, i) {
    return ((bytes[i] << 24) | (bytes[i + 1] << 16) | (bytes[i + 2] << 8) | bytes[i + 3]) >>> 0;
  }

  function readU24(bytes, i) {
    return (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
  }

  function syncsafe(bytes, i) {
    return ((bytes[i] & 0x7f) << 21) | ((bytes[i + 1] & 0x7f) << 14) | ((bytes[i + 2] & 0x7f) << 7) | (bytes[i + 3] & 0x7f);
  }

  function ascii(bytes, offset, length) {
    let text = '';
    for (let i = 0; i < length && offset + i < bytes.length; i++) {
      text += String.fromCharCode(bytes[offset + i]);
    }
    return text;
  }

  async function readBytes(file, start, length) {
    const end = Math.min(file.size, start + length);
    if (end <= start) return new Uint8Array(0);
    const buffer = await file.slice(start, end).arrayBuffer();
    return new Uint8Array(buffer);
  }

  function sniffMime(data) {
    if (data[0] === 0xff && data[1] === 0xd8) return 'image/jpeg';
    if (data[0] === 0x89 && data[1] === 0x50) return 'image/png';
    if (ascii(data, 0, 4) === 'GIF8') return 'image/gif';
    if (ascii(data, 4, 4) === 'ftyp') return null;
    return 'image/jpeg';
  }

  function imageBlob(data, declaredMime) {
    if (!data || data.length < 32) return null;
    let mime = (declaredMime || '').toLowerCase();
    if (mime === 'image/jpg') mime = 'image/jpeg';
    if (!/^image\//.test(mime)) mime = sniffMime(data);
    if (!mime) return null;
    return new Blob([data], { type: mime });
  }

  function fromApic(frame) {
    if (frame.length < 4) return null;
    const encoding = frame[0];
    let pos = 1;

    const mimeEnd = frame.indexOf(0, pos);
    if (mimeEnd < 0) return null;
    const mime = ascii(frame, pos, mimeEnd - pos);
    pos = mimeEnd + 2; // skip the terminator and the picture type byte
    if (pos >= frame.length) return null;

    if (encoding === 1 || encoding === 2) {
      while (pos + 1 < frame.length && !(frame[pos] === 0 && frame[pos + 1] === 0)) pos += 2;
      pos += 2;
    } else {
      const descEnd = frame.indexOf(0, pos);
      if (descEnd < 0) return null;
      pos = descEnd + 1;
    }
    if (pos >= frame.length) return null;

    return imageBlob(frame.subarray(pos), mime);
  }

  async function fromId3(file) {
    const header = await readBytes(file, 0, 10);
    if (header.length < 10 || ascii(header, 0, 3) !== 'ID3') return null;
    const version = header[3];
    const tagSize = syncsafe(header, 6);
    const body = await readBytes(file, 10, Math.min(tagSize, MAX_BYTES));

    let pos = 0;
    while (pos + 10 <= body.length) {
      const id = ascii(body, pos, 4);
      if (!/^[A-Z0-9]{4}$/.test(id)) return null;
      const frameSize = version >= 4 ? syncsafe(body, pos + 4) : readU32(body, pos + 4);
      if (frameSize <= 0) return null;
      if (pos + 10 + frameSize > body.length) return null;

      if (id === 'APIC') {
        return fromApic(body.subarray(pos + 10, pos + 10 + frameSize));
      }
      pos += 10 + frameSize;
    }
    return null;
  }

  function eachAtom(bytes, start, end, visit) {
    let pos = start;
    while (pos + 8 <= end) {
      let size = readU32(bytes, pos);
      const type = ascii(bytes, pos + 4, 4);
      let headerSize = 8;

      if (size === 1) {
        if (pos + 16 > end) return;
        size = readU32(bytes, pos + 8) * 4294967296 + readU32(bytes, pos + 12);
        headerSize = 16;
      } else if (size === 0) {
        size = end - pos;
      }

      if (size < headerSize || pos + size > end) return;
      if (visit(type, pos + headerSize, pos + size) === false) return;
      pos += size;
    }
  }

  function findCover(bytes, start, end) {
    let found = null;
    eachAtom(bytes, start, end, function (type, inner, innerEnd) {
      if (found) return false;

      if (type === 'covr') {
        eachAtom(bytes, inner, innerEnd, function (childType, payload, payloadEnd) {
          if (childType !== 'data') return;
          found = { kind: readU24(bytes, payload), start: payload + 4, end: payloadEnd };
          return false;
        });
        return false;
      }

      if (CONTAINERS.indexOf(type) !== -1) {
        const nested = findCover(bytes, inner + (type === 'meta' ? 4 : 0), innerEnd);
        if (nested) {
          found = nested;
          return false;
        }
      }
    });
    return found;
  }

  async function fromMp4(file) {
    let buffer = await readBytes(file, 0, MAX_BYTES);
    let cover = findCover(buffer, 0, buffer.length);
    if (!cover && file.size > MAX_BYTES) {
      buffer = await readBytes(file, file.size - MAX_BYTES, MAX_BYTES);
      cover = findCover(buffer, 0, buffer.length);
    }
    if (!cover || cover.end <= cover.start || cover.end > buffer.length) return null;
    const declared = cover.kind === 14 ? 'image/png' : cover.kind === 13 ? 'image/jpeg' : '';
    return imageBlob(buffer.subarray(cover.start, cover.end), declared);
  }

  async function extractCover(file) {
    try {
      const head = await readBytes(file, 0, 3);
      if (ascii(head, 0, 3) === 'ID3') return await fromId3(file);

      const ext = (file.name.split('.').pop() || '').toLowerCase();
      const type = (file.type || '').toLowerCase();
      if (['m4a', 'mp4', 'm4b', 'aac', 'alac'].indexOf(ext) !== -1 || type.indexOf('mp4') !== -1) {
        return await fromMp4(file);
      }
      return null;
    } catch {
      return null;
    }
  }

  window.extractCover = extractCover;
})();
