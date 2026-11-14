INSERT INTO categories(name,slug,description,active) VALUES
('Displays & Screens','displays-screens','Development sample screens and display panels',TRUE),
('Batteries','batteries','Development sample replacement batteries',TRUE),
('Chargers & Cables','chargers-cables','Development sample adapters and cables',TRUE),
('Earbuds & Audio','earbuds-audio','Development sample audio accessories',TRUE),
('Phone Cases','phone-cases','Development sample phone cases',TRUE),
('Repair Parts','repair-parts','Development sample repair components',TRUE),
('Screen Protectors','screen-protectors','Development sample screen protection',TRUE),
('Power Banks','power-banks','Development sample portable power',TRUE);

INSERT INTO device_models(brand,model,slug,active) VALUES
('Apple','iPhone 13','apple-iphone-13',TRUE),('Samsung','Galaxy A54','samsung-galaxy-a54',TRUE),('Xiaomi','Redmi Note 12','xiaomi-redmi-note-12',TRUE);

INSERT INTO repair_services(name,slug,description,active) VALUES
('Screen Replacement','screen-replacement','Cracked glass, display lines or an unresponsive screen.',TRUE),
('Battery Replacement','battery-replacement','Fast drain, unexpected shutdowns or charging concerns.',TRUE),
('Charging Port Repair','charging-port-repair','Loose connections or a device that will not charge.',TRUE),
('Camera Repair','camera-repair','Camera focus, lens or image capture concerns.',TRUE),
('Speaker / Microphone Repair','speaker-microphone-repair','Call audio, speaker or microphone concerns.',TRUE),
('Software Troubleshooting','software-troubleshooting','Help with software, setup or device performance.',TRUE);

