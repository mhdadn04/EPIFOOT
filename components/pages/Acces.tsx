'use client';

export function Acces() {
  const rows: [string, number, number, number, number, number][] = [
    ['Vestiaire, calendrier, inscriptions, pointage, classement', 1, 1, 1, 1, 1],
    ['Publier des actus sur la vitrine', 0, 1, 1, 1, 1],
    ['Créer, annuler, reprogrammer des séances', 0, 0, 1, 1, 1],
    ['Lancer la présence QR, pointer à la main', 0, 0, 1, 1, 1],
    ['Saisir buteurs et passeurs', 0, 0, 1, 1, 1],
    ["Gérer l'effectif (fiches, import, export)", 0, 0, 1, 1, 1],
    ['Attribuer les rôles et leurs dates de fin', 0, 0, 0, 1, 1],
  ];
  return (
    <>
      <div className="page-head"><div><div className="sub">Staff</div><h1>Rôles & accès</h1></div><button className="btn primary">+ Attribuer un rôle</button></div>
      <table className="table matrix"><tr><th>Droit</th><th>Membre</th><th>Chargé com</th><th>Chargé tech*</th><th>Vice-président</th><th>Président</th></tr>
        {rows.map(([l, ...v]) => (
          <tr key={l}><td>{l}</td>{v.map((x, i) => <td className={x ? 'yes' : 'no'} key={i}>{x ? '✓' : '—'}</td>)}</tr>
        ))}
      </table>
      <p className="muted" style={{ fontSize: 13 }}>* Chargé tech : accès staff pendant le projet. À la date de fin, le compte repasse automatiquement en membre.</p>
      <div className="block-title"><h2>Attributions</h2></div>
      <table className="table"><tr><th>Membre</th><th>Rôle</th><th>Depuis</th><th>Fin</th><th></th></tr>
        <tr><td><b style={{ color: '#fff' }}>Mohamed ALASSANE</b></td><td><span className="chip c-gold">Président</span></td><td>01/10/2026</td><td>—</td><td></td></tr>
        <tr><td><b style={{ color: '#fff' }}>Tehronne TIGRI</b></td><td><span className="chip c-gold">Vice-président</span></td><td>01/10/2026</td><td>—</td><td><button className="btn sm">Modifier</button></td></tr>
        <tr><td><b style={{ color: '#fff' }}>Rayann</b></td><td><span className="chip c-blue">Chargé tech</span></td><td>20/12/2026</td><td style={{ color: 'var(--gold)' }}>28/02/2027</td><td><button className="btn sm">Modifier</button></td></tr>
        <tr><td><b style={{ color: '#fff' }}>Godsave ABALLO</b></td><td><span className="chip c-violet">Chargé com</span></td><td>01/10/2026</td><td>—</td><td><button className="btn sm">Modifier</button></td></tr>
      </table>
    </>
  );
}
