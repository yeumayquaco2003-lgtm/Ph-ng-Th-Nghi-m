
export type ChemicalType = 'ACID' | 'BASE' | 'SALT' | 'INDICATOR' | 'WATER' | 'METAL' | 'NON_METAL' | 'OXIDE' | 'ORGANIC';
export type ContainerType = 'BEAKER' | 'ERLENMEYER' | 'TEST_TUBE';
export type HazardLevel = 'SAFE' | 'CAUTION' | 'DANGER';

export interface Chemical {
  id: string;
  name: string;
  latinName: string;
  formula: string;
  type: ChemicalType;
  baseColor: string;
  concentration: number; // M (Mol/L)
  state: 'liquid' | 'solid' | 'gas';
  hazardLevel: HazardLevel;
  molarMass?: number; // g/mol
  density?: number; // g/ml
  viscosity?: number; // 1 (water) to 10 (syrup)
  solubility?: number; // g/100ml
}

export interface Stoichiometry {
  reactantDetails: Array<{
    formula: string;
    moles: number;
    mass: number;
    isLimiting: boolean;
  }>;
  productDetails: Array<{
    formula: string;
    moles: number;
    mass: number;
  }>;
}

export interface Container {
  id: string;
  name: string;
  type: ContainerType;
  capacity: number;
  contents: Array<{
    chemical: Chemical;
    amount: number; // ml for liquids/gas, grams for solids
  }>;
  temperature: number;
  position: { x: number; y: number };
  visualState: {
    color: string;
    precipitate?: string;
    precipitateColor?: string;
    hasGas: boolean;
    gasColor?: string;
    gasIntensity?: number; // 0 to 1
    isBoiling?: boolean;
    hasSmoke?: boolean;
    smokeColor?: string;
    isLuminous?: boolean;
    glowColor?: string;
  };
}

export interface ReactionResult {
  equation: string;
  products: string[];
  visuals: {
    color: string;
    precipitate?: string;
    precipitateColor?: string;
    hasGas: boolean;
    gasColor?: string;
    gasIntensity?: number; // 0 to 1
    heatDelta: number;
    isBoiling?: boolean;
    hasSmoke?: boolean;
    smokeColor?: string;
    isLuminous?: boolean;
    glowColor?: string;
  };
  explanation: string;
  warning?: string;
  stoichiometry?: Stoichiometry;
}
