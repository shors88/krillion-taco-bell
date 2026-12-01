// Editorial points, not measured player frequencies. U.S. menu history, not live availability.
export const sources={
 tacos:'https://www.tacobell.com/food/tacos',burritos:'https://www.tacobell.com/food/burritos',specialties:'https://www.tacobell.com/food/specialties',sides:'https://www.tacobell.com/food/snacks-sweets',veggie:'https://www.tacobell.com/food/vegetarian',breakfast:'https://www.tacobell.com/food/breakfast',drinks:'https://www.tacobell.com/food/drinks',
 decades:'https://www.tacobell.com/newsroom/taco-bell-brings-back-nostalgic-fan-favorites-in-nationwide-decades-menu',
 retired:'https://www.tacobell.com/newsroom/taco-bell-is-revamping-its-menu'
};
const item=(name,score,tags,aliases=[])=>({name,score,tags:tags.split(' '),aliases});
export const items=[
 item('Crunchy Taco',15,'taco crunchy',['hard taco','hard shell taco']),
 item('Soft Taco',15,'taco soft'),item('Crunchy Taco Supreme',35,'taco crunchy supreme'),item('Soft Taco Supreme',40,'taco soft supreme'),
 item('Nacho Cheese Doritos Locos Taco',25,'taco crunchy',['doritos locos taco','doritos locos tacos','nacho cheese doritos locos tacos','DLT']),
 item('Nacho Cheese Doritos Locos Taco Supreme',55,'taco crunchy supreme',['doritos locos taco supreme','nacho cheese doritos locos tacos supreme']),
 item('Spicy Potato Soft Taco',40,'taco soft potato veggie retired',['potato taco']),
 item('Cantina Chicken Crispy Taco',65,'taco crunchy chicken cantina'),item('Cantina Chicken Soft Taco',65,'taco soft chicken cantina'),
 item('Chalupa Supreme',25,'taco supreme'),item('Black Bean Chalupa Supreme',75,'taco supreme veggie blackbean'),
 item('Bean Burrito',15,'burrito veggie'),item('Beefy 5-Layer Burrito',20,'burrito',['5 layer burrito','beefy five layer']),
 item('Burrito Supreme',30,'burrito supreme'),item('Cheesy Bean and Rice Burrito',35,'burrito veggie cheese rice',['CBR']),
 item('Grilled Cheese Burrito',25,'burrito cheese'),item('Black Bean Grilled Cheese Burrito',75,'burrito veggie blackbean cheese'),
 item('Chili Cheese Burrito',85,'burrito cheese',['chilito']),item('Cantina Chicken Burrito',65,'burrito chicken cantina'),
 item('Beefy Potato Loaded Griller',85,'burrito potato'),
 item('Crunchwrap Supreme',15,'special supreme',['crunchwrap']),item('Black Bean Crunchwrap Supreme',65,'special supreme veggie blackbean',['black bean crunchwrap']),
 item('Mexican Pizza',20,'special'),item('Veggie Mexican Pizza',65,'special veggie'),item('Cheesy Roll Up',50,'special veggie cheese',['cheesy rollup']),
 item('3 Cheese Chicken Flatbread Melt',80,'special chicken cheese',['three cheese chicken flatbread melt','chicken flatbread melt']),
 item('Cheese Quesadilla',30,'veggie cheese quesadilla'),
 item('Nacho Fries',15,'side potato veggie',['large nacho fries']),item('Cheesy Fiesta Potatoes',35,'side potato veggie cheese retired',['fiesta potatoes']),
 item('Chips and Nacho Cheese Sauce',30,'side veggie cheese',['chips and cheese','chips and nacho cheese']),item('Chips and Guacamole',65,'side veggie'),
 item('Black Beans',65,'side veggie blackbean'),item('Black Beans and Rice',75,'side veggie blackbean rice'),item('Pintos N Cheese',90,'side veggie cheese',['pintos and cheese']),
 item('Cinnamon Twists',20,'sweet veggie'),item('Cinnabon Delights',35,'sweet veggie',['cinnabon delights 2 pack','cinnabon delights 12 pack']),
 item('Tostada',65,'decades veggie'),item('Green Sauce Burrito',90,'decades burrito veggie'),item('Meximelt',65,'decades'),
 item('Gordita Supreme',70,'decades supreme',['beef gordita supreme']),item('Caramel Apple Empanada',80,'decades sweet',['apple empanada']),
 item('Grilled Steak Soft Taco',85,'retired taco soft',['steak soft taco']),item('7-Layer Burrito',65,'retired burrito veggie',['seven layer burrito']),
 item('Nachos Supreme',65,'retired supreme nachos'),item('Beefy Fritos Burrito',80,'retired burrito'),item('Spicy Tostada',85,'retired veggie'),
 item('Triple Layer Nachos',90,'retired nachos',['triple layer nacho']),item('Cheesy Potato Loaded Griller',90,'retired potato cheese',['loaded potato griller']),
 item('Beefy Nacho Loaded Griller',90,'retired',['beefy nacho griller']),item('Mini Skillet Bowl',95,'retired breakfast'),
 item('Cheesy Toasted Breakfast Burrito Bacon',55,'breakfast burrito cheese',['bacon cheesy toasted breakfast burrito']),
 item('Cheesy Toasted Breakfast Burrito Sausage',55,'breakfast burrito cheese',['sausage cheesy toasted breakfast burrito']),
 item('Cheesy Toasted Breakfast Burrito Potato',70,'breakfast burrito cheese potato veggie',['potato cheesy toasted breakfast burrito']),
 item('Grande Toasted Breakfast Burrito Steak',80,'breakfast burrito',['steak grande toasted breakfast burrito']),
 item('Grande Toasted Breakfast Burrito Sausage',70,'breakfast burrito',['sausage grande toasted breakfast burrito']),
 item('Grande Toasted Breakfast Burrito Bacon',70,'breakfast burrito',['bacon grande toasted breakfast burrito']),
 item('Breakfast Quesadilla Sausage',70,'breakfast quesadilla',['sausage breakfast quesadilla']),item('Breakfast Quesadilla Bacon',65,'breakfast quesadilla',['bacon breakfast quesadilla']),
 item('Breakfast Quesadilla Steak',80,'breakfast quesadilla',['steak breakfast quesadilla']),
 item('Breakfast California Crunchwrap',90,'breakfast',['california breakfast crunchwrap','california crunchwrap']),
 item('Breakfast Crunchwrap Bacon',35,'breakfast',['bacon breakfast crunchwrap']),item('Breakfast Crunchwrap Sausage',40,'breakfast',['sausage breakfast crunchwrap'])
];
const by=tag=>items.filter(x=>x.tags.includes(tag));
const named=(name,score,aliases=[])=>({name,score,aliases});
const questions=[];
function q(id,category,prompt,hint,answers,sourceKeys){questions.push({id,category,prompt,hint,answers,sources:sourceKeys.map(k=>sources[k])});}
q('tacos','The menu','Name a Taco Bell taco.','A named U.S. menu item, past or present. Chalupas count, too.',by('taco'),['tacos','retired']);
q('burritos','Wrapped up','Name a Taco Bell burrito.','Past or present. Give the item’s name, not a custom order.',by('burrito'),['burritos','breakfast','retired','decades']);
q('supreme','Supreme knowledge','Name an item with “Supreme” in its name.','Think beyond the taco. Past U.S. menu items count.',by('supreme'),['tacos','burritos','specialties','retired','decades']);
q('potato','Potato appreciation','Name a Taco Bell potato item.','Fries, sides, and named potato-filled items all count.',by('potato'),['tacos','sides','burritos','breakfast','retired']);
q('veggie','Plant your flag','Name a vegetarian Taco Bell food item.','Standard named items, past or present; no custom substitutions.',by('veggie'),['veggie','sides','decades','retired','breakfast']);
q('blackbean','Bean thinking','Name an item with “Black Bean” or “Black Beans” in its name.','An item or a side. Give its full name.',by('blackbean'),['veggie','sides','burritos']);
q('sweet','Sweet finish','Name a Taco Bell dessert.','The classics and the 2024 Decades comeback all count.',by('sweet'),['sides','decades']);
q('sides','On the side','Name a savory Taco Bell side.','Think small side dishes, not main items or individual sauce packets.',by('side'),['sides']);
q('breakfast','Early cravings','Name a Taco Bell breakfast food item.','Include the filling for burritos, quesadillas, and Crunchwraps.',by('breakfast'),['breakfast','retired']);
q('decades','Time machine','Name an item from the 2024 Decades Menu.','Five throwbacks, from the ’60s through the ’00s.',by('decades'),['decades']);
q('retired','Gone, but remembered','Name an item in Taco Bell’s August 2020 menu cuts.','Some came back later! This asks about the announced 2020 removals.',by('retired'),['retired']);
q('soft','Soft spot','Name a soft taco from Taco Bell.','Past or present. Give the named menu item.',by('soft'),['tacos','retired']);
q('crunchy','Crunch time','Name a crunchy or crispy taco.','Standard crunchy tacos, Doritos shells, and Cantina all count.',by('crunchy'),['tacos']);
q('cheese-name','Say cheese','Name a food item with “Cheese” or “Cheesy” in its name.','Past or present. “Quesadilla” alone doesn’t count as the word cheese.',items.filter(x=>/chees/i.test(x.name)),['burritos','specialties','veggie','sides','breakfast','retired','tacos']);
q('cantina','Cantina calling','Name a Cantina Chicken taco or burrito.','Give its full name. There are two taco styles.',by('cantina'),['tacos','burritos']);
q('quesadilla','Folded favorites','Name a cheese or breakfast quesadilla.','For breakfast, include the filling. No custom orders.',by('quesadilla'),['veggie','breakfast']);
q('breakfast-burrito','Morning wrap','Name a toasted breakfast burrito.','Include Cheesy or Grande and its filling.',items.filter(x=>x.name.includes('Toasted Breakfast')),['breakfast']);
q('crunchwrap','Six-sided knowledge','Name a Crunchwrap variety.','Include the filling for breakfast versions.',items.filter(x=>x.name.includes('Crunchwrap')),['specialties','veggie','breakfast']);
q('veggie-burrito','Beans in a blanket','Name a vegetarian burrito.','A named past or present item, without substitutions.',items.filter(x=>x.tags.includes('burrito')&&x.tags.includes('veggie')),['burritos','retired','decades','breakfast']);
q('old-burrito','Burrito archive','Name a burrito from the 2020 cuts or 2024 Decades Menu.','Either historical list counts.',items.filter(x=>x.tags.includes('burrito')&&(x.tags.includes('retired')||x.tags.includes('decades'))),['retired','decades']);
q('cheesy-side','Side of cheese','Name a savory side with “Cheese” or “Cheesy” in its name.','Give the whole side dish name.',by('side').filter(x=>/chees/i.test(x.name)),['sides']);
q('bean-name','Bean there','Name a food item with “Bean” or “Beans” in its name.','Named menu items and sides count.',items.filter(x=>/bean/i.test(x.name)),['burritos','veggie','sides']);
q('tostada-ingredients','Build a classic','Name a topping on the 2024 Decades Tostada.','Name one topping, not the shell.',[named('Refried beans',20,['beans']),named('Red sauce',75),named('Lettuce',35),named('Shredded cheese',40,['cheese','cheddar cheese'])],['decades']);
q('meximelt-ingredients','Melt your mind','Name a filling in the 2024 Meximelt.','A cheese variety, the protein, or the prepared salsa counts.',[named('Seasoned beef',15,['beef']),named('Pico de gallo',55,['pico']),named('Three-cheese blend',35,['cheese','three cheese']),named('Mozzarella',95),named('Cheddar',60),named('Monterey Jack',85,['monterey jack cheese'])],['decades']);
q('green-burrito','Green light','Name a filling in the 2024 Green Sauce Burrito.','The prepared sauce counts; individual sauce ingredients don’t.',[named('Refried beans',20,['beans']),named('Onions',65,['onion']),named('Cheddar cheese',45,['cheddar','cheese','shredded cheddar cheese']),named('Green sauce',30)],['decades']);
q('gordita-ingredients','Inside the Gordita','Name a filling in the 2024 Beef Gordita Supreme.','The prepared cheese blend or any one of its cheese varieties counts.',[named('Seasoned beef',15,['beef']),named('Sour cream',35,['reduced fat sour cream']),named('Lettuce',30),named('Tomatoes',40,['tomato','diced tomatoes']),named('Three-cheese blend',50,['cheese','three cheese']),named('Mozzarella',95),named('Cheddar',65),named('Monterey Jack',85)],['decades']);
q('nachos-box','Loaded knowledge','Name a topping in the 2020 Grande Nachos Box.','One topping, not the tortilla chips or drink.',[named('Seasoned beef',15,['beef']),named('Refried beans',30,['beans']),named('Nacho cheese sauce',25,['nacho cheese']),named('Three-cheese blend',70,['three cheese','cheese']),named('Pico de gallo',75,['pico']),named('Guacamole',60,['guac']),named('Sour cream',35,['reduced fat sour cream'])],['retired']);
q('retired-potato','Potato flashback','Name a potato item in the August 2020 menu cuts.','Some of these favorites returned later.',by('retired').filter(x=>x.tags.includes('potato')),['retired']);
q('long-name','Big name energy','Name a menu item with at least five words.','Use its full name. Hyphenated terms count as one word.',items.filter(x=>x.name.split(' ').length>=5),['tacos','burritos','breakfast','specialties','sides']);
q('short-name','Keep it short','Name a menu food item with just one or two words.','Use the actual item name, not an abbreviation.',items.filter(x=>x.name.split(' ').length<=2),['tacos','burritos','specialties','sides','decades','retired']);
export {questions};
