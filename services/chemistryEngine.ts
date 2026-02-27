
import { Chemical, ReactionResult, Container, Stoichiometry } from '../types';
import { INDICATOR_RULES } from '../constants';

const MOLAR_MASSES: Record<string, number> = {
  'HCl': 36.5, 'H2SO4': 98, 'NaOH': 40, 'Zn': 65.4, 'Mg': 24.3, 'Fe': 55.8, 'Na': 23, 'K': 39.1,
  'H2O': 18, 'Na2CO3': 106, 'BaCl2': 208.2, 'CuSO4': 159.6, 'AgNO3': 169.9, 'H2': 2, 'CO2': 44,
  'Cu(OH)2': 97.6, 'BaSO4': 233.4, 'AgCl': 143.3, 'CH3COOH': 60, 'C2H5OH': 46, 'C6H12O6': 180.2,
  'Cu': 63.5, 'HNO3': 63, 'Ag': 107.9, 'NO2': 46, 'Al': 27, 'KMnO4': 158, 'O2': 32, 'NH3': 17, 
  'Br2': 160, 'Au': 197, 'Pt': 195, 'Hg': 200.6, 'CH4': 16, 'C2H4': 28, 'C2H2': 26, 'Pb(NO3)2': 331, 'KI': 166,
  'NaHCO3': 84, 'Ba(OH)2': 171, 'FeCl3': 162.2, 'Fe(OH)3': 106.8, 'K2MnO4': 197, 'MnO2': 87,
  'CaO': 56.1, 'CuO': 79.5, 'Fe2O3': 159.7, 'C12H22O11': 342.3, 'C': 12, 'I2': 253.8, 'CaCO3': 100.1, 'Ca(OH)2': 74.1,
  'Ca': 40.1, 'Ba': 137.3, 'P': 31, 'PbI2': 461, 'SO2': 64, 'H2O2': 34, 'Cl2': 71, 'SO3': 80
};

