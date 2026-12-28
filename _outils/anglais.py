"""Version anglaise de l'accueil Mariage (en/index.html), à partir des mêmes données que sites.py (prix, collections).
Lancé par construire.py après les sites français."""
from html import escape as e
from pathlib import Path
import sites
import besoins as B
import mots_lieux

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
    'express-3d': ('The Snow Express in 3D', 'Winter wedding, saloon car · in 3D', "A mahogany and velvet saloon car crossing snowy mountains in 3D: a golden snowflake leads to a pot of hot chocolate, two mittens that find each other and a guard's whistle, two glass doors slide open on your names, and the invitation is read under a glass dome on real objects: departures board, platform sign, woollen scarves, locomotive, pressure gauges, giant ticket"),
    'cinema-3d': ('The Starlight Cinema in 3D', 'Cinema wedding, theatre and film set · in 3D', "A neighbourhood cinema in 3D, raspberry velvet, a starry ceiling and the projector's beam: a golden star leads to a box of popcorn, two strips of film that become one and a clapperboard, the curtain rises on your names, and the invitation is read on the film set, in a cardboard town: light-bulb sign, screen and folding chairs, coloured spotlights, film camera, reels and script"),
    'palais-de-givre-3d': ('The Frost Palace in 3D', 'Winter wedding, ice palace · in 3D', 'A gallery of ice arches lit by a hundred candles in 3D: a little flame leads to a candelabrum, a snowdrop and a frozen heart, the great ice door melts on your names, and the invitation is read in a winter garden of frosted trees under the northern lights: ice stele, frost arch, crystal chandelier, block of ice, snowflakes and crystal alcove'),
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
# ---- Accueil et lieux en anglais : même charte et même déroulé que l'accueil français (26/12) ----
FAMILLES_EN = {
    'antilles': ('Caribbean', 'A house on the bay, a Creole estate, a terrace in Jacmel.'),
    'afrique': ('Africa', 'From the Lagos lagoon to the highlands of Cameroon.'),
    'mediterranee': ('Maghreb and Mediterranean', 'A riad, a villa facing the sea, a balcony in the Cyclades.'),
    'asie': ('Asia', 'A garden in Kyoto, a palace on the lake, rice terraces at dawn.'),
    'chateaux': ('Castles and palaces', 'Gates that open, a park, a ball.'),
    'jardins': ('Gardens and countryside', 'A mill, fields of lavender, a glasshouse at dusk.'),
    'hiver': ('Winter, warm inside', 'An ice palace and a hundred candles, a train in the snow, a chalet, a cinema.'),
    'evasion': ('Sea and stars', 'Under the waves, feet in the sand, beneath the lanterns.'),
    'soirees': ('Cities and grand evenings', 'The rooftops of Paris, a theatre, the Roaring Twenties.'),
}
ENDROITS_EN = {'riad-3d': 'Fez, Morocco', 'come-3d': 'Lake Como, Italy', 'lakou-3d': 'A Creole estate', 'provence-3d': 'A farmhouse and its lavender', 'chateau': 'A park at sunset', 'citadelle-3d': 'A fortress by moonlight',
               'fond-marin': 'Beneath the waves', 'lanternes-celestes': 'A lake at night', 'paris-3d': 'A terrace above the rooftops', 'plage-3d': 'Feet in the sand', 'chalet-3d': 'The mountains in winter'}
FORMULES_EN = B.EN   # besoins.py : une seule source
OPTIONS_EN = [('direct', 'On the day', 'Private live stream', 'Three loved ones film with their phones. Family far away watches, and writes to you.'),
              ('montage', 'Afterwards', 'The keepsake film', 'Five minutes, edited and set to music, to watch again as a family.'),
              ('ceremonies', 'Before', 'Ceremonies for each guest', 'Your cousin sees the town hall, the church and the party. Your colleague, only the party.'),
              ('langue', 'Before', 'One more language', 'Fourteen languages, including Creole, French and Arabic. Guests read and reply in their own.'),
              ('qr', 'On the day', 'QR code at the door', 'Each guest shows their code. No more paper list to go through at the entrance.'),
              ('murphoto', 'On the day', 'The photo wall', 'Your guests’ photos appear during the party, with no app.'),
              ('livredor', 'On the day', 'The video guest book', 'Voices and faces to hear again ten years from now.'),
              ('album', 'Afterwards', 'The shared album', 'Everyone’s photos in one place, in high definition.')]