INSERT INTO products(name,slug,sku,description,price,original_price,stock,brand,category_id,image_url,featured,best_seller,universal_compatibility,active) VALUES
('USB-C Fast Charger','usb-c-fast-charger','FK-1001','Development sample. Compact USB-C wall charger.',4850,5600,24,'Anker',3,'/src/assets/images/charger.svg',TRUE,TRUE,TRUE,TRUE),
('Wireless Bluetooth Earbuds','wireless-bluetooth-earbuds','FK-1002','Development sample wireless earbuds.',7950,NULL,18,'JBL',4,'/src/assets/images/earbuds.svg',TRUE,TRUE,TRUE,TRUE),
('10000mAh Power Bank','10000mah-power-bank','FK-1003','Development sample portable power bank.',9250,10500,12,'Baseus',8,'/src/assets/images/power-bank.svg',TRUE,TRUE,TRUE,TRUE),
('Premium Silicone Phone Case','premium-silicone-phone-case','FK-1004','Development sample fitted case for iPhone 13.',2450,NULL,30,'Apple',5,'/src/assets/images/phone-case.svg',TRUE,FALSE,FALSE,TRUE),
('Tempered Glass Screen Protector','tempered-glass-screen-protector','FK-1005','Development sample Galaxy A54 screen protector.',1850,2200,34,'Generic',7,'/src/assets/images/screen-protector.svg',TRUE,TRUE,FALSE,TRUE),
('Galaxy A54 Replacement Battery','galaxy-a54-replacement-battery','FK-1006','Development sample compatible replacement battery.',6850,NULL,9,'Samsung',2,'/src/assets/images/battery.svg',TRUE,FALSE,FALSE,TRUE),
('USB-C Fast Charging Cable','usb-c-fast-charging-cable','FK-1007','Development sample universal charging cable.',1650,NULL,40,'UGREEN',3,'/src/assets/images/cable.svg',TRUE,TRUE,TRUE,TRUE),
('Galaxy A54 Display Assembly','galaxy-a54-display-assembly','FK-1008','Development sample replacement display assembly.',18900,NULL,6,'Samsung',1,'/src/assets/images/display.svg',TRUE,FALSE,FALSE,TRUE),
('Galaxy A54 Protective Case','galaxy-a54-protective-case','FK-1009','Development sample fitted protective case.',3200,NULL,16,'Samsung',5,'/src/assets/images/phone-case.svg',FALSE,TRUE,FALSE,TRUE),
('iPhone 13 Replacement Battery','iphone-13-replacement-battery','FK-1010','Development sample compatible replacement battery.',8950,NULL,4,'Apple',2,'/src/assets/images/battery.svg',FALSE,FALSE,FALSE,TRUE),
('iPhone 13 Display Assembly','iphone-13-display-assembly','FK-1011','Development sample replacement display assembly.',24900,NULL,3,'Apple',1,'/src/assets/images/display.svg',FALSE,FALSE,FALSE,TRUE),
('Redmi Note 12 Screen Protector','redmi-note-12-screen-protector','FK-1012','Development sample tempered glass protector.',1550,NULL,0,'Xiaomi',7,'/src/assets/images/screen-protector.svg',FALSE,TRUE,FALSE,TRUE),
('Redmi Note 12 Replacement Battery','redmi-note-12-replacement-battery','FK-1013','Development sample replacement battery.',6350,NULL,11,'Xiaomi',2,'/src/assets/images/battery.svg',FALSE,FALSE,FALSE,TRUE),
('USB-C Braided Cable','usb-c-braided-cable','FK-1014','Development sample braided charging and data cable.',2250,NULL,22,'Baseus',3,'/src/assets/images/cable.svg',FALSE,FALSE,TRUE,TRUE),
('Compact 20W USB-C Adapter','compact-20w-usb-c-adapter','FK-1015','Development sample compact USB-C wall adapter.',5200,6100,14,'UGREEN',3,'/src/assets/images/charger.svg',FALSE,FALSE,TRUE,TRUE),
('JBL Wireless Earbuds','jbl-wireless-earbuds','FK-1016','Development sample wireless audio accessory.',10900,NULL,7,'JBL',4,'/src/assets/images/earbuds.svg',FALSE,TRUE,TRUE,TRUE),
('Everyday Bluetooth Earbuds','everyday-bluetooth-earbuds','FK-1017','Development sample Bluetooth audio accessory.',4200,NULL,28,'Generic',4,'/src/assets/images/earbuds.svg',FALSE,FALSE,TRUE,TRUE),
('Slim 10000mAh Power Bank','slim-10000mah-power-bank','FK-1018','Development sample portable power bank.',12900,NULL,8,'Anker',8,'/src/assets/images/power-bank.svg',FALSE,TRUE,TRUE,TRUE),
('Pocket Power Bank 5000mAh','pocket-power-bank-5000mah','FK-1019','Development sample compact backup power.',7600,NULL,19,'Baseus',8,'/src/assets/images/power-bank.svg',FALSE,FALSE,TRUE,TRUE),
('iPhone 13 Silicone Case','iphone-13-silicone-case','FK-1020','Development sample fitted silicone case.',3900,NULL,0,'Apple',5,'/src/assets/images/phone-case.svg',FALSE,TRUE,FALSE,TRUE),
('Redmi Note 12 Protective Cover','redmi-note-12-protective-cover','FK-1021','Development sample protective phone cover.',2800,NULL,13,'Xiaomi',5,'/src/assets/images/phone-case.svg',FALSE,FALSE,FALSE,TRUE),
('Galaxy A54 Tempered Glass','galaxy-a54-tempered-glass','FK-1022','Development sample tempered glass protector.',2100,NULL,21,'Samsung',7,'/src/assets/images/screen-protector.svg',FALSE,TRUE,FALSE,TRUE),
('iPhone 13 Tempered Glass','iphone-13-tempered-glass','FK-1023','Development sample tempered glass protector.',2350,NULL,15,'Apple',7,'/src/assets/images/screen-protector.svg',FALSE,FALSE,FALSE,TRUE),
('Phone Display Repair Flex Cable','phone-display-repair-flex-cable','FK-1024','Development sample repair component.',2950,NULL,5,'Generic',6,'/src/assets/images/cable.svg',FALSE,FALSE,FALSE,TRUE),
('Charging Port Flex Assembly','charging-port-flex-assembly','FK-1025','Development sample charging port assembly.',5450,NULL,7,'Samsung',6,'/src/assets/images/cable.svg',FALSE,FALSE,FALSE,TRUE),
('Camera Lens Replacement Kit','camera-lens-replacement-kit','FK-1026','Development sample camera repair part.',3850,NULL,10,'Samsung',6,'/src/assets/images/display.svg',FALSE,FALSE,FALSE,TRUE),
('Universal 30W USB-C Charger','universal-30w-usb-c-charger','FK-1027','Development sample universal charger.',6800,NULL,17,'Anker',3,'/src/assets/images/charger.svg',FALSE,FALSE,TRUE,TRUE),
('Galaxy A54 Camera Lens Cover','galaxy-a54-camera-lens-cover','FK-1028','Development sample lens cover.',1850,NULL,19,'Samsung',6,'/src/assets/images/phone-case.svg',FALSE,FALSE,FALSE,TRUE),
('Redmi Note 12 Display Panel','redmi-note-12-display-panel','FK-1029','Development sample replacement display panel.',16900,NULL,4,'Xiaomi',1,'/src/assets/images/display.svg',FALSE,FALSE,FALSE,TRUE),
('iPhone 13 Display Protector','iphone-13-display-protector','FK-1030','Development sample display protection.',1750,NULL,23,'Generic',7,'/src/assets/images/screen-protector.svg',FALSE,FALSE,FALSE,TRUE);

