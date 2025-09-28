
self.onmessage = async (e)=>{
  const {buffer, type, maxSize, quality} = e.data;
  try {
    const blob = new Blob([buffer], {type: type || 'image/jpeg'});
    const bitmap = await createImageBitmap(blob);
    const {width, height} = bitmap;
    const scale = Math.min(1, maxSize / Math.max(width, height));
    const targetW = Math.round(width * scale);
    const targetH = Math.round(height * scale);
    const canvas = new OffscreenCanvas(targetW, targetH);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bitmap, 0, 0, targetW, targetH);
    const out = await canvas.convertToBlob({type:'image/jpeg', quality: quality ?? 0.8});
    const arr = await out.arrayBuffer();
    self.postMessage({buffer:arr, type:'image/jpeg'}, [arr]);
  } catch (err){
    // If OffscreenCanvas unsupported, just pass through original
    self.postMessage({buffer, type: type || 'image/jpeg'}, [buffer]);
  }
};