FAQ_EN = [('Is there an app to install?', 'No. Your guests touch the link and the invitation opens on their phone.'),
          ('Can my guests read it in English?', 'Yes. The invitation, the website and the replies exist in fourteen languages. Each plan says how many are included, and you can add more.'),
          ('Do you print the cards?', 'No. From the Signature plan, you download fourteen card designs drawn from your venue, with your names, and print them at home or with the printer of your choice.'),
          ('Does the price depend on the number of guests?', 'No. You pay once per wedding, whatever the number of guests.'),
          ('When do I pay?', 'Only when you publish, to send the link to your guests. Preparing everything is free.'),
          ('Is it private?', 'Each guest has a personal link, and you can protect the general page with an access code.'),
          ('Is my own space in English?', 'Your guests get everything in English. The space where you prepare the wedding is in French for now: write to us in English whenever you need a hand, we reply within 24 hours.')]
eur = lambda n: f'€{n:,}'
demo_en = lambda slug, pre: f'{pre}{slug}/faire-part.html?lang=en'


def date_en(iso):
    """Dernier jour du prix de lancement (la borne est le lendemain à minuit)."""
    import datetime as dt
    d = dt.date.fromisoformat(iso[:10]) - dt.timedelta(days=1)
    return f"{d.day} {['January','February','March','April','May','June','July','August','September','October','November','December'][d.month - 1]}"


def prix_option(k):
    p = {o[0]: o[4] for o in sites.SITES[0]['options']}[k]
    return f'{eur(sites.opt_lancement(p))}, then {eur(p)}' if sites.palier() else eur(p)


def tete_en(titre, desc, url, fr, pre, extra=''):
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" href="/favicon.svg" type="image/svg+xml"><link rel="icon" href="/favicon.ico" sizes="48x48"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
<title>{e(titre)}</title>
<meta name="description" content="{e(desc)}">
<meta property="og:title" content="{e(titre)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="https://maisonvivat.com/grand-hotel/photo.jpg">
<meta name="theme-color" content="#16130F">
<link rel="canonical" href="https://maisonvivat.com/{url}">
<link rel="alternate" hreflang="fr" href="https://maisonvivat.com/{fr}"><link rel="alternate" hreflang="en" href="https://maisonvivat.com/{url}">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Italiana&family=Karla:wght@400;500;600&family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{pre}_commun/maison.css?v={sites.CSS_V}">
<link rel="stylesheet" href="{pre}_commun/charte.css?v={sites.CHARTE_V}">
{extra}<script src="{pre}_commun/partenaire.js?v=1" defer></script>
</head>
<body>'''


def pied_en(pre):
    return f'''<footer class="pied"><div class="conteneur">
  <div><b>Maison Vivat</b><p>The art of hosting, from the invitation on. Everything happens online; we reply in writing within 24 hours.</p></div>
  <div><h4>Discover</h4><ul><li><a href="{pre}en/">Weddings</a></li><li><a href="{pre}en/collections/">All the venues</a></li><li><a href="{pre}en/#pricing">Pricing</a></li><li><a href="{pre}en/planners/">Wedding planners</a></li></ul></div>
  <div><h4>For you</h4><ul><li><a href="{pre}creer/?evt=mariage">Prepare my wedding</a></li><li><a href="{pre}app/organisateur.html">My space</a></li><li><a href="mailto:contact@maisonvivat.com">contact@maisonvivat.com</a></li><li><a href="{pre}" lang="fr">Version française</a></li></ul></div>
  <p class="mention"><a href="{pre}mentions-legales/index.html">Legal notice</a> · <a href="{pre}confidentialite/index.html">Privacy</a> · <a href="{pre}cgv/index.html">Terms of sale</a> (in French) · demonstrations: fictional people and places, photos Pexels</p>
