// Renderer boundary for assets/models/ui/chest.glb. Keep the button as the
// interaction target, and return {element, open, dispose} from either renderer.
export function createChest(color) {
  const element=document.createElement('button');
  element.className='coffer';
  element.setAttribute('aria-label','Open expedition chest');
  element.style.setProperty('--glint',color);
  element.innerHTML=`<svg viewBox="0 0 340 270" aria-hidden="true">
    <defs>
      <linearGradient id="brass" x2=".3" y2="1"><stop stop-color="#fff6aa"/><stop offset=".38" stop-color="#efac40"/><stop offset=".6" stop-color="#fff088"/><stop offset="1" stop-color="#a94e2c"/></linearGradient>
      <linearGradient id="wood" x2="0" y2="1"><stop stop-color="#bf6577"/><stop offset=".32" stop-color="#7c3b61"/><stop offset="1" stop-color="#371f41"/></linearGradient>
    </defs>
    <ellipse cx="170" cy="235" rx="142" ry="20" fill="#130d25" opacity=".55"/>
    <g stroke="#381e37" stroke-width="6" stroke-linejoin="round">
      <path fill="url(#wood)" d="M42 129L61 83H279L298 129 287 224Q170 246 53 224Z"/>
      <path fill="var(--glint)" d="M42 129L61 83H279L298 129Z"/>
      <g class="lid">
        <path fill="url(#wood)" d="M34 131Q26 40 86 32Q170 22 254 32Q314 40 306 131Z"/>
        <path fill="none" stroke="#f2a066" d="M60 73Q170 59 280 73"/>
        <path fill="url(#brass)" d="M34 131Q26 40 86 32L114 29Q73 50 82 131ZM306 131Q314 40 254 32L226 29Q267 50 258 131Z"/>
        <path fill="url(#brass)" d="M31 110Q170 101 309 110V133H31Z"/>
      </g>
      <path fill="url(#wood)" d="M43 135H297L287 224Q170 246 53 224Z"/>
      <path fill="none" d="M51 171Q170 182 289 171M55 202Q170 217 286 202"/>
      <path fill="url(#brass)" d="M41 131H78L86 214H254L262 131H299L291 228Q170 249 49 228Z"/>
      <path fill="url(#brass)" d="M170 93L217 126 205 165 170 189 135 165 123 126Z"/>
      <path fill="var(--glint)" d="M170 110L196 135 170 167 144 135Z"/>
      <path fill="#fff" stroke="none" d="M168 118L173 134 188 136 173 140 168 152 164 140 153 136 164 132Z"/>
    </g></svg>${sparks()}`;
  return {element,open(){element.classList.add('opening');element.disabled=true;},dispose(){element.remove();}};
}

export function sparks(){
  return '<span class="sparks" aria-hidden="true">'+Array.from({length:8},(_,i)=>
    `<i style="--angle:${i*45}deg">✦</i>`).join('')+'</span>';
}
