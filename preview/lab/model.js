// Absolute velocity feedback, harmonic base displacement.
// Passive damper is connected to the base. The actuator applies -Kv * dx/dt.
const mass = 20, f0 = 2, k = mass*(2*Math.PI*f0)**2, c = 40, baseUm = 100;
function response(f,kv){
  const w = 2*Math.PI*f, a=k-mass*w*w, b=w*(c+kv);
  const ratio=Math.hypot(k,c*w)/Math.hypot(a,b);
  return {ratio,db:20*Math.log10(ratio),phase:Math.atan2(c*w,k)-Math.atan2(b,a)};
}
const freqAt = s => .3*10**(2*s);
const frac = f=> Math.log10(f/.3)/2;
