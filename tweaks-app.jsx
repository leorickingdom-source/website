// tweaks-app.jsx — Tweaks island for the Hide and Seeds homepage.
// Applies live changes to CSS custom properties + body classes.
const { useTweaks, TweaksPanel, TweakSection, TweakColor, TweakRadio, TweakToggle } = window;

const HS_TWEAK_DEFAULTS = {
  accent: '#fbc810',
  headline: 'Bricolage Grotesque',
  grain: true,
};

const HS_FONTS = {
  'Bricolage Grotesque': "'Bricolage Grotesque'",
  'Archivo': "'Archivo'",
  'Anton': "'Anton'",
};

function hsRelLum(hex){
  const c = hex.replace('#','');
  const r = parseInt(c.slice(0,2),16)/255;
  const g = parseInt(c.slice(2,4),16)/255;
  const b = parseInt(c.slice(4,6),16)/255;
  const f = (x)=> x<=0.03928 ? x/12.92 : Math.pow((x+0.055)/1.055, 2.4);
  return 0.2126*f(r) + 0.7152*f(g) + 0.0722*f(b);
}

function HSTweaksApp(){
  const [t, setTweak] = useTweaks(HS_TWEAK_DEFAULTS);

  React.useEffect(()=>{
    const root = document.documentElement;
    root.style.setProperty('--accent', t.accent);
    root.style.setProperty('--accent-ink', hsRelLum(t.accent) > 0.30 ? '#231708' : '#ffffff');
    root.style.setProperty('--font-display', HS_FONTS[t.headline] || "'Bricolage Grotesque'");
    document.body.classList.toggle('grain', !!t.grain);
  }, [t.accent, t.headline, t.grain]);

  return (
    <TweaksPanel>
      <TweakSection label="Accent" />
      <TweakColor
        label="Accent color"
        value={t.accent}
        options={['#fbc810', '#e08a3c', '#5cc47a', '#5b8cff']}
        onChange={(v)=> setTweak('accent', v)}
      />
      <TweakSection label="Type" />
      <TweakRadio
        label="Headline font"
        value={t.headline}
        options={['Bricolage Grotesque', 'Archivo', 'Anton']}
        onChange={(v)=> setTweak('headline', v)}
      />
      <TweakSection label="Texture" />
      <TweakToggle
        label="Film grain"
        value={t.grain}
        onChange={(v)=> setTweak('grain', v)}
      />
    </TweaksPanel>
  );
}

ReactDOM.createRoot(document.getElementById('tweaks-root')).render(<HSTweaksApp />);
