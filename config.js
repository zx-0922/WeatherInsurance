/**
 * WeatherIndexInsurance 合约配置
 */

export const SEPOLIA_CHAIN_ID = 11155111;

export const ROLE = { NONE: 0, INSURED: 1, INSURER: 2, ADMIN: 3 };

export const INSURANCE_TYPE = {
  DROUGHT: 0,
  FLOOD: 1,
  LOW_TEMP: 2,
  HIGH_TEMP: 3,
  WIND: 4,
  SUNSHINE: 5,
};

export const WEATHER_INDEX = {
  TEMPERATURE: 0,
  PRECIPITATION: 1,
  HUMIDITY: 2,
  WIND_SPEED: 3,
  SUNSHINE_HOURS: 4,
};

export const CLAIM_STATUS = {
  NONE: 0,
  AUTO_REJECTED: 1,
  APPEALED: 2,
  MANUAL_PAID: 3,
};

export const CLAIM_STATUS_LABELS = {
  0: '未处理',
  1: '自动拒赔',
  2: '已申诉',
  3: '人工赔付完成',
};

export const CONTRACT_ABI = [
  'function register(bytes32 passwordHash, uint8 role, string name, string contact)',
  'function users(address) view returns (bytes32, uint8, uint256, bool, string, string)',
  'function createProduct(string name, string description, string imageHash, uint8 insuranceType, uint256 price, uint256 payoutPerSquare)',
  'function addTriggerCondition(uint256 productId, uint8 indexType, uint256 minValue, uint256 maxValue)',
  'function buyPolicy(uint256 productId, uint256 area, string lat, string lon)',
  'function applyClaim(uint256 policyId)',
  'function appealClaim(uint256 policyId)',
  'function manualPayout(uint256 policyId)',
  'function products(uint256) view returns (uint256, address, string, string, string, uint8, uint256, uint256, uint256, bool)',
  'function policies(uint256) view returns (uint256, uint256, address, uint256, uint256, bool, bool, uint8, string, string)',
  'function productCount() view returns (uint256)',
  'function policyCount() view returns (uint256)',
  'function getUserPolicies(address) view returns (uint256[])',
  'function getInsurerProducts(address) view returns (uint256[])',
  'function getProductConditionCount(uint256) view returns (uint256)',
  'function getProductConditions(uint256) view returns (tuple(uint8 indexType, uint256 minValue, uint256 maxValue)[])',
  'function policyWeatherValue(uint256) view returns (uint256)',
  'function weatherReturned(uint256) view returns (bool)',
  'function isPending(uint256) view returns (bool)',
];

export function getContractAddress() {
  return import.meta.env.VITE_CONTRACT_ADDRESS || '';
}
