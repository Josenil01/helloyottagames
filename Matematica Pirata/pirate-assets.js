// PNGs da nova identidade visual (assets/image/Assets/). Antes: Kenney Pirate Kit em SVG (assets/image/SVG/pirate/).
// files: nome usado no jogo -> PNG; null = sem equivalente (a peça não é desenhada).
window.PirateAssets = {
  base: '../assets/image/Assets/',
  files: {
    'patch-sand': null, 'patch-grass': null, 'patch-sand-foliage': null, 'rocks-sand-a': 'HY-PedraRio',
    'palm-bend': 'HY-Palmeira', 'palm-straight': 'HY-Palmeira', 'crate': 'HY-Caixote', 'barrel': 'HY-Barril',
    'boat-row-small': 'HY-Barco', 'cannon': 'HY-Canhao', 'cannon-ball': 'HY-BalaDeCanhao',
    // Antes: 'HY-Navio' (cruzeiro moderno). Agora o galeão pirata HY-NavioPirata.
    'ship-pirate-small': 'HY-NavioPirata', 'ship-pirate-medium': 'HY-NavioPirata', 'ship-pirate-large': 'HY-NavioPirata',
    'tower-complete-small': 'HY-Torre', 'chest': 'HY-BauTesouro', 'flag-pirate': 'HY-BandeiraPirata',
    // Feedback do canhão (21/12/2026): alvo deixou de ser o barril e virou o navio dos orcs (HY-NavioPirata espelhado);
    // os orcs são os mesmos da Defesa do Castelo e a criança fica no convés do navio do jogador.
    'enemy-ship': 'HY-NavioPirata', 'orc': 'HY-Orc', 'kid': 'HY-Menina1'
  },
  // Emblemas das 12 trilhas (um PNG diferente por trilha).
  tracks: ['HY-Palmeira', 'HY-Ancora', 'HY-Bussola', 'HY-LunetaPirata', 'HY-Caixote', 'HY-Barril',
    'HY-Barco', 'HY-Canhao', 'HY-PapagaioPirata', 'HY-Torre', 'HY-NavioPirata' /* antes: 'HY-Navio' */, 'HY-BauTesouro'],
  src(name) {
    const file = name in this.files ? this.files[name] : name;
    return file ? this.base + file + '.png' : null;
  },
  trackSrc(i) { return this.base + this.tracks[i % this.tracks.length] + '.png'; }
};

window.PirateArt = function PirateArt({ name, alt = '', className = '', children, title }) {
  const [failed, setFailed] = React.useState(false);
  const src = window.PirateAssets.src(name);
  if (!src && !children) return null; // peça sem equivalente na nova identidade (ex.: chão de areia)
  if (failed || !src) return <span className={'pirate-art-fallback ' + className} role={alt ? 'img' : undefined} aria-label={alt || undefined} aria-hidden={!alt} title={title}>{children || '🏴‍☠️'}</span>;
  return <img src={src} alt={alt}
    className={'pirate-art ' + className} draggable="false" title={title}
    onError={() => setFailed(true)} />;
};

window.PirateScenery = function PirateScenery() {
  return <div className="pirate-scenery" aria-hidden="true">
    <div className="pirate-island pirate-island-left">
      <window.PirateArt name="patch-sand" className="pirate-island-ground" />
      <window.PirateArt name="palm-bend" className="pirate-island-palm" />
      <window.PirateArt name="rocks-sand-a" className="pirate-island-rock" />
    </div>
    <div className="pirate-island pirate-island-right">
      <window.PirateArt name="patch-grass" className="pirate-island-ground" />
      <window.PirateArt name="palm-straight" className="pirate-island-palm" />
      <window.PirateArt name="chest" className="pirate-island-rock" />
    </div>
  </div>;
};
