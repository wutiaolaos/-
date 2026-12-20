// Slowly beating sine tones, initiated only by an explicit sound toggle.
let audio
$('#sound').onclick=async()=>{
 const on=!audio
 if(on){
  try{audio=new AudioContext()}catch{ $('#sound').hidden=true;return }
  const master=audio.createGain()
  master.gain.value=0
  master.connect(audio.destination)
  audio.master=master
  for(const freq of [110,110.12,164.81,220.15,277.18,329.64,440]){
   const osc=audio.createOscillator(),gain=audio.createGain(),lfo=audio.createOscillator(),depth=audio.createGain()
   gain.gain.value=depth.gain.value=3.8/freq
   lfo.frequency.value=.028+freq*.00015
   lfo.connect(depth).connect(gain.gain)
   osc.frequency.value=freq
   osc.connect(gain).connect(master)
   lfo.start();osc.start()
  }
  audio.resume()
  master.gain.setTargetAtTime(.72,audio.currentTime,.55)
 }else{
  const fading=audio
  fading.master.gain.setTargetAtTime(0,fading.currentTime,.09)
  setTimeout(()=>fading.close(),600)
  audio=null
 }
 $('#soundText').textContent=on?'ON':'OFF'
 $('#sound').setAttribute('aria-pressed',on)
}
