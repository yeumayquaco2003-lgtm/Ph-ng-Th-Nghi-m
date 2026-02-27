
import { Chemical } from './types';

export const CHEMICALS: Chemical[] = [
  // --- Axit (Acida) ---
  { id: 'hcl', name: 'Axit Clohydric', latinName: 'Acidum hydrochloricum', formula: 'HCl', type: 'ACID', baseColor: '#ffffff05', concentration: 1, state: 'liquid', hazardLevel: 'CAUTION' },
  { id: 'h2so4_dilute', name: 'Axit Sunfuric loãng', latinName: 'Acidum sulfuricum dilutum', formula: 'H2SO4', type: 'ACID', baseColor: '#ffffff08', concentration: 1, state: 'liquid', hazardLevel: 'CAUTION' },
  { id: 'h2so4_conc', name: 'Axit Sunfuric đặc', latinName: 'Acidum sulfuricum concentratum', formula: 'H2SO4', type: 'ACID', baseColor: '#ffffff15', concentration: 18, state: 'liquid', hazardLevel: 'DANGER' },
  { id: 'hno3', name: 'Axit Nitric', latinName: 'Acidum nitricum', formula: 'HNO3', type: 'ACID', baseColor: '#ffffff05', concentration: 1, state: 'liquid', hazardLevel: 'DANGER' },
  { id: 'ch3cooh', name: 'Axit Axetic', latinName: 'Acidum aceticum', formula: 'CH3COOH', type: 'ACID', baseColor: '#ffffff05', concentration: 1, state: 'liquid', hazardLevel: 'SAFE' },

  // --- Bazơ & Oxit ---
  { id: 'naoh', name: 'Natri Hydroxit', latinName: 'Natrii hydroxidum', formula: 'NaOH', type: 'BASE', baseColor: '#ffffff05', concentration: 1, state: 'liquid', hazardLevel: 'DANGER' },
  { id: 'koh', name: 'Kali Hydroxit', latinName: 'Kalii hydroxidum', formula: 'KOH', type: 'BASE', baseColor: '#ffffff05', concentration: 1, state: 'liquid', hazardLevel: 'DANGER' },
  { id: 'caoh2', name: 'Canxi Hydroxit', latinName: 'Calcii hydroxidum', formula: 'Ca(OH)2', type: 'BASE', baseColor: '#ffffff15', concentration: 0.1, state: 'liquid', hazardLevel: 'SAFE' },
  { id: 'baoh2', name: 'Bari Hydroxit', latinName: 'Barii hydroxidum', formula: 'Ba(OH)2', type: 'BASE', baseColor: '#ffffff15', concentration: 0.1, state: 'liquid', hazardLevel: 'CAUTION' },
  { id: 'cao', name: 'Canxi Oxit (Vôi sống)', latinName: 'Calcii oxidum', formula: 'CaO', type: 'OXIDE', baseColor: '#f8fafc', concentration: 1, state: 'solid', hazardLevel: 'CAUTION' },
  { id: 'cuo', name: 'Đồng(II) Oxit', latinName: 'Cupri oxidum', formula: 'CuO', type: 'OXIDE', baseColor: '#0f172a', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'fe2o3', name: 'Sắt(III) Oxit', latinName: 'Ferri oxidum', formula: 'Fe2O3', type: 'OXIDE', baseColor: '#7f1d1d', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'mno2', name: 'Mangan Dioxit', latinName: 'Mangani dioxidum', formula: 'MnO2', type: 'OXIDE', baseColor: '#020617', concentration: 1, state: 'solid', hazardLevel: 'CAUTION' },
  { id: 'h2o2', name: 'Oxi già', latinName: 'Hydrogenii peroxidum', formula: 'H2O2', type: 'OXIDE', baseColor: '#ffffff05', concentration: 1, state: 'liquid', hazardLevel: 'CAUTION' },

  // --- Muối (Salis) ---
  { id: 'nacl', name: 'Natri Clorua', latinName: 'Natrii chloridum', formula: 'NaCl', type: 'SALT', baseColor: '#ffffff05', concentration: 1, state: 'liquid', hazardLevel: 'SAFE' },
  { id: 'cuso4', name: 'Đồng(II) Sunfat', latinName: 'Cupri sulfas', formula: 'CuSO4', type: 'SALT', baseColor: '#2563eb66', concentration: 0.5, state: 'liquid', hazardLevel: 'CAUTION' },
  { id: 'agno3', name: 'Bạc Nitrat', latinName: 'Argenti nitras', formula: 'AgNO3', type: 'SALT', baseColor: '#ffffff05', concentration: 0.1, state: 'liquid', hazardLevel: 'DANGER' },
  { id: 'bacl2', name: 'Bari Clorua', latinName: 'Barii chloridum', formula: 'BaCl2', type: 'SALT', baseColor: '#ffffff05', concentration: 0.5, state: 'liquid', hazardLevel: 'DANGER' },
  { id: 'kmno4', name: 'Kali Pemanganat', latinName: 'Kalii permanganas', formula: 'KMnO4', type: 'SALT', baseColor: '#701a75cc', concentration: 0.1, state: 'liquid', hazardLevel: 'CAUTION' },
  { id: 'fecl3', name: 'Sắt(III) Clorua', latinName: 'Ferri chloridum', formula: 'FeCl3', type: 'SALT', baseColor: '#9a3412aa', concentration: 0.5, state: 'liquid', hazardLevel: 'CAUTION' },
  { id: 'caco3', name: 'Canxi Cacbonat', latinName: 'Calcii carbonas', formula: 'CaCO3', type: 'SALT', baseColor: '#f1f5f9', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'ki', name: 'Kali Iôđua', latinName: 'Kalii iodidum', formula: 'KI', type: 'SALT', baseColor: '#ffffff05', concentration: 0.5, state: 'liquid', hazardLevel: 'SAFE' },
  { id: 'pbno32', name: 'Chì(II) Nitrat', latinName: 'Plumbi nitras', formula: 'Pb(NO3)2', type: 'SALT', baseColor: '#ffffff05', concentration: 0.2, state: 'liquid', hazardLevel: 'DANGER' },

  // --- Kim loại (Metalla) ---
  { id: 'li', name: 'Liti', latinName: 'Lithium', formula: 'Li', type: 'METAL', baseColor: '#94a3b8', concentration: 1, state: 'solid', hazardLevel: 'DANGER' },
  { id: 'k', name: 'Kali', latinName: 'Kalium', formula: 'K', type: 'METAL', baseColor: '#cbd5e1', concentration: 1, state: 'solid', hazardLevel: 'DANGER' },
  { id: 'na', name: 'Natri', latinName: 'Natrium', formula: 'Na', type: 'METAL', baseColor: '#e2e8f0', concentration: 1, state: 'solid', hazardLevel: 'DANGER' },
  { id: 'ca', name: 'Canxi', latinName: 'Calcium', formula: 'Ca', type: 'METAL', baseColor: '#f1f5f9', concentration: 1, state: 'solid', hazardLevel: 'CAUTION' },
  { id: 'mg', name: 'Magie', latinName: 'Magnesium', formula: 'Mg', type: 'METAL', baseColor: '#94a3b8', concentration: 1, state: 'solid', hazardLevel: 'CAUTION' },
  { id: 'al', name: 'Nhôm', latinName: 'Aluminium', formula: 'Al', type: 'METAL', baseColor: '#cbd5e1', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'zn', name: 'Kẽm', latinName: 'Zincum', formula: 'Zn', type: 'METAL', baseColor: '#64748b', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'fe', name: 'Sắt', latinName: 'Ferrum', formula: 'Fe', type: 'METAL', baseColor: '#475569', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'sn', name: 'Thiếc', latinName: 'Stannum', formula: 'Sn', type: 'METAL', baseColor: '#94a3b8', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'pb', name: 'Chì', latinName: 'Plumbum', formula: 'Pb', type: 'METAL', baseColor: '#334155', concentration: 1, state: 'solid', hazardLevel: 'CAUTION' },
  { id: 'cu', name: 'Đồng', latinName: 'Cuprum', formula: 'Cu', type: 'METAL', baseColor: '#b45309', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'ag', name: 'Bạc', latinName: 'Argentum', formula: 'Ag', type: 'METAL', baseColor: '#f8fafc', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'hg', name: 'Thủy ngân', latinName: 'Hydrargyrum', formula: 'Hg', type: 'METAL', baseColor: '#94a3b8', concentration: 1, state: 'liquid', hazardLevel: 'DANGER' },
  { id: 'au', name: 'Vàng', latinName: 'Aurum', formula: 'Au', type: 'METAL', baseColor: '#fbbf24', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'pt', name: 'Bạch kim', latinName: 'Platinum', formula: 'Pt', type: 'METAL', baseColor: '#e2e8f0', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },

  // --- Phi kim (Metalloida) ---
  { id: 's', name: 'Lưu huỳnh', latinName: 'Sulfur', formula: 'S', type: 'NON_METAL', baseColor: '#fde047', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'c', name: 'Cacbon', latinName: 'Carboneum', formula: 'C', type: 'NON_METAL', baseColor: '#020617', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'p', name: 'Photpho đỏ', latinName: 'Phosphorus', formula: 'P', type: 'NON_METAL', baseColor: '#991b1b', concentration: 1, state: 'solid', hazardLevel: 'CAUTION' },
  { id: 'i2', name: 'Dung dịch Iốt', latinName: 'Iodum', formula: 'I2', type: 'NON_METAL', baseColor: '#451a03cc', concentration: 0.05, state: 'liquid', hazardLevel: 'CAUTION' },
  { id: 'br2', name: 'Nước Brom', latinName: 'Bromum', formula: 'Br2', type: 'NON_METAL', baseColor: '#7c2d12cc', concentration: 0.1, state: 'liquid', hazardLevel: 'DANGER' },
  { id: 'cl2', name: 'Khí Clo', latinName: 'Chlorum', formula: 'Cl2', type: 'NON_METAL', baseColor: '#fde047aa', concentration: 1, state: 'gas', hazardLevel: 'DANGER' },
  { id: 'h2', name: 'Khí Hidro', latinName: 'Hydrogenium', formula: 'H2', type: 'NON_METAL', baseColor: '#ffffff00', concentration: 1, state: 'gas', hazardLevel: 'CAUTION' },
  { id: 'o2', name: 'Khí Oxi', latinName: 'Oxygenium', formula: 'O2', type: 'NON_METAL', baseColor: '#ffffff00', concentration: 1, state: 'gas', hazardLevel: 'SAFE' },

  // --- Hợp chất hữu cơ ---
  { id: 'sucrose', name: 'Đường Saccarozơ', latinName: 'Saccharum', formula: 'C12H22O11', type: 'ORGANIC', baseColor: '#ffffffcc', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'glucose', name: 'Đường Glucozơ', latinName: 'Glucosum', formula: 'C6H12O6', type: 'ORGANIC', baseColor: '#ffffff', concentration: 1, state: 'solid', hazardLevel: 'SAFE' },
  { id: 'starch', name: 'Hồ tinh bột', latinName: 'Amylum', formula: '(C6H10O5)n', type: 'ORGANIC', baseColor: '#ffffff33', concentration: 1, state: 'liquid', hazardLevel: 'SAFE' },
  { id: 'c2h5oh', name: 'Rượu Etylic', latinName: 'Ethanol', formula: 'C2H5OH', type: 'ORGANIC', baseColor: '#ffffff05', concentration: 17, state: 'liquid', hazardLevel: 'CAUTION' },

  // --- Chỉ thị (Indicators) ---
  { id: 'litmus', name: 'Quỳ tím', latinName: 'Lacca musica', formula: 'Litmus', type: 'INDICATOR', baseColor: '#a855f722', concentration: 0.01, state: 'liquid', hazardLevel: 'SAFE' },
  { id: 'phenolphthalein', name: 'Phenolphthalein', latinName: 'Phenolphthaleinum', formula: 'C20H14O4', type: 'INDICATOR', baseColor: '#ffffff05', concentration: 0.01, state: 'liquid', hazardLevel: 'SAFE' },

  // --- Khác ---
  { id: 'water', name: 'Nước cất', latinName: 'Aqua destillata', formula: 'H2O', type: 'WATER', baseColor: '#ffffff05', concentration: 55.5, state: 'liquid', hazardLevel: 'SAFE' },
];

export const INDICATOR_RULES = {
  phen: {
    acid: '#ffffff05',   // Colorless
    neutral: '#ffffff05', // Colorless
    base: '#db2777cc'    // Pink/Magenta
  },
  litmus: {
    acid: '#ef444499',    // Red
    neutral: '#a855f744', // Purple
    base: '#2563eb99'     // Blue
  }
};