export class ChemistryCore {
  static simulateMix(container: Container, addition: Chemical, amountAdded: number): ReactionResult {
    const existing = container.contents;
    const allContents = [...existing, { chemical: addition, amount: amountAdded }];
    const allFormulas = allContents.map(c => c.chemical.formula);
    const currentTemp = container.temperature;

    const getStoic = (formula1: string, formula2: string, ratio1: number, ratio2: number): Stoichiometry => {
      const c1 = allContents.find(c => c.chemical.formula === formula1);
      const c2 = allContents.find(c => c.chemical.formula === formula2);
      const n1 = c1 ? (c1.amount * (c1.chemical.concentration || 1)) / 1000 : 0;
      const n2 = c2 ? (c2.amount * (c2.chemical.concentration || 1)) / 1000 : 0;
      
      const isL1 = (n1 / ratio1) <= (n2 / ratio2);
      return {
        reactantDetails: [
          { formula: formula1, moles: n1, mass: n1 * (MOLAR_MASSES[formula1] || 1), isLimiting: isL1 },
          { formula: formula2, moles: n2, mass: n2 * (MOLAR_MASSES[formula2] || 1), isLimiting: !isL1 }
        ],
        productDetails: []
      };
    };

    const result: ReactionResult = (() => {
      // Điều chế khí Clo từ KMnO4 + HCl (đặc)
      if (allFormulas.includes('KMnO4') && allFormulas.includes('HCl')) {
        const hcl = allContents.find(c => c.chemical.formula === 'HCl');
        const isConc = hcl && hcl.chemical.concentration > 10;
        if (isConc) {
          return {
            equation: `2KMnO4 + 16HCl -> 2KCl + 2MnCl2 + 5Cl2 ↑ + 8H2O`,
            products: ['Cl2', 'MnCl2', 'KCl'],
            visuals: { color: '#fde04733', hasGas: true, gasColor: '#fde047', gasIntensity: 0.7, heatDelta: 30, hasSmoke: true, smokeColor: '#fde04755' },
            explanation: `Dung dịch thuốc tím mất màu, đồng thời giải phóng khí Clo có màu vàng lục và mùi hắc nồng. Khí Clo rất độc, cần cẩn thận!`,
            stoichiometry: getStoic('KMnO4', 'HCl', 2, 16)
          };
        }
      }

      // Phản ứng tạo khói trắng (NH3 + HCl)
      if (allFormulas.includes('NH3') && allFormulas.includes('HCl')) {
        return {
          equation: `NH3 (k) + HCl (k) -> NH4Cl (r)`,
          products: ['NH4Cl'],
          visuals: { color: '#ffffff11', hasGas: false, heatDelta: 5, hasSmoke: true, smokeColor: '#ffffff' },
          explanation: `Hai luồng khí không màu tiếp xúc với nhau tạo thành những đám khói trắng mịn của tinh thể Amoni Clorua.`,
          stoichiometry: getStoic('NH3', 'HCl', 1, 1)
        };
      }

      // Magie cháy trong không khí (O2)
      if (allFormulas.includes('Mg') && allFormulas.includes('O2')) {
        return {
          equation: `2Mg + O2 -> 2MgO`,
          products: ['MgO'],
          visuals: { color: '#ffffff22', hasGas: false, heatDelta: 600, isLuminous: true, glowColor: '#ffffff', hasSmoke: true, smokeColor: '#ffffff99' },
          explanation: `Magie cháy sáng rực với ngọn lửa màu trắng chói lòa, tỏa nhiệt cực lớn và tạo ra bột Magie Oxit màu trắng.`,
          stoichiometry: getStoic('Mg', 'O2', 2, 1)
        };
      }

      // Glucozơ tráng bạc (AgNO3 + Glucose + NH3)
      if (allFormulas.includes('C6H12O6') && allFormulas.includes('AgNO3')) {
        return {
          equation: `C6H12O6 + AgNO3 -> Ag ↓ + ...`,
          products: ['Ag'],
          visuals: { color: '#ffffff11', precipitate: 'Ag', precipitateColor: '#f8fafc', hasGas: false, heatDelta: 10, isLuminous: true, glowColor: '#cbd5e1' },
          explanation: `Kết tủa bạc kim loại sáng bóng xuất hiện, bám vào thành bình tạo thành lớp gương bạc lấp lánh.`,
          stoichiometry: getStoic('C6H12O6', 'AgNO3', 1, 2)
        };
      }

      // Sắt cháy trong Clo
      if (allFormulas.includes('Fe') && allFormulas.includes('Cl2')) {
        return {
          equation: `2Fe + 3Cl2 -> 2FeCl3`,
          products: ['FeCl3'],
          visuals: { color: '#9a341233', hasGas: false, heatDelta: 120 },
          explanation: `Sắt cháy mạnh trong khí Clo, tạo thành khói màu nâu đỏ của Sắt(III) Clorua.`,
          stoichiometry: getStoic('Fe', 'Cl2', 2, 3)
        };
      }

      // Lưu huỳnh cháy trong Oxi
      if (allFormulas.includes('S') && allFormulas.includes('O2')) {
        return {
          equation: `S + O2 -> SO2 ↑`,
          products: ['SO2'],
          visuals: { color: '#ffffff05', hasGas: true, gasIntensity: 0.4, heatDelta: 150 },
          explanation: `Lưu huỳnh cháy trong oxi với ngọn lửa màu xanh nhạt, tạo ra khí lưu huỳnh đioxit mùi hắc.`,
          stoichiometry: getStoic('S', 'O2', 1, 1)
        };
      }

      // Phân hủy H2O2 xúc tác bởi MnO2
      if (allFormulas.includes('H2O2') && allFormulas.includes('MnO2')) {
        return {
          equation: `2H2O2 --MnO2--> 2H2O + O2 ↑`,
          products: ['O2', 'H2O'],
          visuals: { color: '#ffffff05', hasGas: true, gasIntensity: 1.0, heatDelta: 25 },
          explanation: `Khí Oxi thoát ra cực kỳ mãnh liệt dưới dạng bọt khí lớn ngay khi MnO2 tiếp xúc với Oxi già.`,
          stoichiometry: getStoic('H2O2', 'MnO2', 2, 0)
        };
      }

      // Thí nghiệm "Mưa vàng"
      if (allFormulas.includes('KI') && allFormulas.includes('Pb(NO3)2')) {
        return {
          equation: `2KI + Pb(NO3)2 -> 2KNO3 + PbI2 ↓`,
          products: ['PbI2', 'KNO3'],
          visuals: { color: '#ffffff05', precipitate: 'PbI2', precipitateColor: '#facc15', hasGas: false, heatDelta: 5 },
          explanation: `Xuất hiện các tinh thể màu vàng rực rỡ lấp lánh của Chì(II) Iôđua, lơ lửng rồi lắng dần xuống đáy.`,
          stoichiometry: getStoic('KI', 'Pb(NO3)2', 2, 1)
        };
      }

      // Nhôm + Kiềm
      const alkalis = ['NaOH', 'KOH', 'Ba(OH)2', 'Ca(OH)2'];
      const hasAl = allFormulas.includes('Al');
      const hasAlkali = allFormulas.some(f => alkalis.includes(f));
      if (hasAl && hasAlkali) {
        const alkali = allFormulas.find(f => alkalis.includes(f))!;
        return {
          equation: `2Al + 2${alkali} + 2H2O -> 2NaAlO2 + 3H2 ↑`,
          products: ['H2', 'Salt'],
          visuals: { color: '#ffffff05', hasGas: true, gasIntensity: 0.6, heatDelta: 65 },
          explanation: `Nhôm tan dần trong dung dịch kiềm mạnh, sủi bọt khí Hidro không màu liên tục.`,
          stoichiometry: getStoic('Al', alkali, 2, 2)
        };
      }

      // Kim loại kiềm + Nước
      const alkaliMetals = ['Na', 'K', 'Li', 'Ca'];
      const hasWater = allFormulas.includes('H2O');
      const metalInContainer = allContents.find(c => alkaliMetals.includes(c.chemical.formula));
      
      if (hasWater && metalInContainer) {
        const metal = metalInContainer.chemical.formula;
        const isVeryViolent = metal === 'Na' || metal === 'K';
        return {
          equation: `2${metal} + 2H2O -> 2${metal}OH + H2 ↑`,
          products: [`${metal}OH`, 'H2'],
          visuals: { color: '#ffffff05', hasGas: true, gasIntensity: 0.9, heatDelta: isVeryViolent ? 350 : 90, isBoiling: isVeryViolent },
          warning: isVeryViolent ? `CẢNH BÁO NGUY HIỂM: Phản ứng có thể gây nổ!` : undefined,
          explanation: `Mẩu kim loại ${metal} nóng chảy, xoay tròn mãnh liệt trên mặt nước và giải phóng khí Hidro. ${metal === 'K' ? 'Thậm chí Kali có thể bốc cháy với ngọn lửa màu tím.' : ''}`,
          stoichiometry: getStoic(metal, 'H2O', 2, 2)
        };
      }

      // Oxit bazơ tác dụng với nước (CaO + H2O)
      if (allFormulas.includes('CaO') && allFormulas.includes('H2O')) {
        let finalColor = '#ffffff22';
        if (allFormulas.includes('Litmus')) finalColor = INDICATOR_RULES.litmus.base;
        else if (allFormulas.includes('C20H14O4')) finalColor = INDICATOR_RULES.phen.base;

        return {
          equation: `CaO + H2O -> Ca(OH)2`,
          products: ['Ca(OH)2'],
          visuals: { color: finalColor, hasGas: false, heatDelta: 80 },
          explanation: `Vôi sống (CaO) tác dụng mãnh liệt với nước, tỏa nhiều nhiệt và tạo thành dung dịch kiềm Ca(OH)2. Nếu có chỉ thị, dung dịch sẽ đổi màu.`,
          stoichiometry: getStoic('CaO', 'H2O', 1, 1)
        };
      }

      // Sắt đẩy Đồng ra khỏi muối (Fe + CuSO4)
      if (allFormulas.includes('Fe') && allFormulas.includes('CuSO4')) {
        return {
          equation: `Fe + CuSO4 -> FeSO4 + Cu ↓`,
          products: ['FeSO4', 'Cu'],
          visuals: { color: '#10b98122', precipitate: 'Cu', precipitateColor: '#b45309', hasGas: false, heatDelta: 15 },
          explanation: `Sắt đẩy đồng ra khỏi dung dịch muối CuSO4. Kim loại đồng màu đỏ bám ngoài đinh sắt, màu xanh của dung dịch nhạt dần.`,
          stoichiometry: getStoic('Fe', 'CuSO4', 1, 1)
        };
      }

      // Axit loãng + Kim loại hoạt động
      const activeMetals = ['Zn', 'Fe', 'Al', 'Mg', 'Ca', 'Li'];
      const hasAcid = allFormulas.includes('HCl') || allFormulas.includes('H2SO4');
      const metalForAcid = allContents.find(c => activeMetals.includes(c.chemical.formula));
      
      if (hasAcid && metalForAcid) {
          const acid = allFormulas.includes('HCl') ? 'HCl' : 'H2SO4';
          const metal = metalForAcid.chemical.formula;
          let finalColor = '#ffffff05';
          if (metal === 'Fe' && acid === 'H2SO4') finalColor = '#10b98122';
          
          return {
            equation: `${metal} + Acid -> Salt + H2 ↑`,
            products: ['H2', 'Salt'],
            visuals: { color: finalColor, hasGas: true, gasIntensity: 0.3, heatDelta: 45 },
            explanation: `Kim loại ${metal} tan dần, bọt khí Hidro li ti bám trên bề mặt rồi thoát ra mạnh mẽ.`,
            stoichiometry: getStoic(metal, acid, 1, 2)
          };
      }

      // Phản ứng tạo kết tủa Cu(OH)2
      if (allFormulas.includes('CuSO4') && (allFormulas.includes('NaOH') || allFormulas.includes('KOH'))) {
        const base = allFormulas.includes('NaOH') ? 'NaOH' : 'KOH';
        return {
          equation: `CuSO4 + 2${base} -> Cu(OH)2 ↓ + Na2SO4`,
          products: ['Cu(OH)2', 'Na2SO4'],
          visuals: { color: '#ffffff05', precipitate: 'Cu(OH)2', precipitateColor: '#3b82f6', hasGas: false, heatDelta: 5 },
          explanation: `Xuất hiện kết tủa xanh lơ của Đồng(II) Hydroxit. Đây là phản ứng đặc trưng để nhận biết ion Cu2+.`,
          stoichiometry: getStoic('CuSO4', base, 1, 2)
        };
      }

      // Phản ứng tạo kết tủa Bari Sunfat
      if (allFormulas.includes('BaCl2') && allFormulas.includes('H2SO4')) {
        return {
          equation: `BaCl2 + H2SO4 -> BaSO4 ↓ + 2HCl`,
          products: ['BaSO4', 'HCl'],
          visuals: { color: '#ffffff05', precipitate: 'BaSO4', precipitateColor: '#ffffff', hasGas: false, heatDelta: 5 },
          explanation: `Xuất hiện kết tủa trắng mịn của Bari Sunfat, không tan trong axit.`,
          stoichiometry: getStoic('BaCl2', 'H2SO4', 1, 1)
        };
      }

      // Phản ứng tạo kết tủa Bạc Clorua
      if (allFormulas.includes('AgNO3') && allFormulas.includes('HCl')) {
        return {
          equation: `AgNO3 + HCl -> AgCl ↓ + HNO3`,
          products: ['AgCl', 'HNO3'],
          visuals: { color: '#ffffff05', precipitate: 'AgCl', precipitateColor: '#ffffff', hasGas: false, heatDelta: 5 },
          explanation: `Kết tủa trắng vón cục của Bạc Clorua xuất hiện ngay lập tức.`,
          stoichiometry: getStoic('AgNO3', 'HCl', 1, 1)
        };
      }

      // Axit + Muối Cacbonat
      if (hasAcid && allFormulas.includes('CaCO3')) {
        const acid = allFormulas.includes('HCl') ? 'HCl' : 'H2SO4';
        return {
          equation: `CaCO3 + 2${acid} -> Ca${acid === 'HCl' ? 'Cl2' : 'SO4'} + H2O + CO2 ↑`,
          products: ['CO2', 'Salt'],
          visuals: { color: '#ffffff05', hasGas: true, gasIntensity: 0.8, heatDelta: 10 },
          explanation: `Đá vôi (CaCO3) tan dần trong axit, giải phóng khí Cacbonic sủi bọt mạnh mẽ.`,
          stoichiometry: getStoic('CaCO3', acid, 1, 2)
        };
      }

      // Phản ứng Este hóa (Reversible)
      if (allFormulas.includes('CH3COOH') && allFormulas.includes('C2H5OH')) {
        const hasCatalyst = allFormulas.includes('H2SO4');
        const isHot = currentTemp > 60;
        if (hasCatalyst && isHot) {
          return {
            equation: `CH3COOH + C2H5OH <-> CH3COOC2H5 + H2O`,
            products: ['CH3COOC2H5', 'H2O'],
            visuals: { color: '#ffffff10', hasGas: false, heatDelta: 5 },
            explanation: `Phản ứng este hóa xảy ra thuận nghịch, tạo ra Etyl Axetat có mùi thơm đặc trưng của hoa quả.`,
            stoichiometry: getStoic('CH3COOH', 'C2H5OH', 1, 1)
          };
        }
      }

      // Sắt(III) + Iốt (Redox)
      if (allFormulas.includes('FeCl3') && allFormulas.includes('KI')) {
        return {
          equation: `2FeCl3 + 2KI -> 2FeCl2 + I2 + 2KCl`,
          products: ['FeCl2', 'I2', 'KCl'],
          visuals: { color: '#451a03aa', hasGas: false, heatDelta: 10 },
          explanation: `Dung dịch chuyển sang màu nâu đậm do sự giải phóng của Iốt tự do.`,
          stoichiometry: getStoic('FeCl3', 'KI', 2, 2)
        };
      }

      // Hồ tinh bột + Iốt
      if (allFormulas.includes('(C6H10O5)n') && allFormulas.includes('I2')) {
        return {
          equation: `Tinh bột + I2 -> [Phức màu xanh tím]`,
          products: ['Complex'],
          visuals: { color: '#1e1b4b', hasGas: false, heatDelta: 0 },
          explanation: `Các phân tử Iốt len lỏi vào cấu trúc xoắn của tinh bột tạo thành hợp chất màu xanh tím đặc trưng.`,
          stoichiometry: getStoic('(C6H10O5)n', 'I2', 1, 1)
        };
      }

      // Phản ứng Trung hòa (Acid + Base)
      const hasBase = allFormulas.some(f => alkalis.includes(f));
      const acidsList = ['HCl', 'H2SO4', 'HNO3', 'CH3COOH'];
      const hasAnyAcid = allFormulas.some(f => acidsList.includes(f));
      
      if (hasAnyAcid && hasBase) {
        const acid = allFormulas.find(f => acidsList.includes(f))!;
        const base = allFormulas.find(f => alkalis.includes(f))!;
        
        // Calculate final pH effect for color
        const acids = allContents.filter(i => i.chemical.type === 'ACID');
        const bases = allContents.filter(i => i.chemical.type === 'BASE');
        const totalMolesH = acids.reduce((sum, item) => sum + (item.amount * (item.chemical.concentration || 1)) / 1000, 0);
        const totalMolesOH = bases.reduce((sum, item) => sum + (item.amount * (item.chemical.concentration || 1)) / 1000, 0);
        
        let finalColor = '#ffffff05';
        if (allFormulas.includes('Litmus')) {
          if (totalMolesH > totalMolesOH * 1.05) finalColor = INDICATOR_RULES.litmus.acid;
          else if (totalMolesOH > totalMolesH * 1.05) finalColor = INDICATOR_RULES.litmus.base;
          else finalColor = INDICATOR_RULES.litmus.neutral;
        } else if (allFormulas.includes('C20H14O4')) {
          if (totalMolesOH > totalMolesH * 1.05) finalColor = INDICATOR_RULES.phen.base;
          else finalColor = INDICATOR_RULES.phen.neutral;
        }

        return {
          equation: `${acid} + ${base} -> Salt + H2O`,
          products: ['Salt', 'H2O'],
          visuals: { color: finalColor, hasGas: false, heatDelta: 25 },
          explanation: `Phản ứng trung hòa giữa axit và bazơ tỏa nhiệt mạnh, tạo thành muối và nước. Nếu có chất chỉ thị, màu sắc sẽ thay đổi tùy theo độ pH dư.`,
          stoichiometry: getStoic(acid, base, 1, 1)
        };
      }

      // Chỉ thị màu (Khi thêm chỉ thị vào Axit/Bazơ hoặc ngược lại)
      const hasIndicator = allFormulas.includes('Litmus') || allFormulas.includes('C20H14O4');
      if (hasIndicator && (hasAnyAcid || hasBase)) {
        const indicator = allFormulas.includes('Litmus') ? 'Quỳ tím' : 'Phenolphthalein';
        const res = this.getNeutralResult(allContents, addition, currentTemp);
        return {
          equation: `${indicator} + ${hasAnyAcid ? 'Axit' : 'Bazơ'} -> Đổi màu`,
          products: allFormulas,
          visuals: res.visuals,
          explanation: `Chất chỉ thị ${indicator} đổi màu khi tiếp xúc với môi trường ${hasAnyAcid ? 'axit' : 'bazơ'}, giúp nhận biết tính chất của dung dịch.`,
        };
      }

      return this.getNeutralResult(allContents, addition, currentTemp);
    })();

    // Ensure boiling state is respected if temperature is high enough
    if (currentTemp + result.visuals.heatDelta >= 100) {
      result.visuals.isBoiling = true;
    }

    return result;
  }

