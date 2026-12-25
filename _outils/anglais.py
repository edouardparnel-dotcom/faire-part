"""Version anglaise de l'accueil Mariage (en/index.html), à partir des mêmes données que sites.py (prix, collections).
Lancé par construire.py après les sites français."""
from html import escape as e
from pathlib import Path
import sites

V = Path(__file__).resolve().parent.parent

COLLECTIONS_EN = {
    'grand-hotel': ('Grand Hôtel', 'Signature · Parisian palace', 'Cotton envelope with a wax seal, crystal chandelier and white roses'),
    'heritage': ('Héritage', 'Signature · West Africa', 'Woven kente clutch with a gold clasp, wax print and tropical flowers'),
    'lakay': ('Lakou', 'Lakou · gingerbread houses', 'Gingerbread doors, bougainvillea and the family courtyard'),
    'madras': ('Madras', 'Madras · tèt maré headwrap', 'Madras cloth envelope with a gold brooch, Creole lace'),
    'kente': ('Kente', 'Kente · adinkra symbols', 'Black velvet, gold seal and hand-woven kente'),
    'owambe': ('Owambe', 'Aso-ebi · gele', 'Emerald velvet doors, coral beads and gele'),
    'toghu': ('Toghu', 'Toghu · Grassfields', 'Black velvet embroidered in red, yellow and blue, cowrie clasp'),
    'teranga': ('Teranga', 'Grand boubou · bazin', 'Indigo bazin envelope with gold embroidery, facing the ocean'),
    'sape': ('Sape', 'La Sape · elegance', 'Pastel wardrobe doors, silk bow ties and dandy elegance'),
    'kita': ('Kita', 'Kita cloth · Baoulé weaving', 'Orange and gold kita cloth with a brass Akan gold-weight'),
    'bogolan': ('Bogolan', 'Bogolanfini · mud cloth', 'Carved Dogon-style doors, mud cloth and earth tones'),
    'tibeb': ('Tibeb', 'Habesha kemis · tibeb', 'Hand-woven white cotton, tibeb border and silver filigree'),
    'classique': ('Classique', 'Timeless · château', 'Ivory envelope, double gold border and wax seal'),
    'versailles': ('Versailles', 'Timeless · royal', 'Powder-blue envelope with a baroque border and sun seal'),
    'gatsby': ('Gatsby', 'Timeless · Roaring Twenties', 'Black and gold art deco doors, feathers, pearls and jazz'),
    'opera': ('Opéra', 'Timeless · grand evening', 'Red velvet curtain rising, crystal chandeliers and a masked ball'),
    'emeraude': ('Émeraude', 'Timeless · jewel evening', 'Emerald velvet jewel case opening, white orchids and gold under a glasshouse'),
    'bordeaux': ('Bordeaux', 'Timeless · vineyard', 'Wine-coloured envelope with a vine wax seal, château and autumn vines'),
    'chapelle': ('Chapelle', 'Timeless · seaside chapel', 'Chapel doors opening, an arch of white and blue flowers above the waves'),
    'faubourg': ('Faubourg', 'Timeless · Paris', 'Black lacquered carriage door, zinc rooftops at sunset seen from a wrought-iron balcony'),
    'ivoire': ('Ivoire', 'Timeless · embroidery', 'Pearl-embroidered gatefold that opens, raised branches in the corners, embossed paper'),
    'porcelaine': ('Porcelaine', 'Timeless · faience', 'Cobalt-painted porcelain cabinet that opens, scalloped cartouche around the names'),
    'marine': ('Marine', 'Timeless · watercolour', 'Cotton-paper envelope with painted waves, seashell wax seal, lighthouse and sailboats in watercolour'),
    'fond-marin': ('Under the Sea', 'Timeless · in 3D', 'A 3D dive: find an anchor, a starfish and a pearl, open a seashell engraved with your names, then discover the invitation on real objects: a slate, a porthole, a brass bell, a message in a bottle'),
    'soie': ('Soie', 'Timeless · ink drawing', 'Ink-painted silk folding screen that unfolds, wisteria drawn along the edge of the card'),
    'monogramme': ('Monogramme', 'Timeless · paper cut', 'Laser-cut paper gate, three-layer paper diorama with silhouettes and a gold monogram'),
    'karabela': ('Karabela', 'Karabela · quadrille dress', 'Chambray envelope edged with eyelet lace, hibiscus seal; broderie anglaise and tropical flowers around the card'),
    'qunkwa': ('Qun kwa', 'Qun kwa · tea ceremony', 'Red silk envelope embroidered with a phoenix, Chinese knot; gold dragon and phoenix facing each other'),
    'orangerie': ('Orangerie', 'Timeless · winter garden', 'Sage green envelope with an orange blossom sprig, a wrought iron glasshouse drawing itself around a lemon tree'),
    'kanaval': ('Kanaval', 'Kanaval · Jacmel', 'Midnight blue silk clutch embroidered with sequins, papier-mâché butterflies taking flight, hibiscus'),
    'karakou': ('Karakou', 'Karakou · khit errouh', 'Ivory envelope embroidered with gold thread, garnet wax seal; embroidered velvet, white arches and bougainvillea'),
    'takchita': ('Takchita', 'Takchita · sfifa and mdamma', 'Ivory silk envelope with gold passementerie, emerald wax seal; riad courtyard, pierced lanterns and blush pink'),
    'celeste': ('Céleste', 'Universe · under the stars', 'Midnight blue velvet envelope with a gold star map, gold star seal; observatory and milky way'),
    'kanchipuram': ('Kanchipuram', 'Kanchipuram · silk saree and zari', 'Magenta silk envelope edged with gold zari, tied with a string of jasmine; jasmine and marigold garlands, kolam'),
    'bindalli': ('Bindallı', 'Bindallı · henna night', 'Burgundy velvet envelope embroidered with gold and pearls, red ribbon with gold tassels; red veil, henna and candles'),
    'huipil': ('Huipil', 'Huipil · lazo and arras', 'White cotton envelope embroidered with flowers, tied with a pearl lazo; hacienda courtyard and bougainvillea'),
    'keswa': ('Keswa', 'Keswa · fouta and blouza', 'Ivory satin envelope embroidered with gold thread, teal wax seal; white terrace facing the sea'),
    'segou-3d': ('Ségou Estate in 3D', 'Banks of the Niger · in 3D', 'A red-earth estate in 3D on the banks of the Niger, at sunset: a small red bird leads to kola nuts, a kora and the welcome water, the great carved door opens on your names, and the invitation is read on real objects: a leather folder, a painted pirogue, a weaver\'s cloth, a balafon, water jars, a messenger\'s satchel'),
    'paris-3d': ('Paris Rooftops in 3D', 'Paris · in 3D', 'A terrace above the zinc rooftops of Paris in 3D, at dusk: a paper plane leads to a ticket, two coffees and a padlock, a marquee sign lights up on your names together with the whole city, and the invitation is read on real objects: a newspaper, a street plate, a watercolour, a bellows camera, a split-flap clock, a bouquet of roses'),
    'shiromuku-3d': ('Haru’s Garden in 3D', 'Kyoto, Japan · in 3D', 'A Kyoto garden in 3D on an April morning: a paper crane leads to a knotted letter, three sake cups and a bamboo fountain, paper screens slide open on your names, and the invitation is read on real objects: a folding screen, a noren curtain, rolls of cloth, folded paper, sake barrels, a paper lantern'),
    'chapelle-3d': ('The Sea Chapel in 3D', 'Bonifacio, Corsica · in 3D', 'A white chapel on the cliffs of Bonifacio in 3D: a swallow leads to a pair of espadrilles, a basket of petals and a sundial, the bell rings, blue doors open on your names, and the invitation is read on real objects: whitewashed planks, a tiled wall, a linen garment bag, a veiled mirror, stacked stones, a canvas deckchair'),
    'opera-3d': ('The Theatre of Lights in 3D', 'Italian-style theatre · in 3D', 'A red and gold theatre in 3D, one December evening in Lyon: a golden feather leads to a velvet mask, a violin and the stage baton, three knocks, the red curtain opens on your names, and the invitation is read on real objects: a puppet theatre, a poster column, a dressing-room mirror, a music box, numbered seats, a box office'),
    'karakou-3d': ('The Arcade Villa in 3D', 'Tipaza, Algeria · in 3D', 'A white arcaded courtyard above the sea in Tipaza, in 3D: a goldfinch leads to homemade almond pastries, rose water and the bride’s jewel, carved wooden screens fold open on your names, and the invitation is read on real objects: an embroidery frame, a wall fountain, silk spools, a covered dish, cushions, a mosaic table'),
    'aodai-3d': ('The Lotus House in 3D', 'Hội An, Vietnam · in 3D', 'A lane in Hội An at the hour when the lanterns light up, in 3D: a dragonfly leads to the bicycle from day one, lotus tea and a gong, lacquered doors open on your names, and the invitation is read on real objects: an apothecary cabinet, a cyclo, paper parasols, a lacquer chest, an abacus, a carrying pole'),
    'teranga-3d': ('The Almadies Villa in 3D', 'Dakar, Senegal · in 3D', 'A garden in Les Almadies, Dakar, in 3D: a cordon-bleu bird leads to the guests’ painted minibus, the scent of the house and glasses of bissap, indigo doors open on your names, and the invitation is read facing the Atlantic on real objects: a surfboard, a lighthouse, a grand boubou, a painted tin case, a woure board game, a sewing machine'),
    'grand-hotel-3d': ('The Grand Hotel in 3D', 'A Paris palace hotel · in 3D', 'The lobby of a Paris palace hotel in 3D: a satin ribbon leads to the bellhop’s cap, the perfume bottle and the call button, the lift gate opens on your names, and the invitation is read in the grand gallery on real objects: a luggage cart, a key board, a tuxedo, a wedding cake, macarons, a bedroom door'),
    'qunkwa-3d': ('The Jade Garden in 3D', 'A Chinese garden in Paris · in 3D', 'A scholar’s garden in Paris on an October afternoon, in 3D: a ginkgo leaf leads to tea for the parents, sweet rice pearls and firecrackers, the moon gate opens on your names, and the invitation is read on the bridge over the pond, on real objects: a junk, a model of the pavilion, a silk fan, a great lantern, bamboo steamers, a tea caddy'),
    'heritage-3d': ('The Acacia Estate in 3D', 'Ghana and France, an estate near Lyon · in 3D', 'The driveway of an estate near Lyon in 3D, under umbrella acacias: an emerald butterfly leads to the weaver’s shuttle, the family basket and the door knocker, the gate opens on your names, and the invitation is read in front of the house on real objects: a loom, a wheelbarrow of flowers, a bead necklace, a golden pineapple, a plant stand, a peacock chair'),
    'marine-3d': ('The Harbour House in 3D', 'Île de Ré, France · in 3D', 'A quay on the Île de Ré on a July morning, in 3D: a seagull leads to the spyglass, the sailor’s knot and the foghorn, the great sail rises on your names, and the invitation is read on the pontoon among the sailboats, on real objects: a rowboat, a compass, a sailor’s bag, a picnic basket, a tide gauge, a tin of sardines'),
    'hanbok-3d': ('The Plum Tree Tea House in 3D', 'Jeonju, Korea · in 3D', 'A tea house courtyard in Jeonju in 3D, on an April afternoon: a magpie leads to a pair of wooden ducks, a shower of dates and chestnuts and a pinwheel, the paper doors lift on your names, and the invitation is read on real objects: a celadon shelf, a well, a tasselled pendant, a knotted parcel, a wind chime, a potted plum tree'),
    'huipil-3d': ('The Bougainvillea Hacienda in 3D', 'Oaxaca, Mexico · in 3D', 'The patio of a Oaxaca hacienda in 3D on an April evening: a flower carried by the wind leads to the thirteen coins, the guitar and the piñata, a curtain of bougainvillea parts on your names, and the invitation is read on real objects: a cutting board, a bell gable, a sun mirror, a tin heart, a chocolate bar, a fresh drinks stand'),
    'kente-3d': ('Golden Palm Gardens in 3D', 'Accra, Ghana · in 3D', 'A garden in Accra at sunset, in 3D: a turaco leads to the gold-weighing scales, the cocoa pod and the shekere, golden palms part on your names, and the invitation is read on real objects: a jukebox, a flower ring, a fabric swatch fan, balloons, hourglasses, a piano'),
    'ndop-3d': ('The Highlands Estate in 3D', 'Dschang, Cameroon · in 3D', 'The highlands of Dschang in 3D: a kapok seed leads to the peace plant, the three veils and the bamboo flute, the bamboo of the great house rises on your names, and the invitation is read on real objects: a tea picker’s basket, a bench, a feather crown, a small thatched house, carved stools, a tree slice'),
    'versailles-3d': ('The Montclair Grove in 3D', 'French formal garden · in 3D', 'A French formal garden in 3D: a blue tit leads to the ball slipper, the harp and the fountain keeper’s valve, the curtain of water parts on your names, and the invitation is read on real objects: a sedan chair, a trellis alcove, a ribbon board, a topiary, a three-tier fountain, a hot-air balloon'),
    'bindalli-3d': ('The Plane Tree Yalı in 3D', 'Istanbul, Bosphorus · in 3D', 'A Bosphorus quay in 3D: a scarf carried off by the wind leads to the little ferry, the henna tray and the tulip, the red veil lifts on your names, and the invitation is read on real objects: a tiled stove, a simit cart, a carpet, a mosaic lamp, a stone tower, a tavla board'),
    'celeste-3d': ('The Mont-Clair Observatory in 3D', 'Provence by night · in 3D', 'An observatory in Haute-Provence at night, in 3D: a golden star leads to the jar, the star chart and the armillary sphere, the great iris opens on your names, and the invitation is read on real objects: a map cabinet, a celestial globe, a rail of shawls, an eclipse, a telescope, a night tent'),
    'champetre-3d': ('The Mill Estate in 3D', 'Burgundy, countryside · in 3D', 'A Burgundy mill in 3D: a dandelion clock leads across the meadow to the seed, the basket of cherries and the little bell, the barn door slides open on your names, and the invitation is read on real objects: a flowered window, a flour sack, a herbarium, a straw beehive, jam jars, an orchard ladder'),
    'bordeaux-3d': ('Belle-Rive Château in 3D', 'Saint-Émilion, harvest time · in 3D', 'A Saint-Émilion château in 3D at harvest time: a vine leaf leads to the bunch of grapes, the decanter and the bottle of the year, the cellar door opens on your names, and the invitation is read on real objects: a barrel head, a wine press, bottles, a wooden wine case, a cellar rack, a tasting table'),
    'imbali-3d': ('The Hills Estate in 3D', 'Durban, South Africa · in 3D', 'A protea garden in Durban, in 3D: a ribbon of beads leads to the bead box, the basket of gifts and the drum, the woven mat rises on your names, and the invitation is read on real objects: a gallery case, a great beaded collar, a bead loom, a giant protea, woven baskets, a hammock'),
    'keswa-3d': ('Villa Dar El Bahr in 3D', 'La Marsa, Tunisia · in 3D', 'A white terrace above the sea in La Marsa, in 3D: a hibiscus flower leads to the telephone, the little plane and the door knocker, the studded blue door opens on your names, and the invitation is read on real objects: a fishing net, an antique mosaic, a spice stall, a blue bay window, tiled steps, a straw parasol'),
    'kanchipuram-3d': ('The Jasmine Hall in 3D', 'Chennai, South India · in 3D', 'A pillared house in Chennai, in 3D: a marigold leads to the kolam, the garlands and the nadaswaram, the banana leaves part on your names, and the invitation is read on real objects: a palm-leaf manuscript, a flowered rickshaw, a sari cabinet, a brass urli, a tiffin box, a table with its banana leaf'),
    'tibeb-3d': ('The Entoto Gardens in 3D', 'Addis Ababa, Ethiopia · in 3D', 'A eucalyptus path above Addis Ababa, in 3D: a yellow flower leads to the roasting coffee, the jebena and its three cups, then the wind, the wooden slats turn on your names, and the invitation is read on real objects: a stretched parchment, a krar, cotton shawls, wooden hills, coffee sacks, a carved chair'),
    'owambe-3d': ('Royal Coral Hall in 3D', 'Lagos, Nigeria · in 3D', 'A party night in Lagos, in 3D: a sparkler leads to the gele, the pot of jollof and the mirror ball, the sequin wall rises on your names, and the invitation is read on real objects: a DJ booth, a carved calabash, a headwear stand, a photo booth, a champagne tower, the wedding car'),
    'nocturne-3d': ('Saint-Éloi Chapel in 3D', 'Rouen, France · in 3D', 'A candlelit chapel in Rouen, in 3D: a golden note leads to the metronome, the novel that unfolds and the mirror, the great stained-glass window opens on your names, and the invitation is read on real objects: a triptych, a stone rose window, a carved stall, a small organ, a candle stand, a fireplace'),
    'kanaval-3d': ('The Balcony Terrace in 3D', 'Jacmel, Haiti · in 3D', 'A balcony terrace above the bay of Jacmel, in 3D: a small paper sun leads to the wing being mended, the colours and the accordion, the great butterfly takes flight and reveals your names, and the invitation is read on real objects: a parade banner, a tap-tap, masks, a paper rosette, paint cans, a flowered balcony'),
    'liputa-3d': ('The River Terrace in 3D', 'Kinshasa · in 3D', "A wooden walkway winding over the river in Kinshasa, in 3D: a small record leads to the turntable, the dance steps and the microphone, a giant vinyl rolls away and reveals your names, and the invitation is read around a circular terrace on real objects: a record sleeve, a ship's wheel, buttons, a loudspeaker, cassettes, an airmail letter"),
    'soie-3d': ('The Silk Workshop in 3D', 'Lyon, France · in 3D', 'A silk weavers’ workshop in Lyon, in 3D: a spool of silk leads to the skein winder, the wisteria drawing and the punched cards, the great loom weaves a cloth that parts on your names, and the invitation is read on real objects: a printing frame, a pincushion, a silk square, a cocoon, workshop lamps, a portfolio'),
    'madras-3d': ('The Trade Winds House in 3D', 'Martinique · in 3D', 'A crescent of white sand across the lagoon in Martinique, in 3D: a flame tree blossom leads to the sailing yole, the rocking chairs and the bèlè drum, the louvred doors fold back on your names, and the invitation is read around a circular terrace on real objects: a woven tray, a fish trap, straw hats, a windmill, net floats, a letter from its bottle'),
    'kita-3d': ('The Riviera Gardens in 3D', 'Ivory Coast · in 3D', 'A garden by the lagoon in Abidjan, in 3D: a small golden sun leads around a fountain pool to the open-air bistro, the dowry box and the raffia fan, a curtain of wooden beads parts on your names, and the invitation is read around a circular terrace on real objects: a slate board, a jetty sign, a trunk of fabrics, a brass box, gold weights, a street kiosk'),
    'orangerie-3d': ('The Orangery in 3D', 'Winter garden · in 3D', 'A French garden and its orangery, in 3D: an orange blossom leads through the flower beds to the café table, the lemonade with two straws and the pip that became a lemon tree, the glazed doors fold open on your names, and the invitation is read along an espaliered wall on real objects: an orchard ladder, a lemon tree planter, a bottle of orange blossom water, a giant lemon, terracotta pots, a seed packet'),
    'toghu-3d': ('The Hills Hall in 3D', 'Cameroon · in 3D', 'A tropical garden on a hill in Douala at sunset, in 3D: a frangipani flower leads along a stairway of water to the umbrella for two, the shared kola nut and the two wedding rings, a black and gold door opens like an envelope on your names, and the invitation is read while climbing around a giant kapok tree on real objects: Wouri paddles, a radio set, an evening clutch, a giant cowrie, festive cooking pots, post office boxes'),
    'bazin-3d': ('The Park Pavilion in 3D', 'Mali and Paris · in 3D', 'A park in Montreuil in spring, in 3D: a kingfisher leads down the river, between willows and water lilies, to the shared earphones, the globe and the green light, two turquoise and gold water gates open on your names, and the invitation is read from one bank to the other on real objects: folding ruler, pedal boat, shopping bag, large album, suitcases, paper boat'),
    'faubourg-3d': ('The Valmont Town House in 3D', 'Private mansion, Paris · in 3D', 'A private mansion in the 7th arrondissement of Paris in 3D: a black bow tie leads up the grand staircase to the key under the geranium, the chessboard and the right book, the bookcase swings open on your names, and the invitation is read around the drawing room, windows over the zinc rooftops, on real objects: small frames, writing cabinet, box of bow ties, bridal glass dome, barometer, calling card on its silver tray'),
    'karabela-3d': ('The House of Galleries in 3D', 'Jacmel, gallery house · in 3D', 'A gallery house in the hills of Jacmel in 3D: a Hispaniolan trogon leads across a rope bridge, above a turquoise pool and its waterfall, to the spilled glass, the bouquet and the conch, a giant hibiscus opens on your names, and the invitation is read along the fretwork galleries on real objects: a fresko cart, a hammock, a straw tote, a paper lantern house, hanging flower baskets, a school desk'),
    'adinkra-3d': ('The Flame Tree Garden in 3D', 'Accra, garden above the ocean · in 3D', 'A garden in Accra above the ocean in 3D: a weaver bird leads around a lily pond and its flame tree to the Kumasi stamp, the watch and the last block, a breeze-block wall turns and opens on your names, and the invitation is read on six terraces stepping down towards the sea, along a water channel, on real objects: a louvre window, a drawing table, sunglasses, a wooden television, a three-shade floor lamp, a small printing press'),
    'ivoire-3d': ('The Cliff Gardens in 3D', 'Amboise, white cliff by the Loire · in 3D', "A white estate by the Loire in 3D: a sprig of lily of the valley leads past tulips and cherry trees to the grandmother's dress, the pearls to count and the winch, a pearl-embroidered drawbridge comes down on your names, and the invitation is read while climbing a white stone cliff, from one flowered balcony to the next, along the waterfalls, up to the castle, on real objects: a tall chest of drawers, a wrought-iron sign, a flower stand, a seashell, hat boxes, an embroiderer's workbox"),
    'monogramme-3d': ('The Beaulieu Maze in 3D', 'Saumur, castle maze by the Loire · in 3D', "A castle garden by the Loire in 3D: a little golden ampersand leads between two mirror pools to the old notebook, the initials in gold leaf and the notebook that opens at last, three sheets of cut paper turn like the pages of a book on your names, and the invitation is read in a hornbeam maze, flying over the hedges from one green room to the next, on real objects: a bookbinder's sewing frame, a viewpoint table, an inkwell with six quills, a paper theatre, a roller calendar, a book in its slipcase"),
    'classique-3d': ('The Valmont Balloons in 3D', 'Loire Valley, hot-air balloon flight · in 3D', 'A June morning above the Loire in 3D: a little paper plane leads through a poppy meadow to the windsock, the copper burner and the mooring rope, a great ivory and gold balloon fills and takes off to reveal your names, and the invitation is read up in the sky, from basket to basket, above the river and the castle, on real objects: a rope ladder, a weather vane, a wicker trunk with six little balloons, a parachute, ballast bags, a kite'),
    'porcelaine-3d': ('The Porcelain Works in 3D', 'Porcelain works, Sceaux · in 3D', "An old porcelain works in Sceaux, near Paris, in 3D: a cobalt paintbrush leads through the potters' hall, a cup takes shape on the wheel, the blue is laid, the dial climbs to 1,300 degrees, the doors of the great brick kiln open on your names, you walk through it, and the invitation is read in a blue-tiled drawing room, around a pool where cups float, on real objects: oval dishes, a faceted jar, a cup rack, a plate mended with gold, teapots, a roll of brushes"),
    'sape-3d': ('The River Salon in 3D', 'Modernist hall, Kinshasa · in 3D', 'A modernist reception hall by the Congo river in 3D: rose-tinted glasses lead along a zigzag runway between pastel velvet chairs, a hat tips itself, a silk handkerchief turns into a flower, a ribbon comes undone, a great satin bow opens on your names, and the invitation is read around a circular stage under a skylight, on real objects: a mobile, a matchbox, a cane stand, a pocket watch, a coloured totem, a box of chocolates'),
    'emeraude-3d': ('The Willow Gallery in 3D', 'Art gallery, Chantilly · in 3D', "An art gallery on opening night in 3D: a cut emerald leads between the picture walls, a stone becomes colour under the pestle, a landscape paints itself, the velvet rope comes unhooked, the great green painting melts like water on your names, you step inside it, and the invitation is read climbing a waterfall lined with willows and orchids, on real objects: a postcard stand, an art crate, a painter's palette, a geode, tubes of paint, an entrance ticket"),
    'cyclades-3d': ('The Cyclades Balcony in 3D', 'Cyclades village, Santorini · in 3D', 'A white and blue Cyclades village in 3D: an olive branch leads down a stepped lane lined with bougainvillea, the doorstep is whitewashed, two wedding crowns are joined by a ribbon, the chapel bell rings, the blue dome opens in segments on your names, and the invitation is read from the sea along a curved jetty, with the village, its domes and windmills as a backdrop, on real objects: a mast and its flags, a market scale, a great amphora, a pomegranate, flowering oil tins, an anchor'),
    'come-3d': ('The Camellia Villa in 3D', 'Lakeside villa, Lake Como · in 3D', 'An ochre villa on Lake Como in 3D, at golden hour: guests arrive by water, standing in a mahogany motorboat, led by a camellia flower; a coin drops into the basin for a wish, two spoons share an ice cream, the ribbon is cut, the wisteria curtain lifts on your names, and the invitation is read along the terrace, with the lake and mountains behind, on real objects: mahogany water skis, a sea-green scooter, a valet stand with a silk square, a café window with a striped awning, three coffee pots, a mandolin in its case'),
    'bali-3d': ('The Rice Terrace in 3D', 'Rice terraces of Bali, at sunrise · in 3D', 'The rice terraces of Bali in 3D, at sunrise: an orchid leads across a suspension bridge above the valley; the oil lamp goes out, floating flowers open, the sun rises, and the mist clears on your names, under a bamboo pavilion with a high thatched roof; the invitation is read from terrace to terrace, beside the flooded paddies, on real objects: a bamboo xylophone, a large woven nest, a rattan bag, nine wooden cubes, a small stepped rice field, a travel tag'),
    'kreyol-3d': ('The House on the Bay in 3D', 'Sainte-Luce, Martinique · in 3D', 'A large wooden Creole house in Sainte-Luce in 3D, one morning by the sea: a hummingbird leads to the coffee pot, the radio and a crank, the shutters fold back to reveal your names and the bay, and the invitation is read on real objects: a louvred shutter, a crate of fruit, a linen sheet on the line, dominoes, a chest of drawers, a wooden letterbox'),
    'lehenga-3d': ('Lake Palace in 3D', 'Udaipur, India · in 3D', 'The terrace of a marble palace in Udaipur in 3D, by the lake at sunset: a parakeet leads to a basket of marigolds, the bride’s bangles and a silk cord, a marigold curtain parts to reveal your names, and the invitation is read on real objects: a paper scroll, a palace swing, a box of mojari shoes, a kite, a brass tiffin box, a bird perch'),
    'gatsby-3d': ('Gatsby in 3D', 'Roaring Twenties · in 3D', 'The grand Art Deco ballroom of a Paris palace in 3D, one night in 1925: a white feather leads to a telephone, a champagne tower and a trumpet, a great gold and feather fan folds back to reveal your names, and the invitation is read on real objects: sheet music, an engraved glass lamp, a hat box, a film projector, a bass drum, a pneumatic letter'),
    'verriere-3d': ('Glasshouse in 3D', 'Night garden · in 3D', 'A grand old glasshouse in 3D, at night, lit by candles: a moth leads to a candle, a watering can and an orchid, large leaves part to reveal your names, and the invitation is read on real objects: old books, a champagne bottle, a jewellery case, a water lily, a phonograph, a typewriter'),
    'chalet-3d': ('Chalet in 3D', 'Winter · in 3D', 'A mountain chalet in 3D under the snow at dusk: a robin leads to a lantern, a pine cone and a bell, snow slides off a wooden sign to reveal your names, and the invitation is read on real objects: a sledge, a steaming mug, a woollen jumper, a nest box, a snow globe, a frosted window'),
    'plage-3d': ('Beach in 3D', 'Seaside · in 3D', 'A Caribbean beach in 3D at sunset: a white bird leads to a message in a bottle, a coconut and a conch shell, the sail of a small wooden boat unrolls to reveal your names, and the invitation is read on real objects: painted wooden arrows, a postcard, a coconut, a lifebuoy, words traced in the sand'),
    'provence-3d': ('Provence in 3D', 'Countryside · in 3D', 'A Provençal farmhouse in 3D at sunset: a path between two lavender fields, a bee leads to a straw hat, a jug and a bouquet, the linen curtain of the flowered arch opens to reveal your names, and the invitation is read among the olive trees'),
    'riad-3d': ('Riad in 3D', 'Riad · in 3D', 'A riad in Fez in 3D: the cedar door opens, a swallow leads to a lantern, an orange and a flask of orange blossom water, the petals of the pool drift apart to reveal your names in gold mosaic, and the invitation is read among the orange trees'),
    'lakou-3d': ('Lakou in 3D', 'Lakou · in 3D', 'A Creole estate in 3D at sunset: the gate opens, cross the bridge over the river, a hummingbird leads to a drum, a hibiscus and a lamp, then the door of grandmother\'s cottage opens on your names, and the invitation is read in the garden'),
    'citadelle-3d': ('Citadelle in 3D', 'Worlds · in 3D', 'A fortress in 3D by moonlight: the drawbridge lowers, find a torch, a goblet and a wax seal in the torch-lit courtyard, a velvet banner unrolls on your embroidered names, then the invitation on a scroll, a stained-glass window and a great book'),
    'citadelle': ('Citadelle', 'Worlds · medieval fantasy', 'Parchment envelope with a burgundy border, heraldic dragon wax seal; a castle in the mist, banners and wrought iron chandeliers'),
    'nocturne': ('Nocturne', 'Worlds · romantic gothic', 'Plum velvet envelope with gold lace, black wax seal with a rose; a candlelit gothic chapel under the moon'),
    'adinkra': ('Adinkra', 'Adinkra · Akan symbols', 'Ivory envelope with a heart seal, Akoma and Nkonsonkonson symbols printed as if stamped by hand, flame trees'),
    'bazin': ('Bazin', 'Bazin riche · grand boubou', 'Teal bazin envelope with a gold filigree seal, a draped bazin swag crossed by a moving glint of light, desert roses'),
    'kreyol': ('Kreyòl', 'Kreyòl · “Krik? Krak!”', 'A storybook that opens, a paper Creole house that pops up, anthuriums and a hummingbird'),
    'ndop': ('Ndop', 'Ndop · royal indigo', 'Carved palace doors, swaying indigo banners with white patterns, white flowers'),
    'liputa': ('Liputa', 'Liputa · wax and rumba', 'Wax print envelope with a fabric knot, floating wax swatches around the card, torch ginger flowers'),
    'imbali': ('Imbali', 'Zulu beadwork · umabo', 'Violet envelope with a beaded seal, names inside a slowly turning beaded collar, king proteas'),
    'lehenga': ('Lehenga', 'Lehenga · varmala and mandap', 'Rani pink haveli doors, a marigold toran and swaying jasmine strands'),
    'shiromuku': ('Shiromuku', 'Shiromuku · Shinto ceremony', 'Washi envelope with a mizuhiki knot, a round window onto a cherry blossom garden, a painted branch'),
    'aodai': ('Áo dài', 'Áo dài · lotus', 'Gold-leaf lacquer doors, a lotus pond painted on silk, a dragonfly and a rippling reflection'),
    'hanbok': ('Hanbok', 'Hanbok · pyebaek', 'Hanok doors with hanji paper, plum and rose of Sharon branch across the card, celadon'),
    'chateau': ('Château', 'Timeless · in 3D', 'A château park in 3D at sunset: the gates open, find a rose, a ring and a golden key in the gardens, the casket in the fountain opens on your names, then the invitation unfolds on real objects: a dance card, a pop-up book, a fan, a mantel clock'),
    'lanternes-celestes': ('Sky Lanterns', 'Timeless · in 3D', 'A lake at night in 3D: a wish sails off on a paper boat, a lotus opens, a lantern flies away, then a great lantern rises with your names and the invitation unfolds on real objects: a menu on its plate, a map of the lake, a trunk, a pocket watch'),
    'lanternes': ('Lanternes', 'Timeless · lakeside night', 'Midnight-blue envelope with gold stars, a lake at blue hour and lanterns rising into the sky'),
    'boheme': ('Bohème', 'Timeless · Provence', 'Pampas curtain, natural linen and late-summer light'),
    'champetre': ('Champêtre', 'Timeless · countryside', 'Linen envelope tied with lavender, by the old mill'),
}
FORMULES_EN = {
    'Essentiel': ['Your complete space: wedding website, RSVPs, guest list, seating plan, budget, planning', 'One invitation from the collections, in your colours', 'Two languages'],
    'Signature': ['Everything in Essentiel', 'Animated save-the-date and invitations per ceremony', 'QR-code entry control', 'Live photo wall, guestbook and album', 'Three languages'],
    'Prestige': ['Everything in Signature', 'Private live stream for family abroad', 'Guests from abroad and a guide to your ceremony', 'Live schedule and personalised thank-you cards',
                 'Music of your choice', 'Opening reworked around your story'],
}


