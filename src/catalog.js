if(!Array.prototype.at)Object.defineProperty(Array.prototype,"at",{value:function(i){return this[i<0?this.length+i:i]}})

const regions={
'North America':`US Duluth|Proctor|Minneapolis|New York|Chicago|Los Angeles|Miami|San Francisco|Houston|Seattle|Atlanta|Boston|Las Vegas|Detroit|Phoenix|Denver|Washington DC|Dallas|Portland|Philadelphia|Anchorage|Honolulu
CA Toronto|Vancouver|Montréal|Calgary|Thunder Bay|Ottawa
MX Mexico City|Monterrey|Guadalajara|Tijuana
GT Guatemala City|Antigua
BZ Belize City|Belmopan
HN Tegucigalpa|San Pedro Sula
NI Managua|León
SV San Salvador|Santa Ana
CR San José|Limón
PA Panama City|Colón
CU Havana|Santiago de Cuba
JM Kingston|Montego Bay
HT Port-au-Prince|Cap-Haïtien
DO Santo Domingo|Santiago
BS Nassau
BB Bridgetown
KN Basseterre
VC Kingstown
LC Castries
TT Port of Spain|San Fernando
GD St. George’s
DM Roseau
AG St. John’s`,
'South America':`BR São Paulo|Rio de Janeiro|Brasília|Manaus|Recife
AR Buenos Aires|Córdoba|Rosario
CL Santiago|Valparaíso|Antofagasta
CO Bogotá|Medellín|Cali
PE Lima|Cusco
VE Caracas|Maracaibo
UY Montevideo|Salto
PY Asunción|Ciudad del Este
BO La Paz|Santa Cruz
EC Quito|Guayaquil
GY Georgetown|Linden
SR Paramaribo|Lelydorp`,
Europe:`GB London|Manchester|Edinburgh|Belfast|Birmingham|Cardiff
IE Dublin|Cork
DE Berlin|Munich|Hamburg|Frankfurt|Stuttgart
FR Paris|Lyon|Marseille|Toulouse
ES Madrid|Barcelona|Seville
PT Lisbon|Porto
IT Rome|Milan|Naples|Turin
NL Amsterdam|Rotterdam
BE Brussels|Antwerp
LU Luxembourg
LI Vaduz
CH Zürich|Geneva|Basel
AT Vienna|Salzburg
PL Warsaw|Kraków|Gdańsk
CZ Prague|Brno
SK Bratislava|Košice
HU Budapest|Debrecen
RO Bucharest|Cluj
BG Sofia|Varna
GR Athens|Thessaloniki
CY Nicosia|Limassol
MT Valletta
IS Reykjavík
NO Oslo|Bergen
SE Stockholm|Gothenburg
FI Helsinki|Turku
DK Copenhagen|Aarhus
LT Vilnius|Kaunas
LV Riga|Daugavpils
EE Tallinn|Tartu
BA Sarajevo|Mostar
SI Ljubljana|Maribor
HR Zagreb|Split
RS Belgrade|Novi Sad
XK Pristina|Prizren
ME Podgorica|Budva
MK Skopje|Ohrid
AL Tirana|Durrës
BY Minsk|Brest
MD Chișinău|Bălți
UA Kyiv|Lviv|Odesa
RU Moscow|Saint Petersburg|Novosibirsk|Vladivostok
MC Monaco
SM San Marino
AD Andorra la Vella
VA Vatican City`,
Asia:`CN Shanghai|Shenzhen|Beijing|Guangzhou|Chongqing|Wuhan|Chengdu
HK Hong Kong
TW Taipei|Kaohsiung|Hsinchu
JP Tokyo|Osaka|Kyoto|Nagoya|Yokohama
KR Seoul|Busan|Incheon
KP Pyongyang|Hamhung
IN Mumbai|Delhi|Bengaluru|Chennai|Kolkata|Hyderabad
PK Karachi|Islamabad|Lahore
BD Dhaka|Chattogram
LK Colombo|Kandy
NP Kathmandu|Pokhara
BT Thimphu|Paro
MV Malé
ID Jakarta|Surabaya|Denpasar
PH Manila|Cebu|Davao
MY Kuala Lumpur|Penang|Johor Bahru
TH Bangkok|Chiang Mai|Phuket
VN Hanoi|Ho Chi Minh City|Da Nang
SG Singapore
BN Bandar Seri Begawan
TL Dili
KH Phnom Penh|Siem Reap
MM Yangon|Mandalay
LA Vientiane|Pakse
MN Ulaanbaatar|Erdenet
KG Bishkek|Osh
KZ Almaty|Astana
UZ Tashkent|Samarkand
TJ Dushanbe|Khujand
TM Ashgabat|Mary
AF Kabul|Herat
IR Tehran|Isfahan
IQ Baghdad|Basra
TR Istanbul|Ankara|İzmir
GE Tbilisi|Batumi
AZ Baku|Ganja
AM Yerevan|Gyumri
IL Tel Aviv|Jerusalem
PS Ramallah|Gaza City
JO Amman|Aqaba
LB Beirut|Tripoli
SY Damascus|Aleppo
QA Doha|Lusail
AE Dubai|Abu Dhabi|Sharjah
SA Riyadh|Jeddah|Dammam
KW Kuwait City
BH Manama
OM Muscat|Salalah
YE Sana’a|Aden`,
Africa:`CD Kinshasa|Lubumbashi|Kolwezi|Manono
CG Brazzaville|Pointe-Noire
ZA Johannesburg|Cape Town|Durban
NG Lagos|Abuja|Kano
EG Cairo|Alexandria
MA Casablanca|Rabat|Marrakesh
DZ Algiers|Oran
TN Tunis|Sfax
LY Tripoli|Benghazi
ET Addis Ababa|Dire Dawa
KE Nairobi|Mombasa
TZ Dar es Salaam|Dodoma
UG Kampala|Entebbe
RW Kigali|Butare
BI Bujumbura|Gitega
SS Juba|Wau
SD Khartoum|Port Sudan
DJ Djibouti
SO Mogadishu|Kismayo
ER Asmara|Massawa
MG Antananarivo|Toamasina
MU Port Louis
KM Moroni
SC Victoria
MZ Maputo|Beira
MW Lilongwe|Blantyre
ZM Lusaka|Ndola
ZW Harare|Bulawayo
BW Gaborone|Francistown
NA Windhoek|Walvis Bay
SZ Mbabane|Manzini
LS Maseru|Leribe
AO Luanda|Lobito
GQ Malabo|Bata
GA Libreville|Port-Gentil
CM Douala|Yaoundé
CF Bangui|Bimbo
TD N’Djamena|Moundou
NE Niamey|Zinder
ML Bamako|Sikasso
BF Ouagadougou|Bobo-Dioulasso
BJ Cotonou|Porto-Novo
TG Lomé|Kara
GH Accra|Kumasi
CI Abidjan|Yamoussoukro
LR Monrovia|Buchanan
SL Freetown|Bo
GN Conakry|Kankan
GW Bissau|Bafatá
SN Dakar|Thiès
GM Banjul|Serekunda
MR Nouakchott|Nouadhibou
ST São Tomé
CV Praia`,
Oceania:`AU Sydney|Melbourne|Perth|Brisbane|Adelaide
NZ Auckland|Wellington|Christchurch
PG Port Moresby|Lae
FJ Suva|Nadi
SB Honiara
VU Port Vila
TO Nukuʻalofa
WS Apia
NR Yaren
KI Tarawa
FM Palikir
TV Funafuti
MH Majuro
PW Ngerulmud`}
const entries=Object.entries,keys=Object.keys,vals=Object.values,clamp=(x,a=0,b=100)=>Math.min(b,Math.max(a,x)),sum=(a,f=x=>x)=>a.reduce((s,x)=>s+f(x),0),round=Math.round,ceil=Math.ceil,floor=Math.floor,copy=x=>JSON.parse(JSON.stringify(x)),seq=n=>Array.from({length:n},(_,i)=>i)
const places={},dn={"AF":"Afghanistan","AL":"Albania","DZ":"Algeria","AD":"Andorra","AO":"Angola","AG":"Antigua & Barbuda","AR":"Argentina","AM":"Armenia","AU":"Australia","AT":"Austria","AZ":"Azerbaijan","BS":"Bahamas","BH":"Bahrain","BD":"Bangladesh","BB":"Barbados","BY":"Belarus","BE":"Belgium","BZ":"Belize","BJ":"Benin","BT":"Bhutan","BO":"Bolivia","BA":"Bosnia & Herzegovina","BW":"Botswana","BR":"Brazil","BN":"Brunei","BG":"Bulgaria","BF":"Burkina Faso","BI":"Burundi","KH":"Cambodia","CM":"Cameroon","CA":"Canada","CV":"Cape Verde","CF":"Central African Republic","TD":"Chad","CL":"Chile","CN":"China","CO":"Colombia","KM":"Comoros","CR":"Costa Rica","CI":"Côte d’Ivoire","HR":"Croatia","CU":"Cuba","CY":"Cyprus","CZ":"Czechia","DK":"Denmark","DJ":"Djibouti","DM":"Dominica","DO":"Dominican Republic","CD":"DR Congo","EC":"Ecuador","EG":"Egypt","SV":"El Salvador","GQ":"Equatorial Guinea","ER":"Eritrea","EE":"Estonia","SZ":"Eswatini","ET":"Ethiopia","FJ":"Fiji","FI":"Finland","FR":"France","GA":"Gabon","GM":"Gambia","GE":"Georgia","DE":"Germany","GH":"Ghana","GR":"Greece","GD":"Grenada","GT":"Guatemala","GN":"Guinea","GW":"Guinea-Bissau","GY":"Guyana","HT":"Haiti","HN":"Honduras","HK":"Hong Kong SAR China","HU":"Hungary","IS":"Iceland","IN":"India","ID":"Indonesia","IR":"Iran","IQ":"Iraq","IE":"Ireland","IL":"Israel","IT":"Italy","JM":"Jamaica","JP":"Japan","JO":"Jordan","KZ":"Kazakhstan","KE":"Kenya","KI":"Kiribati","XK":"Kosovo","KW":"Kuwait","KG":"Kyrgyzstan","LA":"Laos","LV":"Latvia","LB":"Lebanon","LS":"Lesotho","LR":"Liberia","LY":"Libya","LI":"Liechtenstein","LT":"Lithuania","LU":"Luxembourg","MG":"Madagascar","MW":"Malawi","MY":"Malaysia","MV":"Maldives","ML":"Mali","MT":"Malta","MH":"Marshall Islands","MR":"Mauritania","MU":"Mauritius","MX":"Mexico","FM":"Micronesia","MD":"Moldova","MC":"Monaco","MN":"Mongolia","ME":"Montenegro","MA":"Morocco","MZ":"Mozambique","MM":"Myanmar (Burma)","NA":"Namibia","NR":"Nauru","NP":"Nepal","NL":"Netherlands","NZ":"New Zealand","NI":"Nicaragua","NE":"Niger","NG":"Nigeria","KP":"North Korea","MK":"North Macedonia","NO":"Norway","OM":"Oman","PK":"Pakistan","PW":"Palau","PS":"Palestinian Territories","PA":"Panama","PG":"Papua New Guinea","PY":"Paraguay","PE":"Peru","PH":"Philippines","PL":"Poland","PT":"Portugal","QA":"Qatar","CG":"Republic of the Congo","RO":"Romania","RU":"Russia","RW":"Rwanda","WS":"Samoa","SM":"San Marino","ST":"São Tomé & Príncipe","SA":"Saudi Arabia","SN":"Senegal","RS":"Serbia","SC":"Seychelles","SL":"Sierra Leone","SG":"Singapore","SK":"Slovakia","SI":"Slovenia","SB":"Solomon Islands","SO":"Somalia","ZA":"South Africa","KR":"South Korea","SS":"South Sudan","ES":"Spain","LK":"Sri Lanka","KN":"St. Kitts & Nevis","LC":"St. Lucia","VC":"St. Vincent & Grenadines","SD":"Sudan","SR":"Suriname","SE":"Sweden","CH":"Switzerland","SY":"Syria","TW":"Taiwan","TJ":"Tajikistan","TZ":"Tanzania","TH":"Thailand","TL":"Timor-Leste","TG":"Togo","TO":"Tonga","TT":"Trinidad & Tobago","TN":"Tunisia","TR":"Türkiye","TM":"Turkmenistan","TV":"Tuvalu","UG":"Uganda","UA":"Ukraine","AE":"United Arab Emirates","GB":"United Kingdom","US":"United States","UY":"Uruguay","UZ":"Uzbekistan","VU":"Vanuatu","VA":"Vatican City","VE":"Venezuela","VN":"Vietnam","YE":"Yemen","ZM":"Zambia","ZW":"Zimbabwe"},country=k=>({CD:'DR Congo',CG:'Republic of the Congo',US:'United States',KR:'South Korea',GB:'United Kingdom'})[k]||dn[k]
function hash(x){let n=1;for(let c of String(x))n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;return n}
for(let [region,lines] of entries(regions))for(let line of lines.split('\n')){
 let k=line.slice(0,2),z=hash(k+'market'),cities=line.slice(3).split('|'),group='US GB CA CH AU NO DE FR NL JP AT IE IS DK FI SE SG NZ BE LU QA AE IL KR IT HK MC LI'.split(' ').includes(k)?3:'PL CZ CN MX CL AR BR TR ES GR PT SA MY TW HU RU ZA RO HR KW EE TH PA CR CY LV LT UY'.split(' ').includes(k)?2:'IN ID EG CO UA MA VN PH BD NG KE PK PE KZ'.split(' ').includes(k)?1:0
 places[k]={k,region,cities,cost:[.45,.58,.76,1][group]+z%9/100,buy:[.69,.8,.94,1.08][group],tax:({US:21,GB:23,AE:10,SG:16,CN:24,IE:13,DE:28,CA:25})[k]||15+z%16,tariff:2+z%8,permit:125+z%225,scale:clamp(.73+.078*cities.length,.8,1.21)}
}
const countries=keys(places).sort((a,b)=>country(a).localeCompare(country(b)))
// Each row defines setup assets, normal ticket, monthly units, output and component markets.
const db=[],groups=[]
function sector(group,model,rows){
 groups.push(group)
 for(let line of rows.split('\n')){
 let [name,cost,price,cap,out,inputs='',items='']=line.split('|')
 let id=db.length
 db.push({id,group,model,name,cost:+cost,price:+price,cap:+cap,out,inputs:inputs?inputs.split(','):[],items:[out,...items?items.split(','):[]]})
 }}
