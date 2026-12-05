export function createRailAudio(){
  let ctx,gain,source,osc,timer,enabled=false,disposed=false;
  function stopTimer(){clearInterval(timer);timer=undefined;}
  return {
    async enable(){
      if(disposed)return;
      if(!ctx){ctx=new AudioContext();gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);const b=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),d=b.getChannelData(0);let low=0;for(let i=0;i<d.length;i++){low=(low+(Math.random()*2-1)*.025)/1.025;d[i]=low;}
        source=ctx.createBufferSource();source.buffer=b;source.loop=true;const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=650;source.connect(filter);filter.connect(gain);source.start();osc=ctx.createOscillator();osc.frequency.value=43;const motor=ctx.createGain();motor.gain.value=.025;osc.connect(motor);motor.connect(gain);osc.start();
      }
      await ctx.resume();if(disposed)return;enabled=true;this.active(true);
    },
    active(active){if(!ctx)return;stopTimer();gain.gain.setTargetAtTime(enabled&&active?.35:0,ctx.currentTime,.2);if(enabled&&active)timer=setInterval(()=>{const click=ctx.createOscillator(),g=ctx.createGain();click.frequency.value=80;g.gain.setValueAtTime(.07,ctx.currentTime);g.gain.exponentialRampToValueAtTime(.001,ctx.currentTime+.07);click.connect(g);g.connect(gain);click.start();click.stop(ctx.currentTime+.08);click.onended=()=>{click.disconnect();g.disconnect();};},620);},
    disable(){enabled=false;this.active(false);},
    dispose(){if(disposed)return;disposed=true;stopTimer();source?.stop();osc?.stop();const closed=ctx?.close();ctx=null;return closed;},
  };
}