def page():
    groupes = next(s for s in sites.SITES if s['cle'] == 'mariage')['groupes']
    titres = {'À la une': 'Signature collections', 'Héritages': 'Heritage', 'Intemporels': 'Timeless'}
    blocs = []
    for titre, _, slugs in groupes:
        cartes = ''.join(f'''<div class="revele"><a class="oeuvre" href="../{s}/index.html"><div class="cadre"><img src="../{s}/photo.jpg" alt="{e(COLLECTIONS_EN[s][0])}" loading="lazy"></div>
          <span class="etq">{e(COLLECTIONS_EN[s][1])}</span><h4>{e(COLLECTIONS_EN[s][0])}</h4><p>{e(COLLECTIONS_EN[s][2])}</p><span class="ouvrir">Open the invitation</span></a></div>''' for s in slugs if s in COLLECTIONS_EN)
        blocs.append(f'<div class="groupe"><div class="groupe-tete"><h3>{e(titres.get(titre, titre))}</h3></div><div class="oeuvres">{cartes}</div></div>')
    formules = ''.join(f'''<article class="formule revele"><h3>{e(n)}</h3><p class="prix">{p:,} €</p><ul>{''.join(f"<li>{e(x)}</li>" for x in FORMULES_EN.get(n, []))}</ul>
        <a class="btn" href="../creer/?evt=mariage">Choose {e(n)}</a></article>'''.replace(',', ' ') for n, p, _, _ in sites.FORMULES_MARIAGE)
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<title>Maison Vivat · Weddings</title>
<meta name="description" content="Realistic animated wedding invitations, a wedding website, RSVPs, seating plan, QR entry and live photos: every guest welcomed, from the first announcement to the last memory.">
<meta property="og:image" content="https://maisonvivat.com/grand-hotel/photo.jpg">
<link rel="alternate" hreflang="fr" href="https://maisonvivat.com/"><link rel="alternate" hreflang="en" href="https://maisonvivat.com/en/">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Bodoni+Moda:ital,opsz,wght@0,6..96,400;0,6..96,500;1,6..96,400&family=Inter:wght@300;400;500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../_commun/maison.css?v={sites.CSS_V}">
<style>:root{{--accent:#A8834A}} .formules{{display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(240px,1fr))}} .formule{{padding:26px;background:#fff;border:1px solid rgba(168,131,74,.35)}}
.formule .prix{{font-family:'Cormorant Garamond',serif;font-size:40px;margin:6px 0 10px}} .formule ul{{margin:0 0 18px 18px;line-height:1.7}} .faq dt{{font-weight:500;margin-top:16px}} .faq dd{{margin:4px 0 0}}</style>
</head>
<body>
<header class="entete"><div class="conteneur">
  <a class="marque" href="#haut"><b>Maison Vivat</b><span>Weddings</span></a>
  <nav class="nav" aria-label="Sections"><a href="#collections">Collections</a><a href="#space">Your space</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a><a class="espace" href="../app/organisateur.html">My space</a><a class="langue" href="../" lang="fr" aria-label="Version française">FR</a><a class="rdv" href="../creer/?evt=mariage">Start for free</a></nav>
</div></header>
<main id="haut">
  <div class="conteneur ouverture">
    <div class="revele">
      <span class="etq">The art of hosting · Weddings</span>
      <h1>Several ceremonies, guests from everywhere: <em>one link</em></h1>
      <p>An invitation that opens like a real envelope, with music. Each guest only receives the ceremonies they are invited to, in their own language, and replies in one tap. No ads.</p>
      <div class="actions"><a class="btn" href="../creer/?evt=mariage">Start for free</a><a class="btn clair" href="#collections">See the collections</a></div>
      <p class="rassure">Build everything for free. You only pay when you publish and send the link to your guests.</p>
    </div>
    <div class="arche revele"><img src="../grand-hotel/photo.jpg" alt="" fetchpriority="high"></div>
  </div>

  <section id="collections"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">Collections</span><h2>Forty-one collections, as many ways to host</h2>
      <p>Each one has its own opening (envelope, doors, curtain), its own layout, its own music and the couple's photo. Your guests read it in their language: English, French, Creole, Wolof, Lingala, Twi and more.</p></div>
    {''.join(blocs)}
  </div></section>

  <section id="space"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">Your space</span><h2>Designed for weddings that bring people together</h2></div>
    <div class="fonctions">
      <article class="revele"><h3>An invitation that opens</h3><p>Envelope, doors, rising curtain: the opening, music and art direction of your collection, with your names.</p></article>
      <article class="revele"><h3>Each ceremony, its guests</h3><p>Traditional, civil, church, party: each guest only receives what they are invited to, and replies for each moment.</p></article>
      <article class="revele"><h3>In everyone's language</h3><p>Fourteen languages, from French, English and Spanish to Arabic, Chinese and Swahili: the invitation and website in up to three languages.</p></article>
      <article class="revele"><h3>Guests from far away</h3><p>Arrival dates, accommodation and visa-letter requests from each guest, carpooling from home, and a private live stream for those who cannot come.</p></article>
      <article class="revele"><h3>A smooth wedding day</h3><p>QR code entry, live photo wall and video guest book, with no app to install.</p></article>
      <article class="revele"><h3>And the planning, as a bonus</h3><p>RSVPs, seating plan, budget, planning, gift list and cash fund are included at no extra cost. We never touch the money.</p></article>
    </div>
  </div></section>

  <section class="tarifs" id="pricing"><div class="conteneur">
    <div class="titre-section revele"><span class="etq">Pricing</span><h2>Three plans, one payment per wedding</h2><p>Free while you prepare. You pay once, when you publish. Access lasts until 12 months after your wedding.</p></div>
    <div class="formules">{formules}</div>
  </div></section>

  <section id="faq"><div class="conteneur mesure">
    <div class="titre-section revele"><span class="etq">FAQ</span><h2>Good to know</h2></div>
    <dl class="faq revele">
      <dt>Do I need an appointment?</dt><dd>No. Everything happens online: you compose your invitation and see the result live.</dd>
      <dt>Can my guests read it in English?</dt><dd>Yes. Each plan includes two or three languages, and more can be added.</dd>
      <dt>Does the price depend on the number of guests?</dt><dd>No. Each plan is a single payment per wedding, whatever the number of guests.</dd>
      <dt>Is my website private?</dt><dd>Personal links open directly for each guest, and you can protect the general page with an access code.</dd>
      <dt>Can I change my mind?</dt><dd>Yes, within the 14-day withdrawal period described in our <a href="../cgv/index.html">terms of sale</a>.</dd>
    </dl>
    <p class="note revele">The ordering space is currently in French; write to us from your space if you need help in English.</p>
  </div></section>
</main>
<footer class="pied"><div class="conteneur"><p>Maison Vivat · The art of hosting · <a href="planners/">Recommended wedding planners</a> · <a href="../">Version française</a></p></div></footer>
<script>
  const vu = new IntersectionObserver(es => es.forEach(x => {{ if (x.isIntersecting) {{ x.target.classList.add('vu'); vu.unobserve(x.target); }} }}), {{ threshold: .12 }});
  document.querySelectorAll('.revele').forEach(el => vu.observe(el));
</script>
</body>
</html>
'''


def construire():
    (V / 'en').mkdir(exist_ok=True)
    (V / 'en' / 'index.html').write_text(page(), encoding='utf-8')
    print('anglais ok')


if __name__ == '__main__':
    construire()