  private static getNeutralResult(allContents: any[], addition: Chemical, currentTemp: number): ReactionResult {
    const formulas = allContents.map(c => c.chemical.formula);
    const acids = allContents.filter(i => i.chemical.type === 'ACID');
    const bases = allContents.filter(i => i.chemical.type === 'BASE');

    const totalMolesH = acids.reduce((sum, item) => sum + (item.amount * (item.chemical.concentration || 1)) / 1000, 0);
    const totalMolesOH = bases.reduce((sum, item) => sum + (item.amount * (item.chemical.concentration || 1)) / 1000, 0);

    let finalColor = addition.baseColor;

    if (formulas.includes('Litmus')) {
      if (totalMolesH > totalMolesOH * 1.05) finalColor = INDICATOR_RULES.litmus.acid;
      else if (totalMolesOH > totalMolesH * 1.05) finalColor = INDICATOR_RULES.litmus.base;
      else finalColor = INDICATOR_RULES.litmus.neutral;
    } else if (formulas.includes('C20H14O4')) { // Phenolphthalein
      if (totalMolesOH > totalMolesH * 1.05) finalColor = INDICATOR_RULES.phen.base;
      else finalColor = INDICATOR_RULES.phen.neutral;
    }

    return {
      equation: 'Hỗn hợp chất.',
      products: formulas,
      visuals: { color: finalColor, hasGas: false, heatDelta: 0, isBoiling: currentTemp >= 100 },
      explanation: "Hai chất hòa tan vật lý vào nhau mà không xảy ra phản ứng hóa học rõ rệt."
    };
  }
}
