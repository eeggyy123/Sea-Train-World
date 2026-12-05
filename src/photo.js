export function installPhotoMode({renderer,cinema,journey,on,send}){
  let immersive=false,photo=false,previousPause=false,previousDirector=false,disposed=false,previousExposure=.95,previewUrl=null;
  const panel=document.createElement('aside');panel.className='photo-panel';panel.hidden=true;panel.setAttribute('aria-label','拍照模式');
  panel.innerHTML='<strong>把这一刻带走</strong><label>曝光 <input aria-label="照片曝光" type="range" min="0.5" max="1.5" step="0.05" value="0.95"></label><label><input id="photo-grid" type="checkbox"> 三分构图线</label><button id="photo-save">保存照片 PNG</button><button id="photo-back">结束拍照</button><span role="status" id="photo-status"></span>';
  document.body.append(panel);
  const preview=document.createElement('img');preview.alt='刚刚拍摄的照片';preview.hidden=true;preview.style.cssText='width:100%;max-height:140px;object-fit:contain';panel.append(preview);
  const link=document.createElement('a');link.textContent='重新下载这张照片';link.hidden=true;panel.append(link);
  const grid=document.createElement('div');grid.className='photo-grid';grid.hidden=true;document.body.append(grid);
  const immersiveButton=document.createElement('button');immersiveButton.textContent='沉浸欣赏';
  const photoButton=document.createElement('button');photoButton.textContent='拍照模式';
  document.querySelector('.tools').append(photoButton,immersiveButton);
  const restore=document.createElement('button');restore.className='immersive-return';restore.textContent='退出沉浸 · Esc';restore.hidden=true;document.body.append(restore);
  function setImmersive(value){immersive=value;document.body.classList.toggle('immersive',value);restore.hidden=!value;send('presentation',{value});if(value)restore.focus();else immersiveButton.focus();}
  function endPhoto(){photo=false;panel.hidden=true;grid.hidden=true;document.body.classList.remove('photographing');renderer.toneMappingExposure=previousExposure;if(journey.paused!==previousPause)document.getElementById('pause').click();if(previousDirector)document.getElementById('director').click();photoButton.focus();}
  on(immersiveButton,'click',()=>setImmersive(true));on(restore,'click',()=>setImmersive(false));
  on(photoButton,'click',()=>{previousExposure=renderer.toneMappingExposure;panel.querySelector('input[type=range]').value=String(previousExposure);grid.hidden=!panel.querySelector('#photo-grid').checked;previousPause=journey.paused;previousDirector=document.getElementById('director').getAttribute('aria-pressed')==='true';if(previousDirector)document.getElementById('director').click();if(!journey.paused)document.getElementById('pause').click();photo=true;panel.hidden=false;document.body.classList.add('photographing');panel.querySelector('button').focus();});
  on(panel.querySelector('input[type=range]'),'input',event=>{renderer.toneMappingExposure=Number(event.target.value);});
  on(panel.querySelector('#photo-grid'),'change',event=>{grid.hidden=!event.target.checked;});
  on(panel.querySelector('#photo-back'),'click',endPhoto);
  on(panel.querySelector('#photo-save'),'click',()=>{
    const button=panel.querySelector('#photo-save');button.disabled=true;
    try{cinema.render();renderer.domElement.toBlob(blob=>{if(disposed)return;button.disabled=false;if(!blob){panel.querySelector('#photo-status').textContent='未能生成图片，请重试';return;}if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(blob);preview.src=previewUrl;preview.hidden=false;link.href=previewUrl;link.download=`海原电铁-${new Date().toISOString().replace(/[:.]/g,'-')}.png`;link.hidden=false;link.click();panel.querySelector('#photo-status').textContent=`照片已生成 · ${renderer.domElement.width} × ${renderer.domElement.height}`;},'image/png');}catch{button.disabled=false;panel.querySelector('#photo-status').textContent='保存失败，请重试';}
  });
  return {get active(){return photo;},escape(){if(photo){endPhoto();return true;}if(immersive){setImmersive(false);return true;}return false;},dispose(){disposed=true;if(previewUrl)URL.revokeObjectURL(previewUrl);panel.remove();grid.remove();restore.remove();photoButton.remove();immersiveButton.remove();}};
}
