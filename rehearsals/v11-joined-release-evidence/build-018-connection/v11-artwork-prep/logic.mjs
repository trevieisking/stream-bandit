export function artworkSize(width,height,preset){
 const options={poster:[1000,1500],banner:[1600,600],logo:[512,512]};
 if(!Object.hasOwn(options,preset)||![width,height].every(n=>Number.isInteger(n)&&n>0&&n<=12000)||width*height>32000000)throw Error('This image is too large or unreadable. Choose a PNG, JPEG or WebP under 32 megapixels.');
 const [w,h]=options[preset],ratio=Math.min(1,w/width,h/height);
 return [Math.max(1,Math.floor(width*ratio)),Math.max(1,Math.floor(height*ratio))];
}
export function byteLabel(n){
 if(n<1024)return n+' B';
 if(n<1048576)return (n/1024).toFixed(1)+' KiB';
 return (n/1048576).toFixed(2)+' MiB';
}
export function artworkEstimate(before,after,count){
 if(![before,after,count].every(Number.isSafeInteger)||before<1||after<1||count<1||count>1000)throw Error('Enter a whole number from 1 to 1,000.');
 return {before:before*count,after:after*count,change:before*count-after*count};
}
export function artworkFilename(name,format){
 const ext=({'image/webp':'webp','image/png':'png','image/jpeg':'jpg'})[format];if(!ext)throw Error('Unsupported output format.');
 const stem=String(name??'').replace(/\.[a-z0-9]+$/i,'').normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^a-z0-9_-]+/gi,'-').replace(/^-+|-+$/g,'').slice(0,60)||'artwork';
 return stem+'-stream-bandit.'+ext;
}
