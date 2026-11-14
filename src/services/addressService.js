const KEY='fixkart_demo_addresses'
export function readDemoAddresses(){try{const value=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(value)?value:[]}catch{return[]}}
export function saveDemoAddresses(addresses){try{localStorage.setItem(KEY,JSON.stringify(addresses))}catch{throw new Error('Could not save addresses in this browser. Check available storage and try again.')};return addresses}
export const ADDRESS_STORAGE_KEY=KEY
