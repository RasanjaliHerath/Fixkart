import chargerImage from '../assets/images/charger.svg'
import earbudsImage from '../assets/images/earbuds.svg'
import powerBankImage from '../assets/images/power-bank.svg'
import caseImage from '../assets/images/phone-case.svg'
import protectorImage from '../assets/images/screen-protector.svg'
import batteryImage from '../assets/images/battery.svg'
import cableImage from '../assets/images/cable.svg'
import displayImage from '../assets/images/display.svg'

// All prices and stock levels below are illustrative Phase 03 demo data.
const universal = { compatibilityType: 'universal', compatibleDevices: [] }
const supports = (...compatibleDevices) => ({ compatibilityType: 'specific', compatibleDevices })
const catalog = [
  ['FK-1001','USB-C Fast Charger','chargers-cables','Anker',4850,5600,chargerImage,24,true,true,'A compact USB-C wall charger for everyday charging.',universal],
  ['FK-1002','Wireless Bluetooth Earbuds','earbuds-audio','JBL',7950,null,earbudsImage,18,true,true,'Lightweight wireless earbuds for music and calls.',universal],
  ['FK-1003','10000mAh Power Bank','power-banks','Baseus',9250,10500,powerBankImage,12,true,true,'Portable backup power in a pocket-friendly form.',universal],
  ['FK-1004','Premium Silicone Phone Case','phone-cases','Apple',2450,null,caseImage,30,true,false,'A soft-touch case designed for iPhone 13.',supports('apple-iphone-13')],
  ['FK-1005','Tempered Glass Screen Protector','screen-protectors','Generic',1850,2200,protectorImage,34,true,true,'A clear screen protector for Samsung Galaxy A54.',supports('samsung-galaxy-a54')],
  ['FK-1006','Galaxy A54 Replacement Battery','batteries','Samsung',6850,null,batteryImage,9,true,false,'Replacement battery compatible with Samsung Galaxy A54.',supports('samsung-galaxy-a54')],
  ['FK-1007','USB-C Fast Charging Cable','chargers-cables','UGREEN',1650,null,cableImage,40,true,true,'A durable USB-C cable for charging and data transfer.',universal],
  ['FK-1008','Galaxy A54 Display Assembly','displays-screens','Samsung',18900,null,displayImage,6,true,false,'Replacement display assembly for Samsung Galaxy A54.',supports('samsung-galaxy-a54')],
  ['FK-1009','Galaxy A54 Protective Case','phone-cases','Samsung',3200,null,caseImage,16,false,true,'A fitted protective case for Samsung Galaxy A54.',supports('samsung-galaxy-a54')],
  ['FK-1010','iPhone 13 Replacement Battery','batteries','Apple',8950,null,batteryImage,4,false,false,'Replacement battery compatible with Apple iPhone 13.',supports('apple-iphone-13')],
  ['FK-1011','iPhone 13 Display Assembly','displays-screens','Apple',24900,null,displayImage,3,false,false,'Replacement display assembly for Apple iPhone 13.',supports('apple-iphone-13')],
  ['FK-1012','Redmi Note 12 Screen Protector','screen-protectors','Xiaomi',1550,null,protectorImage,0,false,true,'Tempered glass protector compatible with Redmi Note 12.',supports('xiaomi-redmi-note-12')],
  ['FK-1013','Redmi Note 12 Replacement Battery','batteries','Xiaomi',6350,null,batteryImage,11,false,false,'Replacement battery compatible with Redmi Note 12.',supports('xiaomi-redmi-note-12')],
  ['FK-1014','USB-C Braided Cable','chargers-cables','Baseus',2250,null,cableImage,22,false,true,'Braided universal USB-C charging and data cable.',universal],
  ['FK-1015','Compact 20W USB-C Adapter','chargers-cables','UGREEN',5200,6100,chargerImage,14,false,false,'Compact universal USB-C wall charging adapter.',universal],
  ['FK-1016','JBL Wireless Earbuds','earbuds-audio','JBL',10900,null,earbudsImage,7,false,true,'Wireless earbuds with a compact charging case.',universal],
  ['FK-1017','Everyday Bluetooth Earbuds','earbuds-audio','Generic',4200,null,earbudsImage,28,false,false,'Simple Bluetooth audio for compatible devices.',universal],
  ['FK-1018','Slim 10000mAh Power Bank','power-banks','Anker',12900,null,powerBankImage,8,false,true,'Portable power bank with a slim everyday design.',universal],
  ['FK-1019','Pocket Power Bank 5000mAh','power-banks','Baseus',7600,null,powerBankImage,19,false,false,'Compact universal backup power for travel.',universal],
  ['FK-1020','iPhone 13 Silicone Case','phone-cases','Apple',3900,null,caseImage,0,false,true,'Soft-touch fitted case compatible with iPhone 13.',supports('apple-iphone-13')],
  ['FK-1021','Redmi Note 12 Protective Cover','phone-cases','Xiaomi',2800,null,caseImage,13,false,false,'Protective cover compatible with Xiaomi Redmi Note 12.',supports('xiaomi-redmi-note-12')],
  ['FK-1022','Galaxy A54 Tempered Glass','screen-protectors','Samsung',2100,null,protectorImage,21,false,true,'Tempered glass screen protector for Galaxy A54.',supports('samsung-galaxy-a54')],
  ['FK-1023','iPhone 13 Tempered Glass','screen-protectors','Apple',2350,null,protectorImage,15,false,false,'Tempered glass screen protector for iPhone 13.',supports('apple-iphone-13')],
  ['FK-1024','Phone Display Repair Flex Cable','repair-parts','Generic',2950,null,cableImage,5,false,false,'Replacement display flex cable for selected repair work.',supports('samsung-galaxy-a54')],
  ['FK-1025','Charging Port Flex Assembly','repair-parts','Samsung',5450,null,cableImage,7,false,false,'Charging port assembly for supported Galaxy A54 repairs.',supports('samsung-galaxy-a54')],
  ['FK-1026','Universal Charging Port Cleaning Kit','repair-parts','Generic',1250,null,chargerImage,17,false,false,'Basic cleaning accessories for compatible charging ports.',universal],
  ['FK-1027','Phone Display Replacement Kit','repair-parts','Xiaomi',8900,null,displayImage,2,false,false,'A repair display kit for compatible Redmi Note 12 devices.',supports('xiaomi-redmi-note-12')],
  ['FK-1028','Galaxy A54 Camera Lens Cover','repair-parts','Samsung',1850,null,protectorImage,10,false,false,'Replacement camera lens cover for Samsung Galaxy A54.',supports('samsung-galaxy-a54')],
  ['FK-1029','Galaxy A54 Service Battery','batteries','Samsung',7200,null,batteryImage,0,false,false,'Compatible replacement battery for Samsung Galaxy A54.',supports('samsung-galaxy-a54')],
  ['FK-1030','USB-C Cable 2 Pack','chargers-cables','Anker',3550,null,cableImage,16,false,true,'Two universal USB-C cables for home and travel.',universal],
  ['FK-1031','Wireless Earbuds with Case','earbuds-audio','Baseus',8900,9900,earbudsImage,10,false,false,'Wireless earbuds with a compact storage and charging case.',universal],
  ['FK-1032','Portable Power Bank 20000mAh','power-banks','Anker',15800,null,powerBankImage,5,false,true,'Higher-capacity portable power for compatible devices.',universal],
  ['FK-1033','Galaxy A54 Clear Phone Case','phone-cases','Generic',1950,null,caseImage,26,false,false,'Clear protective case compatible with Galaxy A54.',supports('samsung-galaxy-a54')],
  ['FK-1034','iPhone 13 Display Protector','screen-protectors','Generic',1750,null,protectorImage,23,false,false,'Clear display protection compatible with iPhone 13.',supports('apple-iphone-13')],
  ['FK-1035','Redmi Note 12 Display Panel','displays-screens','Xiaomi',16900,null,displayImage,4,false,false,'Replacement display panel compatible with Redmi Note 12.',supports('xiaomi-redmi-note-12')],
  ['FK-1036','Galaxy A54 Replacement Screen','displays-screens','Generic',17900,null,displayImage,8,false,false,'Compatible display assembly for Samsung Galaxy A54.',supports('samsung-galaxy-a54')],
]

const keywordsByCategory = { 'displays-screens': 'screen panel digitizer display', batteries: 'power replacement cell', 'chargers-cables': 'adapter charging wire usb type c', 'earbuds-audio': 'headphones sound wireless bluetooth', 'phone-cases': 'cover shell protective', 'repair-parts': 'repair component replacement service', 'screen-protectors': 'glass guard screen', 'power-banks': 'portable battery backup power' }
export const products = catalog.map(([id,name,category,brand,price,originalPrice,image,stock,featured,bestSeller,description,compatibility], index) => ({
  id, name, slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''), category, brand, price, originalPrice, image, stock, featured, bestSeller, description,
  createdAt: new Date(Date.UTC(2026, 10, 1 - index)).toISOString(), ...compatibility,
  keywords: `${keywordsByCategory[category]} ${name} ${brand}`.toLowerCase(),
}))
