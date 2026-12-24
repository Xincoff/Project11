// Sliding sample covariance of standardized features. Synthetic data only in mock mode.
const Precision = (() => {
  const N=12, row=fn=>Array.from({length:N},(_,i)=>fn(i))
  const key=i=>FEATURE_SCHEMA_X12[i].key
  function vector(id,point){
    let seed=point.ts|0
    for(const c of id) seed=Math.imul(seed,31)+c.charCodeAt(0)|0
    const noise=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2147483648-1}
    const load=point.d_m_filtered, vibration=point.rms??(.03+.025*load+.004*noise())
    const shock=noise()+.15*load, axes=[noise(),noise(),noise()]
    const crest=axes.map(a=>3+.42*shock+.26*a+.14*noise())
    return [vibration,vibration*(.89+.08*noise()),vibration*(.67+.12*noise()),
      ...crest,...crest.map(c=>3+.8*(c-3)+.21*noise()),
      vibration*(.52+.09*noise()),vibration*(.24+.05*shock+.06*noise()),
      vibration**2*(1+.28*shock+.19*noise())]
  }
  function invert(cov){
    // Positive regularization ensures non-zero pivots.
    const a=row(i=>cov[i].concat(row(j=>Number(i===j))))
    for(let i=0;i<N;i++){
      const pivot=a[i][i]
      a[i]=a[i].map(v=>v/pivot)
      for(let j=0;j<N;j++)if(i!==j){
        const k=a[j][i]
        a[j]=a[j].map((v,c)=>v-k*a[i][c])
      }
    }
    return a.flatMap(r=>r.slice(N))
  }
  function get(dev){
    const t=dev.telemetry
    if(!APP_CONFIG.USE_MOCK_DATA){
      const data=dev.model?.precision_matrix?.flat()
      return {matrix:data?.length===144&&data.every(Number.isFinite)?data:null,vector:t.features?.length===12?t.features:null}
    }
    const points=dev.history.slice(-36)
    const samples=points.map((p,i)=>vector(dev.id,i===points.length-1?{...p,rms:t.rms}:p))
    const n=samples.length, last=samples.at(-1)
    if(n<13)return {vector:last}
    const sum=fn=>samples.reduce((a,x)=>a+fn(x),0)
    const mean=row(i=>sum(x=>x[i])/n)
    const sd=row(i=>Math.sqrt(sum(x=>(x[i]-mean[i])**2)/(n-1))||1)
    const cov=row(i=>row(j=>sum(x=>(x[i]-mean[i])*(x[j]-mean[j]))/((n-1)*sd[i]*sd[j])+(i === j ? .12 : 0)))
    return {matrix:invert(cov),vector:last,n,ts:points.at(-1).ts}
  }
  let selected=1
  function html(model){
    const header='<h2 class="text-sm font-bold">Обратная ковариационная матрица S⁻¹ · 12 × 12</h2>'
    if(!model.matrix)return '<section class="precision">'+header+'<p>Нет данных модели для этого узла.</p></section>'
    const axis=row(i=>'<b>'+i+'</b>').join('')
    const grid=row(i=>'<b>'+i+'</b>'+row(j=>{
      const pos=i*N+j,v=model.matrix[pos],level=Math.min(1,Math.sqrt(Math.abs(v)/4))
      const rgb=(v<0?[22,96,123]:[139,38,53]).map((a,k)=>Math.round([247,244,238][k]*(1-level)+level*a))
      const label=key(i)+' × '+key(j)+' · '+v.toFixed(5)
      return '<button type="button" class="coef" data-pos="'+pos+'" aria-label="'+label+'" style="background:rgb('+rgb+');color:'+(level>.71?'white':'#161516')+'">'+v.toFixed(2)+'</button>'
    }).join('')).join('')
    return '<section class="precision">'+header+'<p>'+(model.n?'Синтетика · '+model.n+' измерений · '+new Date(model.ts*1000).toLocaleTimeString('ru-RU')+'<br>Признаки стандартизованы. Пересчёт по скользящему окну, λ = 0,12.':'Данные модели устройства')+'</p>'+
      '<div class="matrix-scroll"><div class="precision-grid"><span></span>'+axis+grid+'</div></div>'+
      '<div class="ramp"></div><div class="ticks"><span>≤ −4</span><span>0</span><span>≥ +4</span></div>'+
      '<output></output><p>Номера осей совпадают с таблицей признаков. Цвет показывает знак и величину коэффициента, а не уровень тревоги. Выберите ячейку для точного значения.</p></section>'
  }
  function pick(btn){
    if(!btn)return
    const box=btn.closest('.precision')
    box.querySelector('.chosen')?.classList.remove('chosen')
    btn.classList.add('chosen')
    selected=+btn.dataset.pos
    box.querySelector('output').textContent=btn.getAttribute('aria-label')
  }
  for(const event of ['pointermove','focusin','click'])document.addEventListener(event,e=>{if(e.target.matches('.coef'))pick(e.target)})
  return {get,html,init:()=>pick(document.querySelector('.precision .coef[data-pos="'+selected+'"]'))}
})()

