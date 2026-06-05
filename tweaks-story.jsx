// tweaks-story.jsx — Tweaks for the storytelling homepage.
const { useTweaks, TweaksPanel, TweakSection, TweakColor, TweakToggle, TweakRadio } = window;

const ST_DEFAULTS = { accent: '#fbc810', grain: true, glow: true };

function stLum(hex){
  const c = hex.replace('#','');
  const r = parseInt(c.slice(0,2),16)/255, g = parseInt(c.slice(2,4),16)/255, b = parseInt(c.slice(4,6),16)/255;
  const f = (x)=> x<=0.03928 ? x/12.92 : Math.pow((x+0.055)/1.055, 2.4);
  return 0.2126*f(r) + 0.7152*f(g) + 0.0722*f(b);
}

function STTweaks(){
  const [t, setTweak] = useTweaks(ST_DEFAULTS);
  React.useEffect(()=>{
    const root = document.documentElement;
    root.style.setProperty('--accent', t.accent);
    root.style.setProperty('--accent-ink', stLum(t.accent) > 0.30 ? '#231708' : '#ffffff');
    document.body.classList.toggle('grain', !!t.grain);
    document.body.classList.toggle('no-glow', !t.glow);
  }, [t.accent, t.grain, t.glow]);

  return (
    <TweaksPanel>
      <TweakSection label="Brand accent" />
      <TweakColor label="Accent" value={t.accent}
        options={['#fbc810', '#e08a3c', '#5cc47a', '#5b8cff']}
        onChange={(v)=> setTweak('accent', v)} />
      <TweakSection label="Atmosphere" />
      <TweakToggle label="Film grain" value={t.grain} onChange={(v)=> setTweak('grain', v)} />
      <TweakToggle label="Ambient glow" value={t.glow} onChange={(v)=> setTweak('glow', v)} />
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById('tweaks-root')).render(<STTweaks />);
