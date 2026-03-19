// CO2 emission factors (kg CO2 per unit)
export const EMISSION_FACTORS = {
  transport: {
    car_travel: { label: 'Car Travel', factor: 0.21, unit: 'km' },
    bus_travel: { label: 'Bus Travel', factor: 0.089, unit: 'km' },
    train_travel: { label: 'Train Travel', factor: 0.041, unit: 'km' },
    flight: { label: 'Flight', factor: 0.255, unit: 'km' },
    cycling: { label: 'Cycling', factor: 0, unit: 'km' },
  },
  food: {
    beef: { label: 'Beef', factor: 27, unit: 'kg' },
    chicken: { label: 'Chicken', factor: 6.9, unit: 'kg' },
    fish: { label: 'Fish', factor: 6.1, unit: 'kg' },
    dairy: { label: 'Dairy', factor: 3.2, unit: 'kg' },
    vegetables: { label: 'Vegetables', factor: 2, unit: 'kg' },
  },
  energy: {
    electricity: { label: 'Electricity', factor: 0.5, unit: 'kWh' },
    natural_gas: { label: 'Natural Gas', factor: 2.0, unit: 'm³' },
    water_heating: { label: 'Water Heating', factor: 0.15, unit: 'litres' },
    streaming: { label: 'Streaming', factor: 0.036, unit: 'hours' },
  },
};

export const CATEGORY_LABELS = {
  transport: 'Transport',
  food: 'Food',
  energy: 'Energy',
};

export const CATEGORY_COLORS = {
  transport: '#2196A4',
  food: '#0D6E4F',
  energy: '#D4A03C',
};

export function calculateCO2(category, activityType, quantity) {
  const info = EMISSION_FACTORS[category]?.[activityType];
  if (!info) return 0;
  return parseFloat((quantity * info.factor).toFixed(2));
}

export function formatCO2(value) {
  if (value >= 1000) return `${(value / 1000).toFixed(1)} t`;
  return `${value.toFixed(1)} kg`;
}
