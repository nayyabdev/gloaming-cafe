/* id, name, words, price in pence, allergens, thread colour */
window.MENU = [
  ['Fish and chips', [
    ['haddock','Haddock supper','Battered haddock on twice-cooked chips',1350,'fish, gluten','#f2c230'],
    ['smokie','Smoked haddock supper','Oak-smoked first, then battered',1450,'fish, gluten','#d9782d'],
    ['scampi','Scampi basket','Breaded langoustine tails with lemon',1395,'crustaceans, gluten','#e79a93'],
    ['haggis','Haggis supper','Haggis pudding in crisp batter',1095,'gluten, oats','#8c3b32'],
    ['cauli','Cauliflower supper','For those who don’t eat fish. Vegan, fried apart',1050,'gluten','#b9c08a']]],
  ['On the side', [
    ['chips','Chips','Salt and sauce, or salt and vinegar',420,'sulphites','#e8cf8a'],
    ['peas','Mushy peas','Marrowfat peas, a little mint',280,'none','#5f8f4e'],
    ['onion','Pickled onion','One, large, loud',120,'sulphites','#a9b7bd']]],
  ['Coffee', [
    ['espresso','Espresso','Short and dark',260,'none','#5b2a1f'],
    ['flat','Flat white','Double shot, thin foam',360,'milk','#c79a72'],
    ['latte','Latte','Long and milky',380,'milk','#e3c9a8'],
    ['capp','Cappuccino','A deep cap of foam',380,'milk','#fbf3e4'],
    ['mocha','Mocha','Espresso with dark chocolate',420,'milk, soya','#7b3f35']]],
  ['Something sweet', [
    ['tablet','Tablet','Scottish fudge that snaps',250,'milk','#cf9a52'],
    ['cranachan','Cranachan','Cream, raspberries, toasted oats, whisky',650,'milk, oats','#c8325f'],
    ['short','Shortbread','Two fingers, all butter',300,'gluten, milk','#e2bd77']]]
];
/* parts by height of the cup, out of 100: foam, milk, chocolate, espresso */
window.CUPS = {
  espresso:[[5,0,0,25],'One shot with its own golden crema on top. Nothing to hide behind.'],
  flat:[[7,48,0,30],'Two shots under silky milk, with just enough foam to draw on.'],
  latte:[[12,60,0,22],'Mostly steamed milk. The one to hold while the rain passes.'],
  capp:[[34,32,0,24],'Milk and foam in near equal parts, so it stays hot longer.'],
  mocha:[[12,38,16,24],'Dark chocolate melted into the shot before the milk goes in.']
};
/* id, title, short title for the spine, author, year, words, dish id that goes with it, cover, lettering, height %, width */
window.BOOKS = [
  ['kidnapped','Kidnapped','Kidnapped','Robert Louis Stevenson',1886,'A boy is cheated of his house, shipped off to sea, and chased home across the Highlands.','smokie','#7a2f2b','#f6e2a4',92,1.2],
  ['burns','Poems, Chiefly in the Scottish Dialect','Burns: Poems','Robert Burns',1786,'The Kilmarnock edition: a mouse, a louse, a haggis-loving farmer and plenty of love.','haggis','#1c5054','#f6e2a4',78,1],
  ['sinner','The Private Memoirs and Confessions of a Justified Sinner','A Justified Sinner','James Hogg',1824,'A man is sure he is saved, and a stranger agrees with everything he does.','espresso','#efe6d6','#24131f',93,1],
  ['hound','The Hound of the Baskervilles','The Hound','Arthur Conan Doyle',1902,'Footprints on the moor. Written by an Edinburgh doctor who knew how to raise a hair.','mocha','#4c6b3c','#f1e8d9',96,1.3],
  ['steps','The Thirty-Nine Steps','The 39 Steps','John Buchan',1915,'One man, one notebook, and a very long run through Galloway.','flat','#d9782d','#24131f',76,1],
  ['waverley','Waverley','Waverley','Walter Scott',1814,'The novel that gave a railway station its name. Slow, grand and full of weather.','cranachan','#7d4a75','#f6e2a4',88,1.4],
  ['jekyll','Strange Case of Dr Jekyll and Mr Hyde','Jekyll & Hyde','Robert Louis Stevenson',1886,'Set in London, but the closes are pure Edinburgh. Short enough for one supper.','espresso','#5a1f3a','#e8f0ee',80,1],
  ['peter','Peter and Wendy','Peter and Wendy','J. M. Barrie',1911,'Kirriemuir’s most famous son on never growing up. Stranger than you remember.','tablet','#8fb3b5','#24131f',87,1],
  ['frank','Frankenstein','Frankenstein','Mary Shelley',1818,'She traced its beginnings to teenage days spent near Dundee. Best on a wet night.','mocha','#2f3f5a','#f6e2a4',94,1.25],
  ['goblin','The Princess and the Goblin','Princess & Goblin','George MacDonald',1872,'A thread nobody else can see leads the princess home through the mountain.','short','#f2c230','#24131f',90,1],
  ['beeton','Mrs Beeton’s Book of Household Management','Mrs Beeton','Isabella Beeton',1861,'Over a thousand pages on running a Victorian house, with a great deal about soup.','peas','#8c3b32','#f1e8d9',98,1.6],
  ['johnson','A Journey to the Western Islands of Scotland','Western Islands','Samuel Johnson',1775,'A London grumbler tours the Hebrides on a pony and is, slowly, won over.','latte','#c9b08c','#24131f',86,1]
];
window.findBook = function (id) { var b = BOOKS.find(function (x) { return x[0] === id; }); return b && { id:b[0], title:b[1], spine:b[2], by:b[3], year:b[4], text:b[5], dish:b[6], color:b[7], ink:b[8], h:b[9], w:b[10] }; };
window.findDish = function (id) { for (var g of MENU) for (var d of g[1]) if (d[0] === id) return { id:d[0], name:d[1], text:d[2], price:d[3], al:d[4], color:d[5] }; };
window.pounds = function (p) { return '£' + (p / 100).toFixed(2); };
