import {writeFile} from 'node:fs/promises';
const headers={'user-agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/130.0 Safari/537.36'};
for(const [family,file,range] of [['Lora','lora','400..700'],['Barlow+Condensed','barlow-condensed','700'],['Manrope','manrope','400..800']]) {
 const css=await fetch(`https://fonts.googleapis.com/css2?family=${family}:wght@${range}&display=swap`,{headers}).then(r=>r.text());
 const blocks=css.split('@font-face').filter(b=>b.includes('U+0000-00FF'));
 for(let i=0;i<blocks.length;i++) {
  const url=blocks[i].match(/url\((https:[^)]+)\)/)?.[1];
  if(!url)throw new Error(`${family} Latin font not found`);
  const response=await fetch(url,{headers});
  if(!response.ok)throw new Error(`Font HTTP ${response.status}`);
  const suffix=blocks.length>1?`-${['600','700','800'][i]}`:'';
  await writeFile(`worker/public/fonts/${file}${suffix}.woff2`,Buffer.from(await response.arrayBuffer()));
 }
 const license=await fetch(`https://raw.githubusercontent.com/google/fonts/main/ofl/${file.replaceAll('-','')}/OFL.txt`);
 if(!license.ok)throw new Error(`${family} license unavailable`);
 await writeFile(`worker/public/fonts/${file}-OFL.txt`,await license.text());
 console.log(`${family} Latin and OFL saved.`);
}