</div></footer>'''


def page():
    import accueil_mariage as A
    site, creer = sites.SITES[0], '../creer/?evt=mariage'
    demo = demo_en('citadelle-3d', '../')
    diapos = [('direct', 'Live', 'On the day, family far away follows the ceremony on their phones, and writes to you.'),
              ('film', 'The film', 'The next day, the film of your wedding arrives, ready to share with all your guests.'),
              ('faire-part', '3D invitation', 'Your guests step into the venue, find three hidden objects, and your names appear.')]
    videos = ''.join(f'<video src="../accueil/diapo-{k}.mp4" poster="../accueil/diapo-{k}.jpg" muted playsinline preload="{"auto" if n == 0 else "metadata"}" aria-label="{e(t)}"></video>' for n, (k, t, l) in enumerate(diapos))
    onglets = ''.join(f'<button type="button" role="tab" aria-selected="{str(n == 0).lower()}" data-legende="{e(l)}">{e(t)}</button>' for n, (k, t, l) in enumerate(diapos))
    cartes_f = []
    for k, (n, p, inc, _) in enumerate(site['formules']):
        if n not in FORMULES_EN:
            continue
        nom = FORMULES_EN[n]['nom']; tete_f, groupes_f = B.carte_html(FORMULES_EN[n], e, nom)
        lc = sites.lancement(n, p) if sites.palier() else None
        cartes_f.append(f"""      <div class="{'reco' if n == 'Signature' else 'sombre' if n == 'Prestige' else ''}">{'<p class="badge">Our recommendation</p>' if n == 'Signature' else ''}
        {tete_f}
        <p class="prix">{eur(lc['prix'] if lc else p)}</p>{f'<p class="lance">Launch price for the first 50 couples, until {date_en(lc["jusqu"])}. Regular price: {eur(p)}</p>' if lc else ''}
        {B.valeur_html(sum(sites.opt_lancement(o[4]) for o in site['options'] if o[0] in inc and isinstance(o[4], int)), eur, e, True) if n == 'Signature' else ''}
        {groupes_f}
        <a class="choisir" href="{creer}&amp;formule={k}">Choose {e(nom)}</a></div>""")
    options = '\n'.join(f'    <a href="{creer}"><small>{e(m)}</small><h3>{e(t)}</h3><span>{e(d)}</span><b>{prix_option(k)}</b><i>Add it →</i></a>' for k, m, t, d in OPTIONS_EN)
    lieux = [('chateau', 'vue-chateau', 'The château', 'A park at sunset'), ('citadelle-3d', 'vue-citadelle', 'The citadel', 'A fortress by moonlight'), ('fond-marin', 'vue-fond-marin', 'Under the sea', 'A shell opens beneath the waves')]
    return tete_en('Maison Vivat · 3D wedding invitations, live stream and keepsake film', 'Wedding invitations your guests walk through on their phones, in fourteen languages, with replies, seating plan, private live stream and printable cards.', 'en/', '', '../') + f"""
<style>{A.CSS + B.CSS}</style>
<div class="mv">
<header class="mv-haut lg">
  <a class="mv-marque" href="../en/"><span class="et" aria-hidden="true">✦</span><span class="nom">MAISON VIVAT</span><span class="dev">THE ART OF HOSTING</span></a>
  <nav class="mv-nav" aria-label="Sections">
    <a class="masque" href="#journey">How it works</a><a class="masque" href="#options">Options</a><a class="masque" href="collections/">Invitations</a><a class="masque" href="#pricing">Pricing</a>
    <a href="../app/organisateur.html">My space</a><a class="langue" href="../" lang="fr" aria-label="Version française">FR</a>
    <a class="cta" href="{creer}">Prepare my wedding</a>
  </nav>
</header>
<main id="haut">
<section class="mv-ouv lg">
  <div class="txt">
    <p class="etq">From the invitation to the keepsake film</p>
    <h1>Your guests live your wedding, from the first message to the last memory.</h1>
    <p class="sous">Each guest sees the ceremonies they are invited to, in their own language. Those far away follow the celebration live. And you never have to chase a reply.</p>
    <div class="actions"><a class="btn-or" href="{creer}&amp;std=1">Create my free save-the-date</a><a class="btn-ligne" href="{demo}">Try the 3D invitation</a></div>
    <p class="petit">On your guests’ phones, with no app to install. Free until you publish: you only pay when you send the link.</p>
  </div>
  <div class="diapo" id="diapo"><div class="tel">{videos}</div><div class="onglets" role="tablist" aria-label="What your guests experience">{onglets}</div><p class="legende" aria-live="polite"></p></div>
</section>

<section class="mv-std"><div class="lg">
  <div><p class="etq">Free, right now</p><h2>Start with the date.</h2>
    <p>A 3D venue, your names, the day. On WhatsApp, your loved ones tap the door: the date appears.</p>
    <p class="petit">No card, no payment. A small “made with Maison Vivat” note sits at the bottom. With a plan, you can remove it, free of charge.</p></div>
  <a class="ph" href="../lakou-3d/faire-part.html?f=std&amp;lang=en"><img src="../accueil/save-the-date-porte-en.jpg" width="300" height="649" alt="A 3D save-the-date: a door opens onto two names and the date" loading="lazy"></a>
  <div class="actions"><a class="btn-or" href="{creer}&amp;std=1">Create my free save-the-date</a><a class="lien" href="../lakou-3d/faire-part.html?f=std&amp;lang=en">See an example →</a></div>
</div></section>

<section id="value" class="mv-valeur"><div class="lg">
  <div class="intro"><p class="etq">What your guests experience</p><h2>One wedding. For each guest, their own.</h2>
    <p>Your cousin, your colleague and your grandfather are not expecting the same thing. Each receives what matters to them.</p></div>
  <div class="valeurs">
    <a href="{demo}"><video data-src="../accueil/valeur-ceremonies.mp4" poster="../accueil/valeur-ceremonies.jpg" muted loop playsinline preload="none" aria-label="The cousin sees three ceremonies, the colleague only the party"></video>
      <span class="t"><h3>Their own ceremonies</h3><span>The traditional wedding with family, the church with loved ones, the party with everyone. Each guest only sees where they are expected.</span><b>Open an invitation →</b></span></a>
    <a href="{demo_en('riad-3d', '../')}"><video data-src="../accueil/valeur-langue.mp4" poster="../accueil/valeur-langue.jpg" muted loop playsinline preload="none" aria-label="The same invitation in Creole, English and French"></video>
      <span class="t"><h3>Their own language</h3><span>Grandpa in Creole, Marc in English, Naomi in French: everyone reads and replies in theirs. One invitation, and nobody has to ask for a translation.</span><b>Open it in English →</b></span></a>
  </div>
</div></section>

<section id="live" class="mv-loin"><div class="lg">
  <div class="vid"><video id="video-loin" data-src="../options/accueil-loin.mp4" poster="../options/accueil-loin.jpg" muted loop playsinline preload="none" aria-label="A grandmother follows the wedding live on her phone"></video></div>
  <div class="txt"><p class="etq">Those who are far away</p><h2>Grandmother, back home, sees the rings exchanged. Live, on her phone.</h2>
    <p>A private link, just for the family. No account, no app: she touches the link, and she is with you.</p><p class="fin">Nobody misses your wedding.</p></div>
</div></section>

<section id="journey" class="mv-clair"><div class="lg">
  <div class="intro"><p class="etq">Your guests’ journey</p><h2>The invitation is only the beginning.</h2><p>Maison Vivat looks after each guest, from the invitation to the memories.</p></div>
  <div class="etapes4">
    <div><p class="n">1 · THEY RECEIVE</p><h3>An invitation they will remember</h3><p>A small 3D world to walk through: follow the arrow, find three hidden objects, and your names appear.</p></div>
    <div><p class="n">2 · THEY REPLY</p><h3>In one tap, ceremony by ceremony</h3><p>Town hall, church, reception: each guest says where they will be. You see it all in your space, with no spreadsheet to keep.</p></div>
    <div><p class="n">3 · THEY ARE THERE</p><h3>Even those far away</h3><p>On the day: the QR code at the door, their seat at the table, and the ceremony live for family back home.</p></div>
    <div><p class="n">4 · THEY KEEP</p><h3>A memory to share</h3><p>Your guests’ photos, their words in the guest book, and the film of the day.</p></div>
  </div>
</div></section>

<section id="venues" class="mv-lieux"><div class="lg">
  <div class="tete"><div><p class="etq">The invitation</p><h2>You don’t read it. You walk through it.</h2></div><p>An estate, a riad, a château: the mood comes from the place. Your own touch (a flower, a language, a colour) comes on top.</p></div>
  <div class="cartes3">
{''.join(f'''    <a href="{demo_en(s, '../')}"><img src="../accueil/{i}.webp" alt="{e(t)}, 3D invitation"><span class="t"><b>{e(t)}</b><small>{e(d)}</small></span></a>
''' for s, i, t, d in lieux)}  </div>
  <div class="pastilles">{''.join(f'<a href="collections/#{k}">{e(t)}</a>' for k, (t, _) in FAMILLES_EN.items())}<a class="tout" href="collections/">All the venues →</a></div>
</div></section>

<section id="paper" class="mv-clair" style="padding-bottom:0"><div class="lg">
  <div class="intro"><p class="etq">And on paper</p><h2>A card to keep, the same place to explore.</h2>
    <p>Some guests love receiving a card. Each venue has its own: watercolour, ink, gold, toile de Jouy. On the back: the guest’s name, a word for them, and the QR code that opens the invitation.</p></div>
  <div class="papiers">
{''.join(f'''    <a href="{demo_en(s, '../')}"><img src="../accueil/carte-{i}.webp" width="520" height="738" loading="lazy" alt="Printed wedding card, {e(a)}"></a>
''' for (s, i, _), a in zip(A.PAPIERS, ['watercolour of a riad in Fez', 'back of the card with the guest’s name and QR code', 'golden frame, a palace in Udaipur', 'engraving of a mill in Burgundy', 'night scene on the Lagos lagoon', 'flowers and a Creole house in Martinique']))}  </div>
  <p class="note">Twelve designs per venue, with your names, included from the Signature plan. Print them at home or with the printer of your choice.</p>
</div></section>

<section id="pricing" class="mv-clair"><div class="lg">
  <div class="intro"><p class="etq">Pricing</p><h2>What do you need?</h2><p>You prepare everything for free. One payment, when you send, whatever the number of guests. Everything stays online for up to 12 months after the date.</p></div>
  <div class="formules3">
{chr(10).join(cartes_f)}
  </div>
  {B.film_html('../', creer, prix_option('montage'), e, en=True)}
  {B.comparer_html(site['formules'], lambda k: eur(sites.opt_lancement({o[0]: o[4] for o in site['options']}[k])), e, en=True)}
  <p class="note">Secure online payment in euros · 14-day right of withdrawal, see our <a href="../cgv/index.html">terms of sale</a> (in French).</p>
</div></section>

<section id="options" class="mv-clair" style="padding-top:0"><div class="lg">
  <div class="intro"><p class="etq">Options</p><h2>Add what matters to you.</h2><p>Several options are already included in the plans. All of them can be added one by one.</p></div>
  <div class="opts">
{options}
  </div>
</div></section>

<section id="faq" class="mv-clair" style="padding-top:0"><div class="lg">
  <div class="intro"><p class="etq">Good to know</p><h2>Your questions</h2></div>
  <style>.faq-en{{margin-top:36px;max-width:980px}}.faq-en details{{border-bottom:1px solid #E5DCCB}}.faq-en summary{{cursor:pointer;padding:22px 0;font-family:'Cormorant Garamond',serif;font-weight:500;font-size:25px;list-style:none;display:flex;justify-content:space-between;gap:20px}}.faq-en summary::after{{content:'+';color:#8A6A36}}.faq-en details[open] summary::after{{content:'–'}}.faq-en p{{padding:0 0 24px;font-size:17px;line-height:1.65;color:#5C5246;max-width:760px}}</style>
  <div class="faq-en">{''.join(f'<details><summary>{e(q)}</summary><p>{e(r)}</p></details>' for q, r in FAQ_EN)}</div>
</div></section>

<section class="mv-essai"><div class="lg">
  <span style="color:#C9A86A;font-size:18px" aria-hidden="true">✦</span>
  <h2>Put yourself in a guest’s shoes.</h2><p>Open the demonstration on your phone: one minute, an arrow to follow, and you will know.</p>
  <a class="btn-or" href="{demo}">Experience the 3D invitation</a>
</div></section>
</main>
</div>
{pied_en('../')}
<script>{A.JS}</script>
</body>
</html>
"""


def page_lieux():
    """Tous les lieux en anglais, par famille, quatre à la fois."""
    actuels = {x for _, _, l in sites.SITES[0]['groupes'] for x in l}
    def carte(s, k):
        nom, ou, desc = COLLECTIONS_EN[s]
        img = 'vignette.webp' if (V / s / 'apercus' / 'vignette.webp').exists() else 'faire-part.webp'
        return f"""      <a class="vignette-cat main reelle"{mots_lieux.attribut(s, k, sites.sans3d(nom), ENDROITS_EN.get(s, ''), sites.sans3d(ou))} href="{demo_en(s, '../../')}"><span class="cadre-cat"><img src="../../{s}/apercus/{img}" alt="{e(desc)}" loading="lazy"></span><b>{e(sites.sans3d(nom))}</b><span class="etq">{e(ENDROITS_EN.get(s) or sites.sans3d(ou))}</span></a>"""
    blocs = ''
    for k, _, _, l in sites.FAMILLES_LIEUX:
        l = [x for x in l if x in actuels and x in COLLECTIONS_EN]
        t, d = FAMILLES_EN[k]
        plus = f'<button type="button" class="voir-tout" aria-expanded="false" data-tous="See all {len(l)} venues">See all {len(l)} venues</button>' if len(l) > 4 else ''
        blocs += f'  <section class="famille" id="{k}"><div class="famille-tete"><h2>{e(t)}</h2><p>{e(d)}</p></div>\n  <div class="catalogue">\n' + '\n'.join(carte(x, k) for x in l) + f'\n  </div>{plus}</section>\n'
    return tete_en('Maison Vivat · Wedding invitation venues in 3D', 'Pick the place your guests will walk through: the Caribbean, Africa, the Mediterranean, Asia, castles, gardens, the sea or a grand evening.', 'en/collections/', 'collections/', '../../',
                   '<style>.vignette-cat{display:block;text-decoration:none;color:inherit}.vignette-cat img{display:block;width:100%;aspect-ratio:420/700;object-fit:cover;object-position:top}.catalogue{display:grid}.vignette-cat b{display:block}</style>\n') + f"""
<header class="entete"><div class="conteneur"><a class="marque" href="../"><b>Maison Vivat</b><span>Venues</span></a>
  <nav class="nav" aria-label="Sections"><a href="../#journey">How it works</a><a href="../#pricing">Pricing</a><a class="espace" href="../../app/organisateur.html">My space</a><a class="langue" href="../../collections/" lang="fr" aria-label="Version française">FR</a><a class="rdv" href="../../creer/?evt=mariage">Prepare my wedding</a></nav></div></header>
<main id="haut">
  {sites.ouverture_page('../../', 'The invitations', 'Where will you take them?', 'Each invitation is a place your guests walk through, on their phones. Start with a wish: the sea, a castle, your parents’ country.', 'accueil/lieu-lavande.webp',
                        '<div class="actions"><a class="btn" href="#lieux">Browse the venues</a><a class="btn clair" href="../../creer/?evt=mariage">Prepare my wedding</a></div>')}
  <div class="conteneur" style="padding-top:56px;padding-bottom:60px">
{mots_lieux.barre(True)}  <nav class="filtres" aria-label="Venue families" style="margin-bottom:40px">{''.join(f'<a href="#{k}">{e(t)}</a>' for k, (t, _) in FAMILLES_EN.items())}</nav>
<div id="catalogue-main">
{blocs}</div>
  </div>
</main>
{pied_en('../../')}
<script>
  document.querySelectorAll('.revele').forEach(x => {{ x.classList.add('vu'); }});
  document.querySelectorAll('.voir-tout').forEach(b => {{ b.addEventListener('click', () => {{ const o = b.closest('.famille').classList.toggle('tout'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Show fewer' : b.dataset.tous; if (!o) {{ b.closest('.famille').scrollIntoView({{ block: 'start' }}); }} }}); }});
</script>
<script src="../../_commun/chercher.js?v=2"></script>
</body>
</html>
"""


def construire():
    (V / 'en' / 'collections').mkdir(parents=True, exist_ok=True)
    (V / 'en' / 'index.html').write_text(page(), encoding='utf-8')
    (V / 'en' / 'collections' / 'index.html').write_text(page_lieux(), encoding='utf-8')
    print('anglais ok')


if __name__ == '__main__':
    construire()