sector('Local services','service',`Lawn care|420|50|110|Mowing|Fuel|Edging,Yard cleanup
Junk removal|1150|165|56|Pickup|Fuel|House clearance,Appliance pickup
Car detailing|620|125|62|Detail|Chemicals|Interior,Exterior,Ceramic coat
House cleaning|260|115|50|Home clean|Chemicals|Deep clean,Move-out
Snow removal|1650|85|98|Plowing|Fuel|Sidewalks,Salting
Pressure washing|850|145|51|Wash|Fuel|Driveway,Siding
Dog walking|100|24|185|Walk||Group walk,Pet sitting
Painting|780|450|24|Paint job|Chemicals|Exterior,Commercial
Appliance repair|1200|160|55|Repair|Chips|Diagnostic,Installation
Mobile photography|1450|220|30|Portrait||Wedding,Product shoot
Moving crew|3600|480|36|Move|Fuel|Packing,Long haul
Laundry|19000|17|1200|Laundry|Chemicals|Dry cleaning,Wash and fold`)
sector('Food & dining','food',`Pizza restaurant|18500|21|2200|Pizza|Grain,Dairy|Calzone,Breadsticks,Deep dish
Burger shop|26000|14|3500|Burger|Beef,Potatoes|Fries,Sliders
Coffee shop|12800|6|4600|Latte|Coffee,Dairy|Espresso,Cold brew,Mocha
Bakery|7200|9|2650|Bread|Grain,Dairy|Croissant,Cake,Donuts
Food truck|8100|13|1750|Tacos|Grain,Beef|Burritos,Street corn
Ice cream shop|14600|7|3400|Ice cream|Dairy|Gelato,Shake
Fine dining|105000|110|1050|Tasting menu|Beef,Produce|Chef’s table,Brunch
Sushi bar|35000|32|1840|Sushi|Seafood,Grain|Sashimi,Poke
Catering|3800|630|35|Buffet|Produce,Beef|Box lunches,Reception
Smoothie stand|2100|8|1700|Smoothie|Produce,Dairy|Juice,Protein shake
Deli|18400|14|2400|Sandwich|Grain,Beef|Salad,Soup`)
sector('Retail & online','store',`Jersey resale|620|42|210|Jersey|Apparel|Basketball,Football,Hockey,Soccer
Apparel brand|980|56|225|Apparel|Textiles|Hoodie,T-shirt,Jacket,Joggers,Hat
Online marketplace|3300|15|1100|Seller fee|Cloud|Pro account,Featured listing
Sneaker store|4600|125|165|Sneakers|Textiles|Training shoes,Cleats
Grocery store|52000|55|2700|Groceries|Produce,Dairy|Organic basket,Pantry box
Convenience store|29500|11|4900|Essentials|Beverages,Snacks|Lunch bag,Drinks
Bookstore|5600|22|760|Book|Paper|Hardcover,Textbook
Furniture store|22000|540|115|Furnishings|Furniture|Living room,Office set
Hardware store|43000|68|1050|Tools|Steel|Garden kit,Fasteners
Pharmacy|66000|46|1750|Health goods|Medicines|First aid,Personal care
Department store|225000|95|3400|Home goods|Apparel,Furniture|Menswear,Womenswear
Pet store|15300|39|740|Pet supplies|Grain|Pet food,Toys`)
sector('Farming & fishing','raw',`Grain farm|84000|4|11600|Grain|Fuel
Potato farm|55000|3|13000|Potatoes|Fuel
Greenhouse|15900|6|5100|Produce|Power
Dairy farm|134000|5|13500|Dairy|Grain
Cattle ranch|165000|65|1400|Beef|Grain
Coffee plantation|62000|16|2700|Coffee|Fuel
Fishing fleet|235000|35|3800|Seafood|Fuel
Cotton farm|92000|10|5400|Cotton|Fuel
Orchard|48000|12|3100|Fruit|Fuel
Poultry farm|61000|12|4500|Poultry|Grain`)
sector('Resources','raw',`Lithium mine|1200000|24|13750|Lithium|Fuel
Copper mine|1850000|12|40500|Copper|Power
Iron mine|2400000|110|5200|Iron|Fuel
Gold mine|3500000|2500|295|Gold|Power
Coal mine|1150000|94|3600|Coal|Fuel
Silica quarry|390000|50|2800|Silica|Fuel
Logging|125000|98|760|Timber|Fuel
Nickel mine|2100000|20|24300|Nickel|Fuel
Bauxite mine|1300000|65|5300|Bauxite|Power
Rare earth mine|4200000|340|2040|Rare earths|Power`)
sector('Energy & utilities','raw',`Oil drilling|2500000|82|6800|Crude|Power
Solar farm|355000|85|1200|Power|
Wind farm|1180000|85|3550|Power|
Hydroelectric dam|16000000|85|28500|Power|
Gas utility|950000|60|4200|Natural gas|Fuel
Water utility|740000|32|5900|Water|Power
Geothermal plant|3750000|85|8300|Power|
Nuclear plant|168000000|85|236000|Power|`)
sector('Processing','factory',`Steel mill|3200000|830|950|Steel|Iron,Coal
Oil refinery|5100000|135|6900|Fuel|Crude
Aluminum smelter|2700000|2200|310|Aluminum|Bauxite,Power
Glassworks|365000|35|5500|Glass|Silica,Power
Sawmill|145000|270|420|Lumber|Timber
Paper mill|650000|680|420|Paper|Timber
Textile mill|280000|24|7100|Textiles|Cotton
Chemical plant|920000|130|3100|Chemicals|Crude
Cement plant|775000|135|2120|Cement|Power
Recycling plant|415000|115|1750|Recyclate|Scrap`)
sector('Manufacturing','factory',`Battery factory|720000|85|4200|Batteries|Lithium,Nickel|Power bank,Storage cell
Semiconductor fab|8500000|140|17400|Chips|Silica,Copper|Mobile processor,Graphics processor
Display factory|1100000|120|4200|Displays|Glass,Rare earths|OLED panel,Touch panel
Electronics|125000|699|390|Smartphone|Chips,Batteries,Displays|Tablet,Gamepad,Laptop,Desktop,Smartwatch,Headphones,Keyboard,Router,Camera
Furniture workshop|24000|340|140|Furniture|Lumber,Textiles|Table,Chair,Sofa
Vehicle assembly|5300000|37500|55|Vehicles|Steel,Chips|Electric car,Pickup,Van,SUV
Beverage bottling|81000|4|28000|Beverages|Water,Fruit|Soda,Juice
Snack factory|168000|5|28000|Snacks|Potatoes,Grain|Chips & dip,Pretzels
Garment factory|42000|32|2400|Apparel|Textiles|Jackets,Jerseys
Home appliances|390000|600|410|Appliances|Steel,Chips|Washer,Oven
Bicycle factory|79000|510|230|Bicycle|Aluminum|E-bike,Road bike
Industrial robotics|2150000|25000|35|Robots|Chips,Steel|Assembly arm,Sorting robot
Medical equipment|750000|1550|245|Devices|Chips,Glass|Scanner,Monitor
Packaging factory|115000|8|13000|Packaging|Paper|Cartons,Mailers`)
sector('Technology','digital',`Software studio|1250|65|230|Software|Cloud|Productivity,Accounting,Design
AI lab|58000|135|710|AI service|Cloud,Chips|Language model,Vision model
Web design|450|900|9|Website|Cloud|Storefront,Portfolio
Mobile apps|800|6|1750|App|Cloud|Fitness,Productivity
Cloud hosting|84000|60|1830|Cloud|Chips,Power|Compute,Storage
Cybersecurity firm|5400|550|48|Audit|Cloud|Monitoring,Training
Data analytics|4200|350|65|Insights|Cloud|Forecast,Survey
Search platform|19500|7|6800|Search ad|Cloud|Sponsored result,Video ad
Social network|9500|12|2600|Ad campaign|Cloud|Sponsored post,Subscription
Payment processor|47500|4|22100|Processing|Cloud|Enterprise plan,Checkout`)
sector('Transport & logistics','freight',`Courier service|1750|18|610|Delivery|Fuel|Local,Overnight
Trucking|59000|1800|38|Truckload|Fuel|Refrigerated,Flatbed
Shipping line|4100000|2300|480|Container|Fuel|Bulk cargo,Express
Freight railroad|9900000|3700|580|Rail freight|Fuel|Intermodal,Grain train
Airline|12800000|390|8200|Flight|Fuel|Business class,Charter
Air cargo|5800000|3100|460|Air freight|Fuel|Priority cargo,Medical freight
Taxi fleet|15500|29|1100|Ride|Fuel|Airport ride,Executive
Bus operator|96000|32|2800|Bus trip|Fuel|Intercity,Charter
Warehousing|124000|55|1950|Storage|Power|Cold storage,Secure storage
Freight broker|6200|260|124|Dispatch|Cloud|Routing,Customs services`)
sector('Property & building','project',`General contractor|9200|13800|4|Renovation|Lumber,Cement|Remodel,Addition
Homebuilder|135000|210000|2|Home|Lumber,Cement|Townhouse,Duplex
Commercial developer|820000|890000|2|Commercial build|Steel,Cement|Office block,Strip mall
Property manager|2350|175|85|Management fee|Cloud|Short term,Long term
Rental housing|195000|1350|20|Apartment|Power|Studio,Two bedroom
Real estate agency|3700|4200|6|Listing|Cloud|Buyer representation,Commercial
Roofing|6500|5500|7|Roof|Lumber|Shingles,Metal roof
Plumbing|5200|480|51|Plumbing|Copper|Installation,Repair
Electrical contractor|7500|690|49|Wiring|Copper|Installation,Inspection
Road construction|480000|92000|5|Roadwork|Cement,Fuel|Bridge,Resurfacing`)
sector('Defense & aerospace','project',`Military contractor|450000|29500|19|Field shelters|Steel,Textiles|Protective gear,Field kitchens,Base support,Communications kits,Transport vehicles
Shipyard|6500000|1450000|3|Vessel|Steel,Chips|Ferry,Tugboat
Aircraft factory|9200000|1800000|3|Aircraft|Aluminum,Chips|Regional jet,Cargo plane
Satellite company|2100000|310000|4|Satellite|Chips,Aluminum|Weather,Communications
Launch provider|24000000|3600000|3|Launch|Fuel,Aluminum|Orbital flight,Research flight
Aviation maintenance|295000|18500|18|Inspection|Aluminum|Engine overhaul,Refit`)
sector('Finance','digital',`Community bank|2500000|235|3200|Account service|Cloud|Business credit,Savings
Insurance|615000|210|1550|Policy|Cloud|Home,Vehicle,Commercial
Investment fund|285000|540|435|Management fee|Cloud|Equity fund,Index fund
Mortgage brokerage|21500|2700|22|Origination|Cloud|Refinance,Commercial lending
Consumer lending|165000|480|325|Loan servicing|Cloud|Installment,Revolving
Stock brokerage|115000|15|9600|Trade|Cloud|Options,Fund access`)
sector('Arts & media','digital',`Game studio|2600|32|530|Game|Cloud|Strategy,Racing,Adventure
Film studio|195000|14|15500|Film ticket|Cloud|Comedy,Drama
Streaming platform|66000|17|7200|Streaming|Cloud|Family plan,Sports plan
Record label|18500|12|4200|Album|Cloud|Single,Royalty
Radio station|36500|115|620|Radio ad|Power|Drive time,Podcast
Newspaper|4100|12|1900|Newspaper|Paper|Digital edition,Sunday edition
Television network|320000|540|460|TV spot|Cloud|News,Entertainment
Podcast studio|650|45|205|Sponsorship|Cloud|Interview,Series
Publishing house|13800|25|1660|Publication|Paper|Novel,Nonfiction
Internet provider|320000|78|2640|Broadband|Copper|Fiber,Wireless
Mobile carrier|1450000|66|8050|Mobile plan|Chips|Prepaid,Unlimited`)
sector('Hospitality & sports','venue',`Hotel|760000|175|1750|Room|Power|Suite,Double
Motel|245000|90|1180|Overnight|Power|Family room,Extended stay
Resort|2400000|395|1890|Resort stay|Power|Villa,Spa package
Vacation rentals|115000|210|250|Short stay|Power|Cabin,Beach house
Travel agency|3650|150|128|Booking|Cloud|Tour,Cruise
Gym|35400|55|990|Membership|Power|Personal training,Group class
Hockey arena|935000|275|680|Ice rental|Power|League game,Tournament
Pro sports team|8900000|98|22600|Game ticket|Apparel|Season pass,Box seat
Sporting goods|27200|115|540|Sports gear|Textiles|Hockey stick,Running shoes
Movie theater|135000|15|9600|Screening|Power|Matinee,Premiere
Amusement park|1950000|75|9200|Park pass|Power|Fast pass,Season ticket
Event production|8900|3200|12|Event|Power|Concert,Convention`)
sector('Health & education','service',`Medical clinic|145000|210|610|Visit|Medicines|Checkup,Consultation
Hospital|3750000|1200|1370|Care|Medicines,Devices|Outpatient,Inpatient
Dental practice|135000|325|370|Dental care|Devices|Cleaning,Crown
Drug manufacturer|1250000|75|7300|Medicines|Chemicals|Capsule,Topical
Veterinary practice|62000|185|410|Vet visit|Medicines|Grooming,Checkup
Tutoring|150|42|125|Lesson||Exam prep,Math
Online courses|480|74|122|Course|Cloud|Business,Coding
Trade school|103000|840|110|Training|Tools|Welding,Carpentry
Private school|280000|1450|125|Tuition|Paper|Primary,Secondary
Childcare|14300|980|32|Daycare|Produce|Preschool,After school`)
sector('Professional services','service',`Accounting practice|2200|325|55|Tax return|Cloud|Bookkeeping,Audit
Consulting|900|1100|13|Advisory|Cloud|Strategy,Operations
Advertising agency|1650|850|22|Campaign|Cloud|Social,Outdoor
Legal practice|8400|880|45|Legal work|Cloud|Contracts,Litigation
Staffing agency|6800|760|43|Placement|Cloud|Recruiting,Temporary
Architecture studio|12000|4800|10|Blueprint|Cloud|Residential,Commercial
Translation|210|110|60|Translation||Technical,Live
Security services|12900|540|79|Patrol|Fuel|Event security,Monitoring
Waste collection|68000|110|810|Scrap|Fuel|Commercial pickup,Residential
Auto repair|19500|380|135|Auto service|Steel|Oil change,Bodywork
Car dealership|126000|42000|10|Car|Vehicles|Fleet,Used car
Car rental|78000|85|985|Car hire|Fuel|Economy,Premium
Jewelry studio|11000|720|58|Jewelry|Gold|Ring,Necklace
Watchmaker|31000|950|72|Watch|Gold,Glass|Automatic,Sport
Barbershop|4950|34|430|Haircut||Fade,Beard trim`)