INSERT INTO product_compatibilities(product_id,device_model_id)
SELECT p.id,d.id FROM products p JOIN device_models d ON
 (p.sku IN ('FK-1004','FK-1010','FK-1011','FK-1020','FK-1023','FK-1030') AND d.slug='apple-iphone-13') OR
 (p.sku IN ('FK-1005','FK-1006','FK-1008','FK-1009','FK-1022','FK-1024','FK-1025','FK-1026','FK-1028') AND d.slug='samsung-galaxy-a54') OR
 (p.sku IN ('FK-1012','FK-1013','FK-1021','FK-1029') AND d.slug='xiaomi-redmi-note-12');

INSERT INTO offers(title,description,type,discount_type,discount_value,start_date,end_date,active)
VALUES('Development Welcome Offer','Sample promotion for the development environment.','PRODUCT','PERCENTAGE',10.00,CURRENT_TIMESTAMP,DATE_ADD(CURRENT_TIMESTAMP,INTERVAL 30 DAY),TRUE),
('Development Repair Offer','Sample repair promotion for local demonstrations.','REPAIR','FIXED_AMOUNT',500.00,CURRENT_TIMESTAMP,DATE_ADD(CURRENT_TIMESTAMP,INTERVAL 30 DAY),TRUE),
('Development Charger Bundle','Sample bundle promotion for the development environment.','BUNDLE','PERCENTAGE',5.00,CURRENT_TIMESTAMP,DATE_ADD(CURRENT_TIMESTAMP,INTERVAL 30 DAY),TRUE);
INSERT INTO offer_eligible_products(offer_id,product_id) SELECT o.id,p.id FROM offers o JOIN products p ON p.sku IN ('FK-1001','FK-1002','FK-1003') WHERE o.title='Development Welcome Offer';
UPDATE offers SET repair_service_id=(SELECT id FROM repair_services WHERE slug='screen-replacement') WHERE title='Development Repair Offer';
INSERT INTO offer_bundle_components(offer_id,product_id) SELECT o.id,p.id FROM offers o JOIN products p ON p.sku IN ('FK-1001','FK-1007') WHERE o.title='Development Charger Bundle';
