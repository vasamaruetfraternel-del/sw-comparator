// Texte des badges de buffs, tiré des descriptions des sorts et éveils : effet exact, cible, déclencheur, durée, limites.
// API : buffBadges(nm, slot), buffTitle(id), buffTip(nm, id). slot = 'basic' | 'crit' | 'exclusive' | 5 | 7

const BFX_FAM = [
    ['crit_rate_nerf', /diminution du taux crit/i], ['crit_dmg_nerf', /diminution des dégâts crit/i], ['atk_nerf', /diminution de la puissance d'attaque/i],
    ['spd_nerf', /diminution de la vitesse d'attaque/i], ['def_nerf', /(diminution|réduction) de la défense/i], ['dodge_rate_nerf', /diminution de l'esquive/i],
    ['accuracy_nerf', /diminution de la précision/i], ['debuff_crit_taken', /dégâts critiques? reçus/i], ['super_taken', /reçus par super/i],
    ['crit_res', /résistance critique/i], ['crit_rate', /taux crit/i], ['crit_dmg', /dégâts critiques/i],
    ['crush_rate', /taux de (coups? (puissant|écrasant)|frappe)/i], ['crush_dmg', /dégâts (des |de )coups? (puissant|écrasant)/i],
    ['double_triple_dmg', /dégâts de coup double/i], ['double_hit', /(coups? doubles?|double coup)/i], ['triple_hit', /coups? triples?/i],
    ['skill_accel', /accélération (des|de la) compétence/i], ['spd', /vitesse d'attaque/i], ['move_spd', /vitesse de déplacement/i],
    ['atk', /puissance d'attaque/i], ['dmg_resist', /(résistance aux? dégâts|dégâts reçus)/i], ['vuln', /(point faible|faiblesse|diminution de la résistance|atténuation)/i],
    ['def', /défense/i], ['accuracy', /précision/i], ['dodge', /esquive/i], ['range', /portée de|portée \d/i], ['aoe_range', /rayon des dégâts/i],
    ['hp_max', /pv max/i], ['lifesteal', /aspiration/i], ['cc_eff', /efficacité des effets/i], ['cc_immune', /immunité/i],
    ['shield_hits', /bouclier à compte/i], ['endurance', /endurance/i], ['stealth_shield', /inv(in)?cibilité/i], ['protection_shield', /bouclier protection/i],
    ['strip_shield', /supprime les effets de bouclier/i], ['strip_debuff', /supprime les effets d'affaiblissement/i], ['remove_buff', /supprime les effets de renforcement/i],
    ['block_heal', /blocage de récup/i], ['block_shield', /blocage de bouclier/i], ['freeze', /gel /i], ['stun', /étourdissement/i], ['petrify', /pétrification/i],
    ['sleep', /sommeil/i], ['fear', /peur/i], ['provoke', /provocation/i], ['entrave', /entrave/i], ['blindness', /aveuglement/i], ['silence', /silence/i],
    ['bleed', /saignement/i], ['dot_burn', /brûlure/i], ['dot_poison', /empoisonnement/i], ['dot_chill', /congélation/i], ['regen', /récupération continue/i],
    ['magie_etrange', /magie étrange/i], ['chaleur_frenetique', /chaleur frénétique/i], ['farce_sorciere', /farce de sorcière/i], ['aura_demoniaque', /aura démoniaque/i],
    ['phase_lunaire', /phase (lunaire|pleine|nouvelle)/i], ['tourbillon', /phase lunaire change/i], ['tirs', /tirs supplémentaires/i], ['crit_sans_pause', /temps de pause d'attaque critique/i],
    ['amplify', /amplification/i], ['dmg', /(dégâts|amplification|détection)/i]
];
const BFX_STATE = { bleed: /saignement/i, burned: /brûlure/i, poisoned: /empoisonnement/i, frozen: /gel\b|congélation/i, stunned: /étourdi/i, petrified: /pétrifi/i, sleeping: /sommeil/i, blinded: /aveugl/i, tracedegivre: /trace de givre/i, solo: /cibles uniques/i, cc: /contrôle|entrave|provocation|altération/i, dot: /dégâts continus|empoisonnement|brûlure|saignement|congélation/i, immunity: /immunité/i, defdown: /défense/i, debuff: /affaiblissement/i, buff: /renforcement/i, aoe: /zone/i };
const BFX_SLOT = { basic: "Quand l'attaque de base touche", crit: "Quand l'attaque critique touche", exclusive: 'Quand la compétence exclusive touche', 5: 'Quand une attaque touche', 7: 'Quand une attaque touche' };
const BFX_GLO = [
    [/^Rock'n'roll/, 'Rockstar : Puissance d\'attaque +20%, montée à +30% (Rockstar II) sur Belle qui a déjà Rockstar I'],
    [/^Rockstar III/, "Puissance d'attaque +50%"], [/^Rockstar I$/, "Puissance d'attaque +20%"],
    [/^Vent de licorne/, 'Dégâts infligés +25%'], [/^(Une équipe, un esprit|Équipe parfaite)/, 'Dégâts infligés +30%'],
    [/Travail d'équipe/, "Par cumul : puissance d'attaque, taux critique et dégâts critiques +3%, jusqu'à 7 cumuls"],
    [/^Courage !/, 'Rend 3% des PV max'], [/^Flammes ténébreuses/, 'Brûlure : dégâts répétés'], [/^Maladie d'amour/, 'Empoisonnement : dégâts répétés'],
    [/^(Saignement|Brûlure|Empoisonnement|Congélation)$/, 'Dégâts répétés pendant la durée'],
    [/Bénédiction de Fran/, 'Bloque les nouveaux affaiblissements'], [/^Immunité aux contrôles/, 'Ne peut plus être étourdi, gelé, endormi, etc.'],
    [/^Immunité aux (affaiblissements|altérations)/, 'Bloque les nouveaux effets de ce type'],
    [/Saccage du phénix/, 'Dégâts +25% par cible touchée, 10 cibles au plus'], [/Souffle de régénération/, 'Ressuscite avec 100% des PV, 1 fois par combat'], [/Autorité du phénix/, 'Autorité du phénix : dégâts infligés +25%'],
    [/Happy box/, 'À 5 cumuls, toute l\'équipe gagne taux critique, dégâts critiques et précision +10%'], [/Merry box/, 'À 5 cumuls, toute l\'équipe gagne taux et dégâts des coups puissants +10%, et puissance d\'attaque +10%'],
    [/Feu du renard/, 'À 20 charges, la compétence critique est lancée 2 fois'], [/^Tir puissant/, 'La compétence critique se recharge presque instantanément'],
    [/^Écho violet/, 'Chaque attaque a un écho de 2 coups à 35% des dégâts'], [/^Chaîne de malédictions/, 'Dégâts reçus +2% par affaiblissement sur la cible, 30% au plus'],
    [/^Lames multiples/i, 'La compétence exclusive peut faire des coups doubles et triples'], [/^Amplification/, "Augmente le coefficient d'attaque des coups"],
    [/^(Bouclier )?Endurance/, 'Empêche de mourir pendant la durée'], [/^(Bouclier )?Invincibilité/, 'Aucun dégât subi'], [/^Esquive absolue/, 'Esquive toutes les attaques'],
    [/Bouclier Limite/, 'Aucun coup ne peut retirer plus de 10% des PV max'], [/Périple d'Isis$/, 'Taux critique et taux de coups puissants : la moitié du bonus d\'Isis'],
    [/^Faiblesse de congélation/i, 'Dégâts reçus +15% tant que la cible est sous Congélation'], [/^Magie étrange/, 'Cumuls consommés par la compétence exclusive : +111% de dégâts chacun'], [/^(1 cumul .*)?Chaleur frénétique/, 'Cumuls : bonus à 10'], [/^Farce de sorcière/, 'Cumuls : plus il y en a, plus la compétence exclusive fait de dégâts'], [/^Aura démoniaque/, 'Cumuls : à 10 et 20, la compétence exclusive donne plus de bonus'], [/^Tirs supplémentaires/, 'Tire des projectiles en plus à chaque attaque'],
    [/^Furtivité/, 'Les attaques ennemies ne touchent plus'], [/^Bouclier à compte/, 'Annule ce nombre de coups reçus'], [/^Bouclier Protection/, 'Absorbe des dégâts à hauteur d\'une part des PV max'],
    [/^Blocage de récupération/, 'La cible ne peut plus être soignée'], [/^Blocage de bouclier/, 'La cible ne peut plus recevoir de bouclier'],
    [/^(Gel|Étourdissement|Pétrification|Sommeil|Peur)$/, 'Contrôle : la cible ne peut plus agir'], [/^Entrave$/, 'La cible ne peut plus se déplacer'], [/^Provocation$/, 'Force la cible à attaquer le lanceur'], [/^Silence$/, 'La cible ne peut plus utiliser ses compétences'], [/^Récupération continue/i, 'Rend des PV régulièrement'],
    [/^Détection de (point faible|faiblesse)\s*[-–]\s*(.+?) (?:de )?(\d+%)/i, m => `Dégâts +${m[3]} contre les cibles sous ${m[2]}`], [/^Exploitation de faiblesse - (.+?) (\d+%)/, m => `Dégâts +${m[2]} contre les cibles sous ${m[1]}`],
    [/^(?:Point faible|Faiblesse) - (.+?) (?:de )?(\d+%)/i, m => `Dégâts reçus +${m[2]} tant que la cible est sous ${m[1]}`], [/^Faiblesse à l'empoisonnement/i, 'Dégâts reçus +15% tant que la cible est empoisonnée'], [/^Faiblesse aux brûlures/i, 'Dégâts reçus +15% tant que la cible brûle'],
    [/Courte portée$/, m => /Partage/.test(m.input) ? 'Compte aussi comme allié mêlée pour les bonus de type' : ''], [/^Suppression du temps de pause/, 'Attaques critiques enchaînées sans attendre']
];
const bfxGloss = t => { for (const [re, g] of BFX_GLO) { const m = re.exec(t); if (m) return typeof g === 'function' ? g(m) : g; } return ''; };
// Ids dont le nom ne ressemble pas à la phrase du jeu
const BFX_ALIAS = { dgt_sup_20_atk: /proportionnels/, vuln_always_10: /dégâts de zone reçus/i, vuln_always_30: /Énergie Yin/, atk_100: /Énergie Yang/, atk_30: /Rock'n'roll/, atk_20: /Rock'n'roll|Rockstar I\b/, atk_50_cond: /Rockstar III/, crit_rate_10_team_cond: /Happy box/, crit_dmg_10_team_cond: /Happy box/, accuracy_10_team_cond: /Happy box/, crush_rate_10_team_cond: /Merry box/, crush_dmg_10_team_cond: /Merry box/, atk_10_team_cond: /Merry box/, crit_rate_100: /Feu du renard/, crit_rate_100_cond: /Feu du renard/, dot_burn: /Flammes ténébreuses/, dot_poison: /Maladie d'amour/, dmg_aoe_15: /par ennemi touché/, dmg_aoe_20: /par ennemi touché/, dmg_aoe_30: /par ennemi touché/, dmg_30_team: /Une équipe, un|Équipe parfaite/, dmg_25_team: /Vent de licorne/, target_weakness_immunity: /cibles d'immunité/, pull_target: /attire à sa position/, cd_reset_exclu_2S: /temps de recharge de la compétence exclusive/, dmg_dot_50: /Exploitation de faiblesse/, multi_hit_exclusive: /Lames multiples/, phoenix_revive_100: /Souffle de régénération/, dmg_25_team_cond: /Autorité du phénix/, crit_dmg_20_team: /dégâts critiques/, dmg_aoe_25_scaling_cond: /Saccage du phénix/, debuff_crit_taken_15: /super coup puissant reçus/, isis_journey: /Périple d'Isis :/, crit_rate_20_team_cond: /cumuls d'Aura démoniaque.*10/, atk_20_team_cond: /cumuls d'Aura démoniaque.*20 ou/, isis_journey_half_team: /moitié de l'effet/, excl_hit_count_x2: /compte comme 2/, range_stack_20_max100: /portée d'attaque/, strip_immunity: /supprime l'effet Immunité/, strip_debuff_team: /supprime les effets d'altération/, shield_hits_2: /Bouclier à compte/, cd_reset_proc: /Tir puissant|compté comme/, spd_20_cond: /en fonction du nombre d'utilisations/, dmg_15_team: /Bénédiction de Fran/, dmg_resist_30: /zone reçus/ };
const BFX_CACHE = new Map();
const bfxEsc = t => String(t).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const bfxCap = t => t ? t[0].toUpperCase() + t.slice(1) : t;

function bfxDesc(nm, slot) {
    if (typeof slot === 'string') return SKILLS(nm)[slot]?.desc || '';
    return (MONSTERS[nm]?.awakenings || []).find(a => a.level === slot)?.desc || '';
}
function bfxIds(nm, slot) {
    if (typeof slot === 'string') return SKILLS(nm)[slot]?.buffs || [];
    return (MONSTERS[nm]?.awakenings || []).find(a => a.level === slot)?.buffs || [];
}

// « Augmentation du taux critique de 20% » → « Taux critique +20% »
function bfxStat(t) {
    t = t.replace(/^(d'|l'effet |un effet |une |l')/i, '').replace(/des dégâts des dégâts infligés/i, 'des dégâts infligés').trim();
    const m = /^(cumul d')?(augmentation|accélération|diminution|réduction)\s+(?:de la |de l'|du |des |de )(.+?)\s*(?:de )?(niv\.\s*\d+|\d+(?:[.,]\d+)?\s*%|\d+)$/i.exec(t);
    if (!m) return bfxCap(t.replace(/^Augmentation de (?:la )?portée (\d+)/i, 'Portée +$1').replace(/(\d) %/g, '$1%'));
    if (m[1]) m[3] = m[3].replace(/^(de la |de l'|du |des )/, '');
    const plus = /^(aug|acc)/i.test(m[2]);
    const stat = /^acc/i.test(m[2]) ? 'accélération des compétences' : m[3].replace(/^accélération de la compétence/i, 'accélération des compétences');
    const val = /niv/i.test(m[4]) ? ' ' + m[4].replace(/\s/g, '') : ' ' + (plus ? '+' : '-') + m[4].replace(/\s/g, '');
    return bfxCap(stat) + val + (m[1] ? ' par cumul' : '');
}

function bfxParse(nm, slot) {
    const out = [];
    const lines = bfxDesc(nm, slot).replace(/’/g, "'").replace(/[ \u00a0]+/g, ' ').replace(/(\d) %/g, '$1%').replace(/(\d)\.(?=\d)/g, '$1,')
        .replace(/DGTS CRIT/g, 'dégâts critiques').replace(/taux CRIT\b/gi, 'taux critique').replace(/dégâts critique /g, 'dégâts critiques ')
        .replace(/\btir (double|triple)/g, 'coup $1').replace(/double coup/g, 'coup double').replace(/coups? écrasants?/g, 'coups puissants').replace(/dégâts de frappe/g, 'dégâts des coups puissants').replace(/taux de frappe/gi, 'taux de coups puissants')
        .replace(/surcritique/g, 'super coup puissant').replace(/Coup(s?) (puissant|double|triple)/g, 'coup$1 $2').replace(/taux de coup (puissant|double|triple)/gi, 'taux de coups $1s').replace(/dégâts de coup puissant/gi, 'dégâts des coups puissants').replace(/dégâts de coups puissants/gi, 'dégâts des coups puissants')
        .replace(/invicibilité/gi, 'Invincibilité').replace(/Évasion absolue/g, 'Esquive absolue').replace(/Bouclier de compte (\d+)/g, 'Bouclier à compte ($1 fois)')
        .replace(/dégâts des dégâts infligés/g, 'dégâts infligés').replace(/aux alliés (Mêlée|[Àà] distance)/g, 'aux alliés de type $1').replace(/(Lors)que qu'/g, '$1qu\'').replace(/pendant 5\. \(Temps/, 'pendant 5 sec. (Temps')
        .replace(/effet cumulable (?=Augmentation)/g, 'effet de cumul ').replace(/effet de cumul (?=Augmentation)/g, "effet de renforcement Cumul d'").replace(/Cumul d'Augmentation/g, "Cumul d'augmentation").split('\n').map(x => x.trim()).filter(Boolean);
    let hit = BFX_SLOT[slot];
    for (const raw of lines) {
        const aw = /^Éveille : (.+)$/.exec(raw);
        if (aw) { hit = /^Attaque critique$/.test(aw[1]) ? BFX_SLOT.crit : /^Attaque de base$/.test(aw[1]) ? BFX_SLOT.basic : `Quand « ${aw[1]} » touche`; continue; }
        if (/^Inflige (\d+ fois )?[\d.,]+% de la puissance d'attaque en dégâts/.test(raw)) continue;
        const e = { raw, hit, meta: [], who: '', when: '', side: 'self' };
        let t = raw;
        const take = (re, f) => { const m = re.exec(t); if (m) { t = (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).replace(/ +/g, ' ').trim(); f(m); } return !!m; };
        const perm = /suppression impossible/i.test(t), stack = /\((?:[^()]*, ?)?(?:effet )?cumulable/i.test(t);
        let pause = '', max = '';
        take(/\(Temps de pause : ([\d.,]+) sec\.?\)/i, m => pause = `1 fois toutes les ${m[1]} s au plus`);
        take(/\(Cet effet ne s'active qu'une fois toutes les ([\d.,]+) sec\.?\)/i, m => pause = `1 fois toutes les ${m[1]} s au plus`);
        take(/\(S'applique (?:jusqu')?à (\d+ ennemis)(?: max)?\)/i, m => max = `max ${m[1]}`) || take(/\([^()]*?(\d+ ?%?)(?: cumuls)? max\.?\)/i, m => max = `max ${m[1]}`) || take(/\([^()]*?(?:Jusqu'à|Max\.?) (\d+ ?%?)[^()]*\)/i, m => max = `max ${m[1]}`);
        t = t.replace(/\((?:suppression|effet|cumulable)[^()]*\)/gi, '').trim();
        // Déclencheur
        let m;
        if ((m = /^En cas d'attaque réussie(?: réussi)?(?: sur une cible en état d'Immunité)?, /.exec(t))) e.when = /Immunité, $/.test(m[0]) ? hit + ' une cible sous Immunité' : hit;
        else if ((m = /^En cas de coup puissant réussi, /.exec(t))) e.when = 'Sur un coup puissant';
        else if ((m = /^Lors d'une attaque réussie, /.exec(t))) e.when = hit;
        else if ((m = /^Au début du combat, /.exec(t))) e.when = 'Au début du combat';
        else if ((m = /^Sous Furtivité, /.exec(t))) e.when = 'Tant que Furtivité est active';
        else if ((m = /^((?:À chaque|Chaque fois|Lorsqu|Lors |Si |Toutes les|En cas|En utilisant|S'il|\d+ sec après)[^,]*(?:, si [^,]*)?), /.exec(t))) e.when = m[1];
        if (m) t = t.slice(m[0].length).replace(/^elle obtient sur elle-même/, 'obtient sur soi');
        else if ((m = /^(\d+) fois : /.exec(t))) { e.when = `Après ${m[1]} compétences exclusives réussies`; t = t.slice(m[0].length).replace(/ augmenté de (\d+%)/g, ' +$1').replace(/,/, ' et'); }
        else if (/ au début du combat/.test(t)) { e.when = 'Au début du combat'; t = t.replace(/ au début du combat/, ''); }
        t = t.replace(/\s*\.+$/, '').trim();
        if ((m = /^Si le lanceur possède l'effet (.+?), (inflige .+)$/i.exec(t))) { e.when += `, si ${m[1]} est actif`; t = m[2]; }
        if ((m = /phase Pleine lune/.exec(e.when)) && /reçus diminuent/.test(t)) {
            out.push({ ...e, meta: [], t: 'Dégâts infligés +25%', who: 'soi', when: 'Tant que la phase Pleine lune est active' }, { ...e, meta: [], t: 'Dégâts reçus -25%', who: 'soi', when: 'Tant que la phase Nouvelle lune est active' }); continue;
        }
        if (/^s'attribue la phase lunaire/i.test(t)) { Object.assign(e, { t: 'Phase lunaire', who: 'soi', d: 'Commence en Nouvelle lune, puis alterne avec Pleine lune à chaque compétence exclusive' }); out.push(e); continue; }
        if (/^Consomme tous les cumuls de Magie étrange/i.test(t)) { Object.assign(e, { t: 'Dégâts supplémentaires +111% par cumul de Magie étrange', who: 'soi', d: 'Consomme tous les cumuls, 7 au plus' }); out.push(e); continue; }
        if ((m = /^supprime les effets de contrôle et attribue .+? pendant ([\d,]+) sec\. Ensuite/i.exec(t))) {
            out.push({ ...e, meta: [m[1] + ' s'], t: 'Immunité aux contrôles', who: 'soi', d: 'Supprime les contrôles actifs et bloque les nouveaux' }, { ...e, meta: [], t: 'Compétence exclusive rechargée', who: 'soi', d: 'Temps de recharge restant -100%' }); continue;
        }
        if ((m = /^se confère .*?attaque de (\d+%) pendant (\d+) sec\.?,? et réduit .+? de (\d+%)/i.exec(t))) {
            out.push({ ...e, meta: [m[2] + ' s', 'cumulable'], t: `Puissance d'attaque +${m[1]} par cumul`, who: 'soi' }, { ...e, meta: [], t: `Temps de recharge de la compétence exclusive -${m[3]}`, who: 'soi' }); continue;
        }
        if ((m = /^réduit (?:son|le) temps de pause de (?:sa propre )?compétence exclusive de (\d+%)/i.exec(t)) || (m = /^réduit le temps de pause de sa propre compétence exclusive de (\d+%)/i.exec(t))) { Object.assign(e, { t: `Temps de recharge de la compétence exclusive -${m[1]}`, who: 'soi' }); if (pause) e.meta.push(pause); out.push(e); continue; }
        if ((m = /Diminution de la puissance d'attaque de (\d+%).*nombre d'ennemis/i.exec(t))) { Object.assign(e, { t: `Puissance d'attaque -${m[1]} par ennemi présent`, who: 'soi' }); e.meta.push('tout le combat'); if (max) e.meta.push(max); out.push(e); continue; }
        if (/^octroie aux alliés bénéficiant d'un effet de bouclier/i.test(t)) { t = t.replace(/ bénéficiant d'un effet de bouclier/, ''); e.shield = true; }
        if (/^attire à sa position/i.test(t)) { Object.assign(e, { t: 'Attire les ennemis sous Entrave', who: 'cible', side: 'foe', d: 'Les ramène à la position du lanceur' }); out.push(e); continue; }
        if (/^Les ennemis affectés par le cercle/.test(t)) { Object.assign(e, { t: 'Attire les ennemis du cercle Chaînes infernales', who: 'cible', side: 'foe', when: "Que l'attaque touche ou non" }); out.push(e); continue; }
        if ((m = /^inflige en plus (\d+) fois des dégâts équivalents à (\d+%)/i.exec(t))) { Object.assign(e, { t: `${m[1]} coups en plus à ${m[2]} de la puissance d'attaque`, who: 'cible', side: 'foe' }); out.push(e); continue; }
        if ((m = /^inflige des dégâts équivalents à (\d+%) .+? à (\d+) ennemis aléatoires dans un rayon de (\d+) ?m/i.exec(t))) { Object.assign(e, { t: `Dégâts de ${m[1]} de la puissance d'attaque`, who: `${m[2]} ennemis au hasard`, side: 'foe', d: `Dans un rayon de ${m[3]} m` }); out.push(e); continue; }
        if (/^Périple d'Isis : Obtient/.test(t)) { Object.assign(e, { t: "Périple d'Isis", who: 'soi', d: 'Bonus qui montent à 20, 50 et 100 compétences exclusives réussies dans le combat', when: 'Quand la compétence exclusive touche' }); out.push(e); continue; }
        if (/exclusive réussie compte comme 2/.test(t)) { Object.assign(e, { t: "Périple d'Isis monte 2 fois plus vite", who: 'soi', d: 'Chaque compétence exclusive réussie compte pour 2', when: 'Quand la compétence exclusive touche' }); out.push(e); continue; }
        if (/en fonction du nombre d'utilisations/.test(t)) { Object.assign(e, { t: 'Compteur de compétences critiques', who: 'soi', d: 'Donne les bonus indiqués dessous toutes les 2 et 4 utilisations', when: "À chaque attaque critique utilisée" }); out.push(e); continue; }
        if (/est compté comme 2 fois/.test(t)) { Object.assign(e, { t: 'Compteur 2 fois plus rapide', who: 'soi', d: 'Chaque compétence critique utilisée compte pour 2' }); out.push(e); continue; }
        if ((m = /renforcement Augmentation du taux critique de 30% à soi-même pendant 2 sec\. En cas de dégâts mortels/i.exec(t))) {
            out.push({ ...e, meta: ['2 s'], t: 'Taux critique +30%', who: 'soi' }, { ...e, meta: ['2 s'], t: 'Taux critique +30%', who: 'tous les alliés', side: 'team', when: e.when + ', après des dégâts mortels' }); continue;
        }
        if (/^attribue l'effet de renforcement Augmentation des dégâts critiques de 20% aux alliés pendant 10 sec\. En cas de dégâts mortels/i.test(t)) {
            out.push({ ...e, meta: ['10 s', 'cumulable'], t: 'Dégâts critiques +20%', who: 'tous les alliés', side: 'team' }, { ...e, meta: ['10 s'], t: 'Autorité du phénix', d: 'Dégâts infligés +25%', who: 'tous les alliés', side: 'team', when: e.when + ', après des dégâts mortels' }); continue;
        }
        const complex = /\. \S/.test(t) || /\b(Lorsque|consomm|charge|phase)/.test(t);
        // Dégâts en plus du sort
        if (/^Les dégâts infligés par le monstre augmentent/.test(t)) { e.t = 'Dégâts infligés +' + /[\d.,]+%/.exec(t)[0]; e.when = 'Toujours actif'; e.who = 'soi'; out.push(e); continue; }
        if ((m = /^inflige (?:([\d.,]+%) de )?dégâts supplémentaires|^inflige des dégâts supplémentaires/i.exec(t)) && !complex) {
            e.val = m[1] || ''; e.dmg = true; e.who = 'soi';
            const rest = t.slice(m[0].length).trim();
            e.t = 'Dégâts supplémentaires' + (e.val ? ' +' + e.val : '');
            const c = rest.replace(/^aux cibles uniques/, "s'il n'y a qu'une seule cible").replace(/^aux cibles/, 'si la cible est').replace('est en état', 'est en état').replace(/si la cible est de types/, 'si la cible est de type');
            if (/^si|^s'il/.test(c)) e.when = (e.when ? e.when + ', ' : '') + (e.when ? c : bfxCap(c)); else e.t += ' ' + rest.replace('dont vous disposez', 'actifs sur soi');
            if (max) e.meta.push(max);
            if (!e.when) e.when = hit;
            out.push(e); continue;
        }
        // Effets à cumuls : nom en titre, bonus au palier en explication
        const clean = x => (x.replace(/^tous les cumuls sont consommés(?: pour| :)? ?|^toutes les charges sont consommées pour ?/i, '').replace(/les effets de renforcement |l'effet de renforcement (?:d')?|un effet d'affaiblissement de /gi, '')
            .replace(/(?:Augmentation|Réduction) (?:de la |des |du |de l')([^,:]+?) de (\d+%)/gi, (y, a, v) => `${a} ${/^r/i.test(y) ? '-' : '+'}${v}`).replace(/^conférer aux/i, 'donne aux').replace(/^conférer à/i, 'donne à').replace(/^utiliser/i, 'lance').replace(/ pendant ([\d,]+) sec/g, ' pendant $1 s').replace(/ est appliqué pendant/, ' pendant').trim()).replace(/^./, c => c.toLowerCase());
        if ((m = /^(?:chaque attaque applique|obtient) (à la cible|sur soi) un cumul (?:de |d')(.+?) (?:pendant|d'une durée de) ([\d,]+) sec\. Lorsque .+? atteint (\d+) cumuls, (.+)$/i.exec(t))) {
            Object.assign(e, { t: m[2], who: /cible/.test(m[1]) ? 'cible' : 'soi', side: /cible/.test(m[1]) ? 'foe' : 'self', d: `À ${m[4]} cumuls : ${clean(m[5])}` });
            if (!e.when) e.when = 'À chaque attaque'; e.meta.push(`cumul ${m[3]} s`); if (pause) e.meta.push(pause); out.push(e); continue;
        }
        if ((m = /^charge un (Feu du renard) durant ([\d,]+) sec\. Lorsque (\d+) charges .+? accumulées, (.+)$/i.exec(t))) {
            Object.assign(e, { t: m[1], who: 'soi', d: `À ${m[3]} charges : ${clean(m[4])}` }); e.meta.push(`charge ${m[2]} s`); out.push(e); continue;
        }
        if (complex) { e.t = bfxCap(t.replace(/^attribue (?=l'effet de renforcement )/i, '').replace(/est amélioré et attribue l'effet de renforcement supplémentaire/, 'est amélioré et ajoute').replace(/est amélioré et attribue l'effet de renforcement à/, "est amélioré et s'applique à").replace(/l'effet de renforcement (?:supplémentaire )?/g, '').replace(/Augmentation (?:de la |des |du |de l')([^,:.]+?) de (\d+%)/gi, '$1 +$2').replace(/ pendant ([\d,]+) sec/g, ' pendant $1 s')); e.long = true; e.who = ''; if (pause) e.meta.push(pause); if (max) e.meta.push(max); if (stack) e.meta.push('cumulable'); out.push(e); continue; }
        // Durée, cible
        if (e.shield) e.meta.push('alliés avec bouclier seulement');
        let dur = '';
        take(/,? ?pendant ([\d.,]+) ?sec\.?/i, x => dur = x[1].replace(/[.,]$/, '') + ' s');
        if (!dur && e.when === 'Au début du combat') dur = 'tout le combat';
        take(/ ?(?:aux|à des) alliés de (?:type )?(?:à )?(courte portée|mêlée|longue portée|distance)/i, x => { e.who = /courte|mêlée/i.test(x[1]) ? 'alliés mêlée' : 'alliés distance'; e.side = 'team'; })
            || take(/ ?à un allié(?: à distance)?/i, x => { e.who = /distance/.test(x[0]) ? '1 allié distance' : '1 allié'; e.side = 'team'; })
            || (!/bénéficiant/.test(t) && take(/ ?aux alliés(, sauf soi-même)?/i, x => { e.who = x[1] ? 'autres alliés' : 'tous les alliés'; e.side = 'team'; }))
            || take(/ ?à tous les ennemis/i, () => { e.who = 'tous les ennemis'; e.side = 'foe'; })
            || take(/ ?(?:à soi-même|au lanceur|à lui-même|sur soi)/i, () => e.who = 'soi')
            || take(/ (?:à l'ennemi|à la cible)/i, () => { e.who = 'cible'; e.side = 'foe'; });
        if (/(reçus par super|^inflige|Point faible|Faiblesse)/i.test(t) && !e.who) { e.who = 'cible'; e.side = 'foe'; }
        if (/^(s'|se )/i.test(t) && !e.who) e.who = 'soi';
        const foe = /affaiblissement|dégâts continus|effet de contrôle|altération d'état (?!à)|Blocage de|Diminution de la puissance/i.test(t) && !/immunité|supprime|dégâts reçus|efficacité|infligés/i.test(t);
        if (!e.who && foe) { e.who = 'cible'; e.side = 'foe'; }
        if (!e.who && /^(applique|attribue|confère)/i.test(t)) e.who = 'soi';
        t = t.replace(/^(?:s'|se |lui )?(?:en plus |en supplément )?(?:attribue?t?|confère|applique|octroie|accorde|inflige|obtient)(?: également| en plus| en supplément| à nouveau)* ?/i, '')
            .replace(/^,? ?/, '').replace(/^en (?:plus|supplément) /, '')
            .replace(/^(?:l'|les |un |des )?effets? (?:de |d'|d’)?(?:\[?(?:renforcement|affaiblissement|dégâts continus|contrôle|altération d'état|cumuls?(?!able))\]?|bénéfiques?)(?: de | d'| )?/i, '')
            .replace(/^l'effet de bouclier /i, 'bouclier ').replace(/^(?:l'effet |un effet )(?:d'|de )?/i, '').replace(/^les effets de renforcement /i, '').replace(/^un cumul de /i, '+1 cumul de ').replace(/^(?=Continue)/, 'Récupération ').replace(/^Équipe, un/, 'Une équipe, un').replace(/^able /, '').replace(/^cumulable /i, '');
        if (dur) e.meta.push(dur); if (stack) e.meta.push('cumulable'); if (max) e.meta.push(max); if (pause) e.meta.push(pause); if (perm) e.meta.push('ne peut pas être retiré');
        const parts = t.split(/, (?=(?:d')?(?:augmentation|diminution|réduction|accélération))| et (?=(?:l'effet de renforcement |d')?(?:augmentation|accélération|diminution|réduction|écho|giclée))| et l'effet de (?=résurrection)/i);
        for (const p of parts) out.push({ ...e, meta: [...e.meta], t: bfxStat(p.replace(/^l'effet de renforcement /i, '').trim()) || bfxCap(t) });
    }
    return out;
}

function bfxScore(id, e) {
    const lab = BUFFS[id]?.label || '';
    if (BFX_ALIAS[id]?.test(e.raw)) return /Rock|box|Yin|Yang|Feu|licorne|quipe|phénix|moitié|Isis|Exploit/.test(e.raw) ? 14 : 8;
    if (/^real_/.test(id)) { const a = lab.replace(/’/g, "'").replace(/…$/, '').trim(); return e.raw.startsWith(a) ? 20 : e.raw.toLowerCase().slice(0, 60) === a.toLowerCase().slice(0, 60) ? 15 : 0; }
    const base = id.replace(/^(atk|dmg|spd|crit_rate|crit_dmg|crush_rate|crush_dmg)_team/, '$1');
    let sc = 0;
    const st = /^(dmg|vuln)_([a-z]+)/.exec(base);
    const stateKey = st && BFX_STATE[st[2]] ? st[2] : null;
    if (stateKey) { if (!BFX_STATE[stateKey].test(e.raw)) return 0; sc += 5; if (st[1] === 'dmg' && BFX_STATE[stateKey].test(e.t + ' ' + e.when)) sc += 3; if (st[1] === 'dmg' && !/dégâts|détection|point faible/i.test(e.raw)) return 0; if (/détection/i.test(e.raw) && !/_(10|15|20)$/.test(id)) sc -= 2; }
    else {
        const f = BFX_FAM.filter(([k]) => base.startsWith(k)).sort((a, b) => b[0].length - a[0].length)[0];
        if (!f || !(f[1].test(e.t) || f[1].test(e.raw))) return 0;
        sc += f[1].test(e.t) ? 5 : 2;
        if (/^dmg_\d/.test(base) && e.dmg) sc -= 2;
        const own = BFX_FAM.find(([, r]) => r.test(e.t)); if (own && own[0] === f[0]) sc += 3;
    }
    const n = /_(\d+)/.exec(base);
    if (n) { if (new RegExp('(^|\\D)' + n[1] + '(\\D|$)').test(e.t)) sc += 4; else if (/\d%/.test(e.t)) sc -= 4; }
    const team = !!BUFFS[id]?.team; sc += (team === (e.side === 'team')) ? 1 : -1;
    if (/_melee/.test(id)) sc += /mêlée/.test(e.who) ? 1 : -1;
    if (/_range($|_)/.test(id) && !/^(aoe_)?range/.test(id)) sc += /distance/.test(e.who) ? 1 : -1;
    return sc;
}

// Effets d'un sort/éveil, chacun relié à son id de BUFFS
function bfxEffects(nm, slot) {
    const key = nm + '|' + slot;
    if (BFX_CACHE.has(key)) return BFX_CACHE.get(key);
    const eff = bfxParse(nm, slot), pairs = [], ids = [...new Set(bfxIds(nm, slot))];
    ids.forEach(id => eff.forEach((e, i) => { const s = bfxScore(id, e); if (s > 1) pairs.push([s, id, i]); }));
    pairs.sort((a, b) => b[0] - a[0]);
    const done = new Set();
    for (const [, id, i] of pairs) {
        const e = eff[i];
        if (done.has(id) || (e.id && !e.long && !BFX_ALIAS[id]?.test(e.raw))) continue;
        done.add(id); e.ids = [...(e.ids || []), id]; if (!e.id) e.id = id;
    }
    eff.forEach(e => {
        const n = e.id && !/^real_/.test(e.id) && /_(\d+)/.exec(e.id);
        if (!n) return;
        if (/niv\.\d+/.test(e.t)) e.t = e.t.replace(/niv\.\d+/, (/_nerf_/.test(e.id) ? '-' : '+') + n[1] + '%');
        else if (e.dmg && !e.val) e.t = e.t.replace('Dégâts supplémentaires', `Dégâts supplémentaires +${n[1]}%`);
    });
    eff.forEach(e => {
        e.t = e.t.replace(/^Suivants en fonction/, 'Bonus en fonction').replace(/^Altération d'état /, '').replace(/^Au lieu de Tirs supplémentaires x2, attribue l'effet de renforcement (.+)$/, '$1 (au lieu de x2)');
        e.t = e.t.replace(/^(.+?) niv\.(\d+)$/, (x, n, v) => /^(Bouclier|Atténuation)/.test(n) ? `${n} (niveau ${v})` : `${n} ${/diminution|réduction/i.test(e.raw) ? 'réduit' : 'augmenté'}${/^Vitesse/.test(n) ? 'e' : ''} (niveau ${v})`);
        if (!e.who && /^Lorsque le lanceur/.test(e.when)) e.who = 'soi';
        e.when = e.when.replace(/^(Toutes les \d+ utilisations)$/, "$1 de l'attaque critique");
        e.t = e.t.replace(/ proportionnels au nombre d'effets d'(affaiblissement|altération d'état)/, (x, a) => /\+\d+%/.test(e.t) ? ` par effet d'${a}` : ` selon le nombre d'effets d'${a}`)
            .replace(" proportionnels au nombre d'effets de renforcement", ' selon le nombre de renforcements').replace(" proportionnels aux cumuls de Farce de sorcière de l'ennemi", ' selon les cumuls de Farce de sorcière')
            .replace(/^(\d+ cumuls?) de l'effet (?:Cumul d')?augmentation (?:de la |des |du |de l')(.+?) (?:de )?(\d+%)/i, (x, n, a, v) => `${bfxCap(a)} +${v} (${n})`).replace(' , et réduit', ' et réduit');
        if (!e.when && !/^(Les ennemis|Périple|Chaque|Attribue les|Au lieu)/.test(e.t)) e.when = e.hit;
        if (!e.d) e.d = bfxGloss(e.t);
    });
    // Bonus donnés par un effet à cumuls : rattachés à cet effet
    ids.filter(id => !done.has(id)).forEach(id => {
        const base = id.replace(/_team/, ''), n = /_(\d+)/.exec(base), f = BFX_FAM.filter(([k]) => base.startsWith(k)).sort((a, b) => b[0].length - a[0].length)[0];
        const e = n && f && eff.find(x => x.d && f[1].test(x.d) && x.d.includes(n[1] + '%'));
        if (e) { done.add(id); e.ids = [...(e.ids || []), id]; if (!e.id) e.id = id; }
    });
    const res = { eff, left: ids.filter(id => !done.has(id)) };
    BFX_CACHE.set(key, res);
    return res;
}
// Libellés abrégés de BUFFS écrits en entier
const bfxLong = t => t.replace(/Dég\./g, 'Dégâts').replace(/Dégâts Crit\b/g, 'Dégâts critiques').replace(/Taux Crit\b/g, 'Taux critique').replace(/Résist\. Crit(ique)?\b/g, 'Résistance critique').replace(/Résist\. Dégâts/g, 'Résistance aux dégâts').replace(/Résist\./g, 'Résistance')
    .replace(/Accél\. Compétences/g, 'Accélération des compétences').replace(/Vit\. ATQ/g, "Vitesse d'attaque").replace(/Vit\. Déplacement/g, 'Vitesse de déplacement').replace(/(Dégâts|Taux) (?:de )?Coup (Puissant|Écrasant)/g, (x, a) => a === 'Taux' ? 'Taux de coups puissants' : 'Dégâts des coups puissants')
    .replace(/Dégâts Coups Doubles\/Triples|Dégâts Coups multiples/g, 'Dégâts des coups doubles et triples').replace(/Taux Coup/g, 'Taux de coup').replace(/\bCoup (Double|Triple) \+/g, (x, a) => `Taux de coups ${a.toLowerCase()}s +`).replace(/Coef(ficient)? d'ATQ/g, "Coefficient d'attaque").replace(/\bATQ\b/g, "Puissance d'attaque").replace(/\bDEF\b/g, 'Défense')
    .replace(/Dégâts \/ Nb Buffs/, 'Dégâts selon le nombre de renforcements').replace(/Dégâts \/ Nb Debuffs/, "Dégâts selon le nombre d'affaiblissements").replace(/ ?\((CC)\)/g, ' (contrôle)').replace(/sous CC/g, 'sous contrôle').replace(/Efficacité CC/, 'Efficacité des contrôles').replace(/Immunité CC/, 'Immunité aux contrôles').replace(/sous DoT/, 'sous dégâts continus').replace(/\bsup(p)?\. /g, 'supplémentaires ')
    .replace(/Comp(étence)?\. ?Excl\./g, 'compétence exclusive').replace(/Compétence Excl\./g, 'compétence exclusive').replace(/Reset CD/g, 'recharge immédiate :').replace(/\/stack/g, ' par cumul').replace(/\/cumul/g, ' par cumul').replace(/×10 stacks/, '10 cumuls').replace(/All(ié|iés) type (?:À )?(mêlée|distance)/gi, (x, a, b) => `(alliés ${b.toLowerCase()})`).replace(/ (?:ALLIÉS|Alliés)(?= |$)/, '').replace(/\(sur mort d'allié, 2 sec\)/, "(2 s, à la mort d'un allié)");
// Noms clairs quand le libellé de BUFFS ne se déplie pas tout seul
const BFX_NOM = {"real_10230502": "Vitesse de déplacement réduite (cible)", "real_10230510": "Vitesse de déplacement réduite (cible)", "real_10080510": "Vitesse de déplacement augmentée (équipe)", "real_10320510": "Bouclier Protection (équipe)", "real_11050502": "Atténuation (cible)", "real_41000043": "Furtivité (3 s)", "dodge_3s": "Esquive absolue (3 s)", "move_spd_200": "Vitesse de déplacement +200% (3 s)", "def_nerf_20": "Défense de la cible -20%", "stealth_shield": "Bouclier Invincible (3 s)", "crit_rate_50": "Taux critique +50% (5 s)", "crit_rate_nerf_20": "Taux critique de la cible -20%", "crit_res_10_cond": "Résistance critique +10% (2 s)", "cc_immune_self_react": "Immunité aux contrôles (2 s) et compétence exclusive rechargée", "lifesteal_15_cond": "Vol de vie : 15% des dégâts", "atk_nerf_20": "Puissance d'attaque de la cible -20%", "protection_shield_team": "Bouclier Protection : 50% des PV max (équipe)", "hp_max_15": "PV max +15%", "fear_25": "Peur (2,5 s)", "cc_immune_team_30": "Immunité aux contrôles (équipe, 30 s)", "block_shield": "Détection de bouclier (cible)", "real_41000137": "Courage ! (équipe)", "atk_up_stack": "Puissance d'attaque +1% par cumul (100 cumuls max)", "protection_shield": "Bouclier Protection : 50% des PV max", "real_41000117": "Éclosion (10 s)", "atk_down_ennemy_count": "Puissance d'attaque -5% par ennemi présent (60% max)", "target_weakness_immunity": "Dégâts +30% contre les cibles sous Immunité (10 s)", "real_40000079": "Bouclier Limite au début du combat (équipe, 7 s)", "real_40000078": "Partage de classe : courte portée", "real_40000097": "Partage de classe : à distance", "real_41000132": "Attire les ennemis du cercle Chaînes infernales", "cd_reset_exclu_2S": "Recharge de la compétence exclusive -10% (toutes les 2 s au plus)", "multi_hit_exclusive": "Lames multiples : coups doubles et triples sur la compétence exclusive", "real_41000165": "Braise inextinguible", "phoenix_revive_100": "Résurrection avec 100% des PV (1 fois par combat)", "dmg_aoe_25_scaling_cond": "Saccage du phénix : dégâts +25% par cible touchée (10 max)", "atk_30_stack_lethal_cond": "Puissance d'attaque +30% à chaque dégât mortel subi (150% max)", "silence": "Silence (2,5 s)", "isis_journey": "Périple d'Isis : taux critique et coups puissants +10%, +20% puis +50%", "excl_hit_count_x2": "Périple d'Isis monte 2 fois plus vite", "dodge_abs_excl": "Esquive absolue (1,5 s) après la compétence exclusive", "tirs_x2": "Tirs supplémentaires ×2 (4 s)", "tirs_x4": "Tirs supplémentaires ×4 (8 s)", "crit_sans_pause": "Attaque critique sans temps de recharge (4 s)"};
function buffTitle(id) {
    const b = BUFFS[id]; if (!b) return id;
    if (BFX_NOM[id]) return BFX_NOM[id];
    if (/…$|\.\.\.$/.test(b.label)) {
        for (const nm in MONSTERS) for (const slot of ['basic', 'crit', 'exclusive', 5, 7])
            if (bfxIds(nm, slot).includes(id)) { const e = bfxEffects(nm, slot).eff.find(x => (x.ids || []).includes(id)); if (e) return e.t + (e.who && e.who !== 'soi' ? ` (${e.who})` : ''); }
    }
    return bfxLong(b.label.replace(/,? ?\(?(?:conditionnel|Cond\.?)\)?$/i, '').replace(/, condition?n?e?l?\)/i, ')'));
}
function buffTip(nm, id) {
    const out = [];
    for (const slot of ['basic', 'crit', 'exclusive', 5, 7])
        if (bfxIds(nm, slot).includes(id)) {
            const e = bfxEffects(nm, slot).eff.find(x => (x.ids || []).includes(id));
            const src = { basic: 'Attaque de base', crit: 'Attaque critique', exclusive: 'Compétence exclusive', 5: 'Éveil 5', 7: 'Éveil 7' }[slot];
            out.push(e ? [`${nm}, ${src}`, e.t + (e.who ? ` (${e.who})` : ''), e.d, e.when, e.meta.join(' · ')].filter(Boolean).join('\n') : `${nm}, ${src}\n${buffTitle(id)}`);
        }
    return out.join('\n\n') || buffTitle(id);
}
// Déclencheur et limites d'un buff pour un monstre, sur une ligne par sort concerné
function buffWhen(nm, id, slots = ['basic', 'crit', 'exclusive', 5, 7]) {
    const out = [];
    for (const slot of slots)
        if (bfxIds(nm, slot).includes(id)) {
            const e = bfxEffects(nm, slot).eff.find(x => (x.ids || []).includes(id));
            if (e) out.push([e.when, ...e.meta.filter(x => !/retiré/.test(x))].filter(Boolean).join(' · '));
        }
    return [...new Set(out)];
}
function buffBadges(nm, slot) {
    const { eff } = bfxEffects(nm, slot);
    const card = (color, cls, t, who, when, meta, d) => `<div class="bfx${cls}" style="--bc:${color}"><div class="bfx-t">${bfxEsc(t)}${who ? `<em class="bfx-who">${bfxEsc(who)}</em>` : ''}</div>${d ? `<div class="bfx-d">${bfxEsc(d)}</div>` : ''}${when ? `<div class="bfx-q">${bfxEsc(when)}</div>` : ''}${meta.length ? `<div class="bfx-m">${meta.map(x => `<span>${bfxEsc(x)}</span>`).join('')}</div>` : ''}</div>`;
    const html = eff.map(e => {
        const b = BUFFS[e.id], cond = !!(b?.cond) || !/^(Au début du combat|Toujours actif|)$/.test(e.when) && !/ touche$/.test(e.when);
        return card(b?.color || (e.side === 'foe' ? '#b070e0' : '#c8a86a'), (e.side === 'team' ? ' team' : '') + (cond ? ' cond' : '') + (e.t.length > 90 ? ' long' : ''), e.t, e.who, e.when, e.meta, e.d);
    });
    return html.length ? `<div class="bfx-list">${html.join('')}</div>` : '';
}
// Lignes « Monstre : déclencheur » affichées sous un buff
function buffWhenRows(list, id) {
    return list.flatMap(([nm, slots]) => buffWhen(nm, id, slots).filter(Boolean).map(w => `<div><b>${bfxEsc(nm)}</b> : ${bfxEsc(w)}</div>`)).join('');
}
// Un buff utilisé mais absent de BUFF_CATS resterait invisible dans les synergies et les filtres : on le range ici
(() => {
    const known = new Set(Object.values(BUFF_CATS).flatMap(c => c.ids));
    const cat = id => /_team|_melee|_range(_|$)/.test(id) ? 'team' : /^(dot_|remove_buff|pull_|farce|super_taken|debuff|vuln)/.test(id) ? 'dot' : /^(crit|crush)/.test(id) ? 'crit' : /^(spd|skill_accel|cd_)/.test(id) ? 'spd' : /^(def|dmg_resist|hp_|protection)/.test(id) ? 'def' : 'atk';
    for (const nm in MONSTERS) for (const slot of ['basic', 'crit', 'exclusive', 5, 7])
        for (const id of bfxIds(nm, slot)) if (BUFFS[id] && !known.has(id)) { known.add(id); BUFF_CATS[cat(id)].ids.push(id); }
})();
