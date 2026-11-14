import { products as baseProducts } from '../data/products.js'
import { categories as baseCategories } from '../data/categories.js'
import { offers as baseOffers } from '../data/offers.js'
import { demoDelivery } from '../data/deliveryConfig.js'
const KEYS={products:'fixkart_admin_demo_products',categories:'fixkart_admin_demo_categories',offers:'fixkart_admin_demo_offers',inventory:'fixkart_demo_inventory_history',config:'fixkart_admin_demo_config',delivery:'fixkart_admin_demo_delivery'}
function safeRead(key,fallback){try{const value=JSON.parse(localStorage.getItem(key)||'null');return value??fallback}catch{return fallback}}
function safeWrite(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true}catch{return false}}
const validProduct=item=>item&&typeof item==='object'&&typeof item.id==='string'&&item.id.length<41&&typeof item.name==='string'&&typeof item.category==='string'&&Number.isFinite(Number(item.price))&&Number(item.price)>0&&Number.isFinite(Number(item.stock))&&Number(item.stock)>=0
const validOffer=item=>item&&typeof item==='object'&&typeof item.id==='string'&&typeof item.title==='string'&&typeof item.type==='string'&&Number.isFinite(Number(item.discountValue))&&Array.isArray(item.productIds)
export const readProducts=()=>{const saved=safeRead(KEYS.products,null);if(!Array.isArray(saved))return baseProducts.map(product=>({...product}));const valid=saved.filter(validProduct);return valid.length||saved.length===0?valid:baseProducts.map(product=>({...product}))}
export const readOffers=()=>{const saved=safeRead(KEYS.offers,null);if(!Array.isArray(saved))return baseOffers.map(offer=>({...offer,productIds:[...(offer.productIds||[])]}));const valid=saved.filter(validOffer);return valid.length||saved.length===0?valid:baseOffers.map(offer=>({...offer,productIds:[...(offer.productIds||[])]}))}
export const readCategories=()=>{const saved=safeRead(KEYS.categories,null);if(!Array.isArray(saved))return baseCategories.slice(1).map(category=>({...category}));const icons=new Map(baseCategories.map(category=>[category.slug,category.icon]));return saved.filter(item=>item&&typeof item.name==='string'&&typeof item.slug==='string'&&/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.slug)).map(category=>({...category,icon:icons.get(category.slug)||baseCategories[0].icon}))}
export const saveProducts=items=>safeWrite(KEYS.products,items)
export const saveOffers=items=>safeWrite(KEYS.offers,items)
export const saveCategories=items=>safeWrite(KEYS.categories,items.map(item=>{const category={...item};delete category.icon;return category}))
export const readInventoryHistory=()=>{const rows=safeRead(KEYS.inventory,[]);return Array.isArray(rows)?rows.filter(row=>row&&typeof row.id==='string'&&Number.isFinite(Number(row.newStock))):[]}
export const writeInventoryHistory=rows=>safeWrite(KEYS.inventory,rows)
export const readAdminConfig=()=>{const value=safeRead(KEYS.config,{});const threshold=Number(value?.lowStockThreshold);return{lowStockThreshold:Number.isInteger(threshold)&&threshold>=0?threshold:5}}
export const writeAdminConfig=config=>safeWrite(KEYS.config,config)
export const readDeliveryConfig=()=>{const value=safeRead(KEYS.delivery,{});const fee=Number(value?.fee),freeThreshold=Number(value?.freeThreshold);return{...demoDelivery,fee:Number.isFinite(fee)&&fee>=0?fee:demoDelivery.fee,freeThreshold:Number.isFinite(freeThreshold)&&freeThreshold>=0?freeThreshold:demoDelivery.freeThreshold}}
export const writeDeliveryConfig=config=>safeWrite(KEYS.delivery,config)
export const readOrders=()=>{const rows=safeRead('fixkart_demo_orders',[]);return Array.isArray(rows)?rows:[]}
export const readRepairs=()=>{const rows=safeRead('fixkart_demo_repair_bookings',[]);return Array.isArray(rows)?rows:[]}
export function updateOrder(reference,changes){const rows=readOrders();const next=rows.map(row=>row.reference===reference?{...row,...changes,updatedAt:new Date().toISOString()}:row);if(!safeWrite('fixkart_demo_orders',next))throw new Error('Could not update the demo order in this browser.');return next.find(row=>row.reference===reference)||null}
export function updateRepair(reference,changes){const rows=readRepairs();const next=rows.map(row=>row.reference===reference?{...row,...changes,updatedAt:new Date().toISOString()}:row);if(!safeWrite('fixkart_demo_repair_bookings',next))throw new Error('Could not update the demo repair request in this browser.');return next.find(row=>row.reference===reference)||null}
export function resetAdminData(){let ok=true;[KEYS.products,KEYS.categories,KEYS.offers,KEYS.inventory,KEYS.config,KEYS.delivery].forEach(key=>{try{localStorage.removeItem(key)}catch{ok=false}});return ok}
export const repositoryKeys=KEYS
